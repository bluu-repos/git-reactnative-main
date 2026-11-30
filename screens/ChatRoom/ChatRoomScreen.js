import { FontAwesome } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  DeviceEventEmitter,
  Keyboard,
  Platform,
  Pressable,
  TextInput,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import environment from "../../environment";
import { PhLink } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import {
  PhCameraContainer,
  PhCenter,
  PhFlatList,
  PhSafeAreaContainer,
} from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { ChatService } from "../../services/ChatService";
import { HelperService } from "../../services/HelperService";
import PusherService from "../../services/PusherService";
import PushNotificationService from "../../services/PushNotificationService";
import UserInfoService from "../../services/UserInfoService";
import { LeftChatBubble, RightChatBubble } from "./ChatMessageComponents";

export default function ChatRoomScreen(props) {
  const { room } = props.route.params;

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [chat, setChat] = useState();

  const session = useSelector((state) => state.SessionReducer);

  const chatService = new ChatService();
  const helper = new HelperService();
  const pusherService = new PusherService();
  const pushNotificationService = new PushNotificationService();
  const userInfoService = new UserInfoService();

  const cameraRef = useRef();

  var channel;

  useEffect(() => {
    const focus = props.navigation.addListener("focus", () => {
      pushNotificationService.setBadgeCount();
      pushNotificationService.handleNotificationReceived({
        target_type: "chat",
      });
    });
    return focus;
  }, [props.navigation]);

  useEffect(() => {
    setLoading(true);
    getChatMessages();
    getChat();
    setupPusher();
    return () => {
      DeviceEventEmitter.emit("changeAttendanceScreenTab", { type: "chat" });
      channel.unsubscribe();
    };
  }, []);

  const setupPusher = () => {
    channel = pusherService.subscribe(`chat.${room?.id}`);
    channel.bind("new-message", (e) => {
      console.log("nova mensagem chegou");
      if (e.message.user_id != session?.id) {
        let msg = setupMessages(e.message);
        setMessages((messages) => [msg, ...messages]);
      }
      // getChatMessages()
      DeviceEventEmitter.emit("changeAttendanceScreenTab", { type: "chat" });
    });
    channel.bind("chat-updated", (e) => {
      console.log("chat atualizou");
      getChat();
      DeviceEventEmitter.emit("changeAttendanceScreenTab", { type: "chat" });
    });
  };

  const getChat = async () => {
    try {
      let res = await chatService.show(room?.id);
      if (res.status) {
        setChat(res.data);
      }
    } catch (error) {
      console.log("ERRO NO GET CHAT NA CHAT ROOM SCREEN", error);
    }
  };

  const getChatMessages = async () => {
    try {
      let res = await chatService.listMessages({ chat_id: room?.id });
      let msg = res.data.map((elem) => setupMessages(elem));
      setMessages(msg);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  const setupMessages = (msg) => {
    return {
      _id: msg.id,
      text: msg.message,
      time: msg.created_at,
      image:
        msg.type == "image" && msg.image
          ? `${environment.baseImgUrl}${msg.image}`
          : null,
      user: {
        _id: msg.user_id,
      },
    };
  };

  const handleSend = async (message = null, image = null) => {
    try {
      let params = { chat_id: room?.id };

      if (image) {
        params.image = image;
        params.type = "image";
      } else {
        params.type = "text";
      }

      if (message) {
        params.message = message;
      }

      let res = await chatService.createMessage(params);
      let msg = setupMessages(res.data);
      setMessages((messages) => [msg, ...messages]);
    } catch (error) {
      console.log("ERRO NO HANDLE SEND NO CHAT ROOM SCREEN", error);
    }
  };

  const handleSeeSpecialistProfile = () => {
    props.navigation.navigate("SpecialistProfile", {
      specialistId: room?.specialist_id,
    });
  };

  const EmptyState = () => (
    <PhCenter>
      <PhText
        subtitle
        style={{ transform: [{ rotateX: "180deg" }], color: colors.dark50 }}
      >
        Nenhuma mensagem
      </PhText>
    </PhCenter>
  );

  const [textMessage, setTextMessage] = useState("");

  const styles = {
    container: {
      marginBottom: measures.bottomSpace,
      marginTop: 10,
      flexDirection: "row",
      marginHorizontal: measures.xSpace,
      alignItems: "flex-end",
      maxHeight: 100,
    },
    inputContainer: {
      borderWidth: 1,
      borderColor: colors.BORDER_COLOR,
      borderRadius: 20,
      minHeight: 42,
      marginHorizontal: measures.xSpace,
    },
    input: {
      paddingLeft: 10,
      paddingRight: 60,
      paddingTop: Platform.OS == "ios" ? 11 : 5,
      width: measures.screenWidth - 80,
    },
    sendButton: {
      position: "absolute",
      right: 10,
      bottom: 10,
    },
  };

  const handleSendMessage = () => {
    handleSend(textMessage);
    setTextMessage("");
  };

  const handleCamera = () => {
    Keyboard.dismiss();
    cameraRef.current.openSheet();
  };

  return (
    <PhSafeAreaContainer>
      <PhDivider />
      <PhFlatList
        {...props}
        loading={loading}
        length={messages?.length}
        contentContainerStyle={{ paddingHorizontal: measures.ySpace }}
        keyboardVerticalOffset={10}
        hasAnimation={false}
        screenTitle={
          room?.specialist_id
            ? `${room?.specialist?.name.split(" ")[0]}`
            : room?.subject == "app_team"
            ? `Chat com time Bluu`
            : room?.subject == "medical_duty"
            ? `Chat de plantão`
            : `Chat sobre ${helper.getPillarLabel(room?.subject, false)}`
        }
        setHeaderOptions={{
          headerRight: () =>
            room?.specialist_id ? (
              <PhLink
                onPress={handleSeeSpecialistProfile}
                containerStyle={{
                  paddingHorizontal: measures.xSpace,
                  minWidth: 107,
                }}
              >
                Ver perfil
              </PhLink>
            ) : null,
        }}
        // safeAreaProps={{ mode: 'noTop' }}
        // handleLoadMore={() => handleList('loadMore')}
        // hasMore={hasMore}
        // header={HeaderComponent}
        // headerHeight={headerHeight}
        flatListProps={{
          inverted: true,
          data: messages,
          scrollToTop: false,
          renderItem: ({ item, index }) => {
            return item.user._id == session?.id ? (
              <RightChatBubble key={String(index)} currentMessage={item} />
            ) : (
              <LeftChatBubble key={String(index)} currentMessage={item} />
            );
          },
          keyExtractor: (item, index) => String(index),
          // ListEmptyComponent: <EmptyState />,
          ListFooterComponent: (
            <LeftChatBubble
              currentMessage={{
                text: "Resposta do chat em até 24h",
                time: room?.created_at,
              }}
            />
          ),
        }}
      >
        {chat?.status == "active" ? (
          <View style={styles.container}>
            <Pressable onPress={handleCamera} style={{}}>
              <FontAwesome
                name={"camera"}
                color={colors.primary}
                size={20}
                style={{ marginBottom: 10 }}
              />
            </Pressable>
            <View style={styles.inputContainer}>
              <TextInput
                // ref={inputRef}
                style={styles.input}
                multiline
                value={textMessage}
                blurOnSubmit={false}
                onChangeText={(text) => {
                  if (text.trim().length == 0) {
                    setTextMessage("");
                  } else {
                    setTextMessage(text);
                  }
                }}
              />
              <Pressable
                onPress={handleSendMessage}
                style={styles.sendButton}
                disabled={!textMessage && textMessage.trim().length == 0}
              >
                <PhText
                  action
                  style={{
                    color: textMessage ? colors.primary : colors.primary25,
                  }}
                >
                  {"Enviar"}
                </PhText>
              </Pressable>
            </View>
          </View>
        ) : (
          <PhCenter
            noFlex
            style={{
              paddingTop: 21,
              paddingBottom: 30,
              borderTopWidth: 2,
              borderColor: colors.BORDER_COLOR,
            }}
          >
            <PhText action style={{ color: colors.dark50 }}>
              Encerrado
            </PhText>
          </PhCenter>
        )}
        <PhCameraContainer
          ref={cameraRef}
          onImageInfoReturned={(image) => handleSend(null, image)}
          aspect={{ imagePicker: [4, 3], imageEditor: 4 / 3 }}
        />
      </PhFlatList>
    </PhSafeAreaContainer>
  );
}

import { FontAwesome5 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import moment from "moment";
import React, { useEffect, useMemo, useState } from "react";
import {
  DeviceEventEmitter,
  Image,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import UserAsGuest from "../../components/UserAsGuest";
import environment from "../../environment";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhButton } from "../../phTemplates/buttons";
import {
  PhCenter,
  PhFlatList,
  PhRow,
  PhSafeAreaContainer,
} from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import { AppointmentsService } from "../../services/AppointmentsService";
import { ChatService } from "../../services/ChatService";
import { HelperService } from "../../services/HelperService";
import PusherService from "../../services/PusherService";
import UserInfoService from "../../services/UserInfoService";
import UserService from "../../services/UserService";

var channel;

export default function AttendenceScreen(props) {
  const screenTitle = "Atendimento";

  const chatService = new ChatService();
  const helper = new HelperService();
  const appointmentsService = new AppointmentsService();
  const pusherService = new PusherService();
  const userInfoService = new UserInfoService();
  const userService = new UserService();

  const session = useSelector((state) => state.SessionReducer);

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [items, setItems] = useState([]);
  const [currentTab, setCurrentTab] = useState("chat");
  const [filters, setFilters] = useState({
    type: "",
    page: 1,
    loadMore: false,
  });

  const tabs = [
    { key: "chat", label: "Chat" },
    { key: "consultation", label: "Consultas" },
  ];

  useEffect(() => {
    if (session) {
      setLoading(true);
      getItems();
      setupPusher();
    }
    props.navigation.setOptions({ headerShown: false });
  }, []);

  useEffect(() => {
    if (session) {
      getItems();
    }
  }, [filters]);

  useEffect(() => {
    let listener = DeviceEventEmitter.addListener(
      "changeAttendanceScreenTab",
      (type) => {
        handleList("changeTab", type);
      }
    );
    return () => listener.remove();
  }, []);

  const setupPusher = () => {
    channel = pusherService.subscribe(`chats`);
    channel.bind("new-message", (e) => {
      console.log(session?.id, e.user_id);
      if (e.message.user_id != session?.id) {
        userInfoService.updateInfo({ hasChatNotification: true });
      }
      console.log("nova mensagem chegou", e);
      handleList("refresh");
    });
  };

  function handleList(type, params) {
    switch (type) {
      case "loadMore":
        setLoadingMore(true);
        setFilters((filters) => ({
          ...filters,
          page: filters.page + 1,
          loadMore: true,
        }));
        break;
      case "changeTab":
        setLoading(true);
        setCurrentTab(params.type);
        setFilters((filters) => ({
          ...filters,
          type: params.type,
          q: "",
          page: 1,
          loadMore: false,
        }));
        break;
      case "refresh":
        // setRefreshing(true)
        setFilters((filters) => ({ ...filters, page: 1, loadMore: false }));
        break;
    }
  }

  const getItems = async () => {
    try {
      let res;
      if (currentTab == "chat" || filters.type == "chat") {
        res = await chatService.list(filters);
      } else {
        res = await appointmentsService.list(filters);
      }
      if (res.status) {
        setItems((items) =>
          filters.loadMore ? [...items, ...res.data] : res.data
        );
        setHasMore(res.next_page_url);
      }
    } catch (error) {
      console.log(`ERRO NO GET ITEMS DA AttendenceScreen:`, error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const handleMakeAppointment = () => {
    if (!userService.userNeedsSubscription()) {
      props.navigation.navigate("LooseScreens", {
        screen: "CreateAppointmentPillar",
      });
    }
  };

  const handleSendMessage = () => {
    // if (!userService.userNeedsSubscription()) {
    props.navigation.navigate("LooseScreens", {
      screen: "CreateChatSubject",
    });
    // }
  };

  const handleStart = () => {
    if (currentTab == "chat") {
      handleSendMessage();
    } else {
      handleMakeAppointment();
    }
  };

  const EmptyState = () => {
    if (currentTab == "chat") {
      return (
        <PhCenter>
          <PhText header>Nenhum chat</PhText>
          <PhText
            paragraph
            style={{ textAlign: "center", marginBottom: measures.ySpace }}
          >
            {`Você não tem nenhum chat aberto\ncom nossos especialistas`}
          </PhText>
          <PhButton
            gradient
            onPress={handleSendMessage}
            textStyle={{ paddingHorizontal: measures.xSpace }}
          >
            Enviar mensagem
          </PhButton>
        </PhCenter>
      );
    } else {
      return (
        <PhCenter>
          <PhText header>Nenhuma consulta</PhText>
          <PhText
            paragraph
            style={{ textAlign: "center", marginBottom: measures.ySpace }}
          >
            {`Você não tem nenhuma consulta\ncom nossos especialistas`}
          </PhText>
          <PhButton
            gradient
            onPress={handleMakeAppointment}
            textStyle={{ paddingHorizontal: measures.xSpace }}
          >
            Agendar consulta
          </PhButton>
        </PhCenter>
      );
    }
  };

  const ChatListItem = ({ item, index }) => {
    const styles = {
      container: {
        paddingVertical: measures.ySpace,
        marginHorizontal: measures.xSpace,
        borderBottomWidth: 2,
        borderColor: colors.BORDER_COLOR,
        flexDirection: "row",
        flex: 1,
      },
      image: {
        width: 38,
        height: 38,
        borderRadius: 19,
        marginRight: 10,
      },
    };
    return (
      <Pressable
        style={styles.container}
        onPress={() =>
          props.navigation.navigate("LooseScreens", {
            screen: "ChatRoom",
            params: { room: item },
          })
        }
      >
        {item?.specialist_id ? (
          <Image
            source={{
              uri:
                environment.baseImgUrl +
                item?.specialist?.specialist_info?.image,
            }}
            style={styles.image}
          />
        ) : (
          <Image
            source={helper.getPillarIcon(item?.subject)}
            style={styles.image}
          />
        )}
        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flex: 1, marginRight: 10 }}>
              <PhText subtitle>
                {item?.specialist_id
                  ? `Chat com ${item?.specialist?.name.split(" ")[0]}`
                  : item?.subject == "app_team"
                  ? `Chat com time Bluu`
                  : item?.subject == "medical_duty"
                  ? `Chat de plantão`
                  : `Chat sobre ${helper.getPillarLabel(item?.subject, false)}`}
              </PhText>
            </View>
            {item?.latest_message &&
            !item?.latest_message?.read &&
            item?.latest_message?.user_id != session?.id ? (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <PhText label style={{ color: colors.primary, marginRight: 5 }}>
                  {helper.getChatMessageTime(item?.latest_message?.created_at)}
                </PhText>
                <FontAwesome5 name="circle" solid color={colors.primary} />
              </View>
            ) : item?.latest_message ? (
              <PhText label style={{ color: colors.dark50 }}>
                {helper.getChatMessageTime(item?.latest_message?.created_at)}
              </PhText>
            ) : (
              <PhText label style={{ color: colors.dark50 }}>
                {helper.getChatMessageTime(item?.created_at)}
              </PhText>
            )}
          </View>
          {item?.latest_message ? (
            item?.latest_message.type == "text" ? (
              <PhText paragraph style={{ marginBottom: 5 }}>
                {item?.latest_message?.message.substr(0, 70)}
              </PhText>
            ) : (
              <PhText paragraph style={{ marginBottom: 5 }}>{`Imagem`}</PhText>
            )
          ) : null}
          {item?.status == "active" ? (
            <PhText label style={{ color: colors.primary }}>
              Em andamento
            </PhText>
          ) : (
            <PhText label style={{ color: colors.dark50 }}>
              Encerrado
            </PhText>
          )}
        </View>
      </Pressable>
    );
  };

  const AppointmentListItem = ({ item, index }) => {
    const styles = {
      container: {
        paddingVertical: measures.ySpace,
        marginHorizontal: measures.xSpace,
        borderBottomWidth: 2,
        borderColor: colors.BORDER_COLOR,
        flexDirection: "row",
        flex: 1,
      },
      image: {
        width: 38,
        height: 38,
        borderRadius: 19,
        marginRight: 10,
      },
      status: {
        color: helper.getAppointmentStatusColor(item?.status),
      },
    };
    return (
      <Pressable
        style={styles.container}
        onPress={() =>
          props.navigation.navigate("AppointmentDetail", {
            appointmentId: item?.id,
          })
        }
      >
        {
          <Image
            source={{
              uri:
                environment.baseImgUrl +
                item?.specialist?.specialist_info?.image,
            }}
            style={styles.image}
          />
        }
        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flex: 1, marginRight: 10 }}>
              <PhText subtitle>
                {item?.pillar == "medical_duty"
                  ? `Consulta de ${helper.getPillarLabel(item?.pillar, false)}`
                  : `Consulta sobre ${helper.getPillarLabel(
                      item?.pillar,
                      false
                    )}`}
              </PhText>
            </View>
            <PhText style={styles.status} label>
              {helper.getAppointmentStatusLabel(item?.status)}
            </PhText>
          </View>

          <PhText paragraph style={{ marginBottom: 5 }}>
            {item?.reason.substr(0, 70)}
          </PhText>

          <PhText label style={{ color: colors.dark50 }}>
            {`${moment(item.date).format(
              "DD/MM [-] dddd [às] HH[h]mm"
            )} - ${moment(item.date).add(30, "minutes").format("HH[h]mm")}`}
          </PhText>
        </View>
      </Pressable>
    );
  };

  const Header = () => (
    <PhRow
      noFlex
      style={{
        paddingHorizontal: measures.xSpace,
        marginBottom: measures.ySpace,
      }}
    >
      <PhText pagetitle>{screenTitle}</PhText>
      <Pressable onPress={handleStart}>
        <PhRow>
          <PhText action style={{ marginRight: 5 }}>
            Iniciar
          </PhText>
          <FontAwesome5 name="plus-circle" size={20} color={colors.primary} />
        </PhRow>
      </Pressable>
    </PhRow>
  );

  const Tabs = useMemo(() => {
    const tabStyles = {
      tab: {
        borderRadius: 37,
        paddingHorizontal: 10,
        backgroundColor: colors.dark5,
        marginRight: 10,
        height: 28,
        justifyContent: "center",
        paddingTop: 2,
        paddingBottom: Platform.OS == "android" ? 5 : 2,
      },
    };
    return (
      <View
        style={{
          marginHorizontal: measures.xSpace,
          flexDirection: "row",
          marginBottom: measures.ySpace,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {tabs.map((elem, index) => (
            <Pressable
              key={index}
              onPress={() => handleList("changeTab", { type: elem.key })}
            >
              {currentTab == elem.key ? (
                <LinearGradient
                  colors={colors.primaryGradient}
                  start={measures.primaryGradientStart}
                  end={measures.primaryGradientEnd}
                  style={{ ...tabStyles.tab }}
                >
                  <PhText subtitle style={{ color: colors.WHITE }}>
                    {elem.label}
                  </PhText>
                </LinearGradient>
              ) : (
                <View style={tabStyles.tab}>
                  <PhText subtitle style={{ color: colors.dark50 }}>
                    {elem.label}
                  </PhText>
                </View>
              )}
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  }, [currentTab]);

  return (
    <PhSafeAreaContainer mode={"noBottom"}>
      <View
        style={{
          borderBottomWidth: session ? 2 : 0,
          borderColor: colors.BORDER_COLOR,
          marginTop: session ? measures.ySpace : 42,
        }}
      >
        <Header />
        {session ? Tabs : null}
      </View>
      {session ? (
        <PhFlatList
          {...props}
          setHeaderOptions={{ headerShown: false }}
          loading={loading}
          refreshing={refreshing}
          onRefreshList={() => handleList("refresh")}
          length={items?.length}
          hasMore={hasMore}
          loadingMore={loadingMore}
          handleLoadMore={() => handleList("loadMore")}
          flatListProps={{
            data: items,
            scrollToTop: false,
            renderItem: ({ item, index }) =>
              currentTab == "chat" ? (
                <ChatListItem item={item} index={index} />
              ) : (
                <AppointmentListItem item={item} index={index} />
              ),
            keyExtractor: (item, index) => String(index),
            ListEmptyComponent: <EmptyState />,
          }}
        />
      ) : (
        <UserAsGuest screen={"attendence"} />
      )}
    </PhSafeAreaContainer>
  );
}

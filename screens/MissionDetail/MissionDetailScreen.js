import { FontAwesome5 } from "@expo/vector-icons";
import { CommonActions } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import moment from "moment";
import React, { useEffect, useRef, useState } from "react";
import {
  DeviceEventEmitter,
  Image,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import RBSheet from "react-native-raw-bottom-sheet";
import { useSelector } from "react-redux";
import environment from "../../environment";
import { PhButton, PhLink } from "../../phTemplates/buttons";
import { PhDivider, PhProgressBar } from "../../phTemplates/components";
import PhGradientText from "../../phTemplates/Components/PhGradientText";
import { PhLoadingContainer, PhRow } from "../../phTemplates/containers";
import PhScrollView from "../../phTemplates/Containers/PhScrollView";
import { PhTextInput } from "../../phTemplates/inputs";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { ChatService } from "../../services/ChatService";
import { HelperService } from "../../services/HelperService";
import { MissionsService } from "../../services/MissionsService";
import PushNotificationService from "../../services/PushNotificationService";
import UserInfoService from "../../services/UserInfoService";
import UserService from "../../services/UserService";

export default function MissionDetailScreen(props) {
  const chatService = new ChatService();
  const missionsService = new MissionsService();
  const helper = new HelperService();
  const userService = new UserService();
  const pushNotificationService = new PushNotificationService();
  const userInfoService = new UserInfoService();

  const session = useSelector((state) => state.SessionReducer);
  const isPremium = session?.isPremiumAccount;

  const { mission } = props.route.params;

  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [item, setItem] = useState();
  const [reasonForCancelation, setReasonForCancelation] = useState("");

  const gradientConfs = helper.getPillarGradient(mission?.pillar, true);

  const refRBSheet = useRef();

  const styles = {
    extraContentCard: {
      borderWidth: 2,
      borderColor: colors.BORDER_COLOR,
      width: 75,
      height: 75,
      borderRadius: 10,
      justifyContent: "center",
      alignItems: "center",
    },
  };

  useEffect(() => {
    const focus = props.navigation.addListener("focus", () => {
      pushNotificationService.setBadgeCount();
      userInfoService.updateInfo({ hasMissionNotification: false });
      // pushNotificationService.handleNotificationReceived({ target_type: 'mission' })
    });
    return focus;
  }, [props.navigation]);

  useEffect(() => {
    if (session) {
      setLoading(true);
      getItem();
    } else {
      setItem(mission);
    }
  }, []);

  const refresh = () => {
    setRefreshing(true);
    getItem();
  };

  const getItem = async () => {
    try {
      let res = await missionsService.show(mission?.id);
      console.log(JSON.stringify(res, null, 3));
      if (res.status) {
        setItem(res.data);
      }
    } catch (error) {
      console.log("ERRO NO GET ITEM NA MissionDetailScreen:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleCancelMission = async () => {
    try {
      console.log(reasonForCancelation);
      if (!userService.userNeedsLogin()) {
        let res = await missionsService.update(mission?.id, {
          status: "canceled",
          reject_reason: reasonForCancelation,
        });
        if (res.status) {
          setReasonForCancelation("");
          refRBSheet.current.close();
          helper.showToast({
            type: "success",
            text1: "Cancelamento de missão enviada",
            text2:
              "O especialista vai analisar o motivo e readequar esta missão para seu pet.",
          });
          props.navigation.goBack();
          // TODO: Testar isso
          DeviceEventEmitter.emit("changeMissionsScreenTab", {
            tab: "for_my_pet",
          });
        }
      }
    } catch (error) {
      console.log("ERRO NO HANDLE CANCEL MISSION", error);
    }
  };

  const handleStartMission = async () => {
    try {
      let res = await missionsService.update(mission?.id, { status: "active" });
      console.log(JSON.stringify(res, null, 4));
      getItem();
    } catch (error) {
      console.log(
        "ERRO NO HANDLE START MISSION NA MISSION DETAUL SCREEN",
        error
      );
    }
  };

  const handleCompleteMission = async () => {
    try {
      if (!userService.userNeedsLogin()) {
        let res = await missionsService.update(mission?.id, { status: "done" });
        if (res.status) {
          helper.showToast({
            type: "success",
            text1: "Missão finalizada com sucesso!",
            text2:
              "Você poderá visualizar suas missões finalizadas na aba finalizadas.",
          });
          props.navigation.goBack();
          // TODO: Testar isso
          DeviceEventEmitter.emit("changeMissionsScreenTab", {
            tab: "for_my_pet",
          });
        }
      }
    } catch (error) {
      console.log("ERRO NO HANDLE COMPLETE MISSION", error);
    }
  };

  const handleOpenCancelMissionRBSheet = () => {
    if (!userService.userNeedsLogin()) {
      refRBSheet.current.open();
    }
  };

  const handleSendMessage = async () => {
    // BACKEND: Caso tenha um chat já criado dessa missão, preciso saber pra ele não poder ficar criando chats infinitos da mesma missão
    try {
      if (!userService.userNeedsSubscription()) {
        setSubmitting(true);
        let params = {
          subject: item?.pillar,
          specialist_id: item?.specialist_id,
          reason: `Chat referente a missão "${item.title}"`,
          user_id: session?.id,
        };
        let res = await chatService.create(params);
        console.log({ res });
        if (res.status) {
          let chat = await chatService.show(res.data.id);
          DeviceEventEmitter.emit("changeAttendanceScreenTab", {
            type: "chat",
          });
          props.navigation.dispatch(
            CommonActions.reset({
              index: 1,
              routes: [{ name: "ChatRoom", params: { room: chat.data } }],
            })
          );
        }
      }
    } catch (error) {
      console.log("ERRO NO HANDLE SEND MESSAGE", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenFile = (item) => {
    props.navigation.navigate("LooseScreens", {
      screen: "FileViewer",
      params: { uri: environment.baseImgUrl + item?.path },
    });
  };

  return (
    <PhScrollView
      {...props}
      setHeaderOptions={{
        headerRight: () =>
          item?.status == "active" ? (
            <PhLink
              onPress={handleOpenCancelMissionRBSheet}
              containerStyle={{ paddingHorizontal: measures.ySpace }}
            >
              Cancelar
            </PhLink>
          ) : null,
      }}
      loading={loading}
      refreshing={refreshing}
      onRefresh={() => refresh()}
      outsideComponent={
        <>
          <PhDivider />
          <PhRow
            noFlex
            style={{
              paddingTop: measures.ySpace,
              paddingLeft: measures.xSpace,
              paddingBottom: measures.bottomSpace,
            }}
          >
            <View>
              <PhText label style={{ color: colors.dark50 }}>
                Status
              </PhText>
              {item?.status == "active" && moment(item?.due_date).isAfter() ? (
                <PhGradientText
                  style={{ color: helper.getMissionStatusColor(item) }}
                >
                  <PhText subtitle>
                    {helper.getMissionStatusLabel(item, 3)}
                  </PhText>
                </PhGradientText>
              ) : (
                <PhText
                  subtitle
                  style={{ color: helper.getMissionStatusColor(item) }}
                >
                  {helper.getMissionStatusLabel(item, 3)}
                </PhText>
              )}
            </View>
            {item?.status == "active" ? (
              <PhButton gradient noFlex onPress={handleCompleteMission}>
                Finalizar
              </PhButton>
            ) : item?.status == "pending" ? (
              <PhButton gradient noFlex onPress={handleStartMission}>
                Iniciar
              </PhButton>
            ) : null}
          </PhRow>
        </>
      }
    >
      {loading ? (
        <PhLoadingContainer />
      ) : (
        <>
          {/* HEADER */}
          <LinearGradient
            colors={gradientConfs?.colors}
            start={gradientConfs?.start}
            end={gradientConfs?.end}
            style={{
              width: measures.screenWidth,
              height: (measures.screenWidth / 16) * 10,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Image
              source={helper.getPillarImage(item?.pillar)}
              style={{ zIndex: 99 }}
            />
          </LinearGradient>

          {/* SHORT DISCRIPTION, CREATED DATE, DUE DATE AND PROGRESS */}
          <View style={{ padding: measures.xSpace }}>
            <PhText subtitle>{helper.getPillarLabel(item?.pillar)}</PhText>
            <PhGradientText confs={helper.getPillarGradient(item?.pillar)}>
              <PhText header style={{ marginBottom: measures.ySpace }}>
                {item?.title}
              </PhText>
            </PhGradientText>
            <PhText paragraph style={{ marginBottom: measures.ySpace }}>
              {item?.short_description}
            </PhText>
            <PhRow style={{ marginBottom: 15 }}>
              <PhText paragraph>Vencimento</PhText>
              <PhText subtitle>{helper.getMissionStatusLabel(item, 2)}</PhText>
            </PhRow>
            <PhProgressBar
              value={helper.getMissionPercentage(item)}
              max={100}
              style={{
                marginBottom: measures.ySpace,
                activeColor: helper.getMissionProgressBarColor(item),
              }}
            />
            <PhText
              paragraph
              style={{ color: colors.dark50 }}
            >{`Missão criada ${helper.getContentDate(
              item?.created_at
            )}`}</PhText>
          </View>

          {/* DESCRIPTION */}
          {item?.description ? (
            <>
              <PhDivider />

              <View style={{ padding: measures.xSpace }}>
                <PhText header style={{ marginBottom: 10 }}>
                  Descrição
                </PhText>
                <PhText paragraph>{item?.description}</PhText>
              </View>
            </>
          ) : null}

          {/* EXTRA DESCRIPTION */}
          {item?.extra_description ? (
            <>
              <PhDivider />
              <View
                style={{
                  paddingHorizontal: measures.xSpace,
                  paddingTop: measures.ySpace,
                }}
              >
                <PhText header style={{ marginBottom: 10 }}>
                  Conteúdo extra
                </PhText>
                <PhText paragraph style={{ marginBottom: measures.ySpace }}>
                  {item?.extra_description}
                </PhText>
              </View>
            </>
          ) : null}

          {/* FILES */}
          {item?.files && item?.files.length ? (
            <>
              {item?.extra_description ? null : <PhDivider />}
              <View
                style={{
                  paddingHorizontal: measures.xSpace,
                  paddingBottom: measures.ySpace,
                  paddingTop: item?.extra_description ? 0 : measures.ySpace,
                }}
              >
                <PhRow justifyStart noFlex>
                  {item.files.map((elem, index) => (
                    <Pressable
                      onPress={() => handleOpenFile(elem)}
                      key={index}
                      style={{ ...styles.extraContentCard, marginRight: 10 }}
                    >
                      {elem.type == "file" ? (
                        <FontAwesome5 name={elem.type} solid size={35} />
                      ) : (
                        <Image
                          source={{ uri: environment.baseImgUrl + elem.path }}
                          style={{
                            ...styles.extraContentCard,
                            resizeMode: "contain",
                          }}
                        />
                      )}
                    </Pressable>
                  ))}
                </PhRow>
              </View>
            </>
          ) : null}

          {/* AUTHOR */}
          {item?.specialist_id ? (
            <>
              <PhDivider />

              <View style={{ padding: measures.xSpace }}>
                <PhRow style={{ marginBottom: 10 }}>
                  <PhText
                    header
                  >{`Criado por ${item?.specialist?.name}`}</PhText>
                  {item?.specialist?.specialist_info?.image ? (
                    <Image
                      source={{
                        uri:
                          environment.baseImgUrl +
                          item?.specialist?.specialist_info?.image,
                      }}
                      style={{ width: 32, height: 32, borderRadius: 16 }}
                    />
                  ) : (
                    <Image
                      source={require("../../assets/img/content_author_placeholder.png")}
                    />
                  )}
                </PhRow>
                <PhText paragraph>
                  {item?.specialist?.specialist_info?.bio}
                </PhText>
              </View>

              <PhButton
                loading={submitting}
                onPress={handleSendMessage}
                outline
                onPressDisabled={handleSendMessage}
                disabled={!isPremium}
                style={{ marginBottom: measures.bottomSpace }}
                rightIcon={
                  !isPremium ? (
                    <Image
                      source={require("../../assets/img/crown_icon.png")}
                      style={{ marginLeft: 5 }}
                    />
                  ) : null
                }
              >
                Enviar uma mensagem
              </PhButton>
            </>
          ) : null}
        </>
      )}

      <RBSheet
        animationType={"fade"}
        ref={refRBSheet}
        height={measures.screenHeight / 2}
        customStyles={{
          container: {
            borderTopRightRadius: 18,
            borderTopLeftRadius: 18,
            backgroundColor: colors.WHITE,
            paddingTop: measures.ySpace,
          },
          draggableIcon: {
            backgroundColor: colors.DARK,
          },
        }}
      >
        <PhText header style={{ marginHorizontal: measures.xSpace }}>
          Porque gostaria de cancelar essa missão?
        </PhText>

        <PhScrollView>
          <PhTextInput
            required
            multiline
            border={false}
            containerStyle={{ marginBottom: 0 }}
            placeholder="Conte pra gente o motivo"
            onChangeText={(text) => setReasonForCancelation(text)}
          />
        </PhScrollView>

        <PhDivider />

        <PhButton
          onPress={handleCancelMission}
          disabled={!reasonForCancelation}
          bgColor={colors.danger}
          containerStyle={{
            marginBottom: measures.bottomSpace,
            marginTop: measures.xSpace,
          }}
        >
          Solicitar cancelamento
        </PhButton>
      </RBSheet>
    </PhScrollView>
  );
}

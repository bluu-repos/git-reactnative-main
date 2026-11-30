import { FontAwesome5 } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  DeviceEventEmitter,
  Image,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import RBSheet from "react-native-raw-bottom-sheet";
import YoutubePlayer from "react-native-youtube-iframe";
import { useSelector } from "react-redux";
import MissionsCardItem from "../../components/MissionsCardItem";
import environment from "../../environment";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhButton, PhLink } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import {
  PhCenter,
  PhLoadingContainer,
  PhRow,
  PhScrollView,
} from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import { EventsService } from "../../services/EventsService";
import { HelperService } from "../../services/HelperService";
import UserService from "../../services/UserService";

export default function HomeScreen(props) {
  // REDUCERS
  const session = useSelector((state) => state.SessionReducer);

  // SERVICES
  const helper = new HelperService();
  const userService = new UserService();
  const eventsService = new EventsService();

  // STATES
  const [screenTitle, setScreenTitle] = useState(
    session ? `Olá, ${session?.name.split(" ")[0]}` : "Olá, Tutor(a)"
  );
  const [homeInfo, setHomeInfo] = useState();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [missionsLength, setMissionsLength] = useState(0);
  const [completedMissions, setCompletedMissions] = useState(0);
  const [currentEvent, setCurrentEvent] = useState();
  const [events, setEvents] = useState([]);

  // VARIABLES
  const isPremiumAccount = session?.isPremiumAccount;

  // REFS
  var rbsheetRef = useRef();

  // HOOKS
  useEffect(() => {
    const focus = props.navigation.addListener("focus", () => {
      setLoading(true);
      getHomeInfo();
    });
    return focus;
  }, []);

  // useEffect(() => {
  //   if (session) {
  //     changeTitleScreen();
  //   }
  // }, [session]);

  // const changeTitleScreen = () => {
  //   const title = session
  //     ? `Olá, ${session.name.split(" ")[0]}`
  //     : "Olá, Tutor(a)";
  //   setScreenTitle(title);
  // };

  useEffect(() => {
    const listener = DeviceEventEmitter.addListener(
      "UpdateHomeNotifications",
      () => {
        getHomeInfo();
      }
    );
    return () => listener.remove();
  }, []);

  const getHomeInfo = async () => {
    try {
      if (session) {
        await userService.syncUserWithApi();
      }
      let res = await userService.homeInfo();
      if (res.status) {
        setHomeInfo(res.data);
        setCompletedMissions(
          res.data.missions.filter((e) => e.status == "done").length
        );
        setMissionsLength(
          res.data.missions.filter((e) => e.status != "canceled").length
        );
      }
      // let events = await eventsService.list();
      // setEvents(events.data);
    } catch (e) {
      console.log("ERRO NO GET HOME INFO NA HOME SCREEN", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    getHomeInfo();
  };

  const handleSeeMoreMissions = (tab = null) => {
    props.navigation.navigate("MissionsTab");
    if (tab) {
      DeviceEventEmitter.emit("changeMissionsScreenTab", { tab });
    }
  };

  const handleMissionClicked = (item) => {
    if (item?.type == "standard" || item?.type == "premium") {
      if (!userService.userNeedsSubscription()) {
        missionClicked(item);
      }
    } else {
      missionClicked(item);
    }
  };

  const missionClicked = (item) => {
    props.navigation.navigate("LooseScreens", {
      screen: "MissionDetail",
      params: { mission: item },
    });
  };

  const handleSeeMoreArticles = () => {
    props.navigation.navigate("Articles");
  };

  const handleArticleClicked = (item) => {
    props.navigation.navigate("ArticleDetail", { itemId: item?.id });
  };

  const handleGoToChat = () => {
    DeviceEventEmitter.emit("changeAttendanceScreenTab", { type: "chat" });
    props.navigation.navigate("AttendanceTab");
  };

  const handleGoToAppointment = () => {
    DeviceEventEmitter.emit("changeAttendanceScreenTab", {
      type: "consultation",
    });
    props.navigation.navigate("AttendanceTab");
  };

  const handleGoToNotifications = () => {
    props.navigation.navigate("Notifications");
  };

  const handleMakeAnAppointment = (type = null) => {
    if (!userService.userNeedsLogin()) {
      if (type == "medical_duty") {
        let params = { appointmentForm: { pillar: type } };
        props.navigation.navigate("LooseScreens", {
          screen: "CreateAppointmentSpecialist",
          params,
        });
      } else {
        props.navigation.navigate("LooseScreens", {
          screen: "CreateAppointmentPillar",
        });
      }
    }
  };

  const handleCreateChat = (subject) => {
    if (!userService.userNeedsLogin()) {
      let params = { chatForm: { subject } };
      props.navigation.navigate("LooseScreens", {
        screen: "CreateChatReason",
        params,
      });
    }
  };

  const handleEventClicked = async (item) => {
    try {
      if (!userService.userNeedsLogin()) {
        setCurrentEvent(item);
        let res = await eventsService.show(item?.id);
        if (res.data.participating) {
          props.navigation.navigate("LooseScreens", {
            screen: "Webview",
            params: { uri: item?.link },
          });
        } else {
          rbsheetRef.current.open();
        }
      }
    } catch (error) {
      console.log(
        "ERRO NO HANDLE EVENT CLICKED",
        JSON.stringify(error, null, 4)
      );
    }
  };

  const handleConfirmAttendance = async () => {
    try {
      await eventsService.eventParticipation({ event_id: currentEvent?.id });
      props.navigation.navigate("LooseScreens", {
        screen: "Webview",
        params: { uri: currentEvent?.link },
      });
      rbsheetRef.current.close();
    } catch (error) {
      console.log(
        "ERRO NO HANDLE CONFIRM ATTENDANCE",
        JSON.stringify(error, null, 4)
      );
    }
  };

  // STYLES
  const styles = {
    card: {
      flex: 1,
      padding: measures.xSpace,
      borderWidth: 2,
      borderRadius: 10,
      borderColor: colors.BORDER_COLOR,
    },
    youtube: {
      marginHorizontal: measures.xSpace,
      borderRadius: 20,
      overflow: "hidden",
      marginBottom: measures.ySpace,
    },
  };

  // COMPONENTS
  const CardItem = ({ item, index, onPress, type }) => {
    const styles = {
      imageStyle: {
        width: 250,
        height: 150,
        borderRadius: 16,
        marginBottom: 10,
      },
    };

    const imageURL = item?.image || item?.file;
    const image = imageURL
      ? { uri: environment.baseImgUrl + imageURL }
      : require("../../assets/img/content_placeholder.png");

    return (
      <Pressable
        onPress={() => onPress()}
        style={{
          width: 250,
          marginRight:
            index + 1 == homeInfo?.articles.length || events.length
              ? measures.xSpace * 2
              : measures.xSpace,
        }}
      >
        <Image source={image} style={styles.imageStyle} />
        <PhText paragraph style={{ marginBottom: 10 }}>
          {item?.title}
        </PhText>
        <PhText label style={{ color: colors.dark50 }}>{`${
          type == "event" ? "" : "Publicado"
        } ${helper.getContentDate(
          item?.publication_date ? item?.publication_date : item.created_at,
          type == "event"
        )}`}</PhText>
      </Pressable>
    );
  };

  const AppointmentCallToAction = () => {
    const styles = {
      cardContainer: {
        marginBottom: measures.ySpace,
        padding: measures.xSpace,
        borderRadius: 20,
        width: 260,
        marginTop: 25,
      },
      bubbleContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        position: "absolute",
        left: 20,
        top: -25,
        justifyContent: "center",
        alignItems: "center",
      },
    };
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          marginHorizontal: measures.xSpace,
        }}
      >
        <View
          style={{
            ...styles.cardContainer,
            marginRight: measures.xSpace,
            backgroundColor: colors.primary10,
          }}
        >
          <View
            style={{
              ...styles.bubbleContainer,
              backgroundColor: colors.primary,
            }}
          >
            <FontAwesome5 name="shield-alt" size={30} color="white" />
          </View>
          <PhText header style={{ marginTop: 10 }}>{`Prevenção`}</PhText>
          <PhText
            paragraph
            style={{ marginBottom: measures.ySpace }}
          >{`Clique aqui pra agendar uma consulta com um especialista.`}</PhText>
          <PhButton
            noFlex
            noMargin
            onPress={handleMakeAnAppointment}
          >{`Agendar consulta`}</PhButton>
        </View>
        <View
          style={{
            ...styles.cardContainer,
            marginRight: measures.xSpace * 2,
            backgroundColor: `${colors.warning}19`,
          }}
        >
          <View
            style={{
              ...styles.bubbleContainer,
              backgroundColor: colors.warning,
            }}
          >
            <FontAwesome5 name="comment" size={30} color="white" />
          </View>
          <PhText header style={{ marginTop: 10 }}>{`Chat de plantão`}</PhText>
          <PhText
            paragraph
            style={{ marginBottom: measures.ySpace }}
          >{`Fale agora com um veterinário de plantão.`}</PhText>
          <PhButton
            bgColor={colors.warning}
            noFlex
            noMargin
            onPress={() => handleCreateChat("medical_duty")}
          >{`Iniciar conversa`}</PhButton>
        </View>
        {/* <View
          style={{
            ...styles.cardContainer,
            marginRight: measures.xSpace * 2,
            backgroundColor: `${colors.danger}19`,
          }}
        >
          <View
            style={{
              ...styles.bubbleContainer,
              backgroundColor: colors.danger,
            }}
          >
            <FontAwesome5 name="stethoscope" size={30} color="white" />
          </View>
          <PhText header style={{ marginTop: 10 }}>{`Plantão`}</PhText>
          <PhText
            paragraph
            style={{ marginBottom: measures.ySpace }}
          >{`Fale agora com um veterinário de plantão.`}</PhText>
          <PhButton
            bgColor={colors.danger}
            noFlex
            noMargin
            onPress={() => handleMakeAnAppointment("medical_duty")}
          >{`Agendar consulta`}</PhButton>
        </View> */}
      </ScrollView>
      // <View style={styles.cardContainer}>
      //   <PhText
      //     header
      //     style={{ color: colors.primary }}
      //   >{`Comece por aqui`}</PhText>
      //   <PhText
      //     paragraph
      //     style={{ color: colors.primary, marginBottom: measures.ySpace }}
      //   >{`Um especialista está te esperando! Clique abaixo para agendar um papo`}</PhText>
      //   <PhButton
      //     noFlex
      //     noMargin
      //     onPress={handleMakeAnAppointment}
      //   >{`Conversar com um especialista`}</PhButton>
      // </View>
    );
  };

  return (
    <PhScrollView
      {...props}
      onRefresh={handleRefresh}
      refreshing={refreshing}
      screenTitle={screenTitle}
      setHeaderOptions={{ headerLeft: null }}
    >
      {/* HEADER */}
      <PhRow noFlex style={{ marginBottom: measures.ySpace }}>
        <PhText pagetitle style={{ marginLeft: 20, minWidth: 190 }}>
          {screenTitle}
        </PhText>
        <Pressable onPress={handleGoToNotifications}>
          {session ? (
            homeInfo?.unread_push_count ? (
              <Image
                source={require("../../assets/img/notification_bell_with_badge_icon.png")}
                style={{ marginRight: measures.xSpace }}
              />
            ) : (
              <Image
                source={require("../../assets/img/notification_bell_icon.png")}
                style={{ marginRight: measures.xSpace }}
              />
            )
          ) : null}
        </Pressable>
      </PhRow>

      {/* CALL TO ACTION - APPOINTMENT */}
      <AppointmentCallToAction />

      {/* PREMIUM BANNER */}
      {/* {!isPremiumAccount ? (
        <PremiumBanner containerStyle={{ marginBottom: measures.ySpace }} />
      ) : null} */}

      {/* VIDEO */}
      {/* <PhDivider style={{ marginBottom: measures.ySpace }} />
      <PhText
        header
        style={{
          marginBottom: measures.xSpace,
          marginHorizontal: measures.xSpace,
        }}
      >
        Conheça o aplicativo
      </PhText>
      <View style={styles.youtube}>
        <YoutubePlayer
          forceAndroidAutoplay={false}
          height={((measures.screenWidth - 40) * 9) / 16 - 1}
          width={measures.screenWidth - 40}
          webViewStyle={{ opacity: 0.99 }}
          contentScale={0.5625}
          play={false}
          videoId={
            "https://youtube.com/embed/QqgsbK1r6qo".split("/").slice(-1)[0]
          }
          onError={(e) => console.log("erro", JSON.stringify(e, null, 4))}
        />
      </View> */}

      <PhDivider style={{ marginBottom: measures.ySpace }} />

      {session?.subsType == "full" ? (
        <View style={{ marginBottom: measures.ySpace }}>
          {/* MISSIONS AND TASKS */}
          <View
            style={{
              paddingHorizontal: measures.xSpace,
              paddingBottom: measures.ySpace,
            }}
          >
            <PhRow style={{ marginBottom: measures.ySpace }}>
              <PhText header>Missões e tarefas</PhText>
              <PhLink onPress={() => handleSeeMoreMissions("for_my_pet")}>
                Ver mais
              </PhLink>
            </PhRow>
            <PhRow>
              <Pressable
                disabled={!session?.pet}
                style={{
                  ...styles.card,
                  marginRight: 10,
                  opacity: session?.pet ? 1 : 0.5,
                }}
                onPress={() => handleSeeMoreMissions("for_my_pet")}
              >
                <PhText subtitle>Para seu pet</PhText>
                <PhText header style={{ color: colors.primary }}>{`${
                  missionsLength - completedMissions
                } ${
                  missionsLength - completedMissions == 1 ? "missão" : "missões"
                }`}</PhText>
                <PhText paragraph>pendentes</PhText>
              </Pressable>
              <Pressable
                style={{ ...styles.card, marginLeft: 10 }}
                onPress={() => handleSeeMoreMissions("for_me")}
              >
                <PhText subtitle>Para você</PhText>
                <PhText header style={{ color: colors.primary }}>{`${
                  homeInfo?.tasks?.length || 0
                } ${
                  homeInfo?.tasks?.length == 1 ? "tarefa" : "tarefas"
                }`}</PhText>
                <PhText paragraph>pendentes</PhText>
              </Pressable>
            </PhRow>
          </View>

          <PhDivider />

          {/* MISSIONS */}

          <View style={{ paddingVertical: measures.ySpace }}>
            <PhRow
              style={{
                marginBottom: measures.ySpace,
                marginHorizontal: measures.xSpace,
              }}
            >
              <PhText header>Missões pro meu pet</PhText>
              <PhLink onPress={() => handleSeeMoreMissions("for_my_pet")}>
                Ver mais
              </PhLink>
            </PhRow>
            {loading ? (
              <PhLoadingContainer containerStyle={{ height: 228 }} />
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ marginHorizontal: measures.xSpace }}
              >
                {homeInfo?.missions.length ? (
                  homeInfo?.missions.map((elem, index) => (
                    <MissionsCardItem
                      key={index}
                      item={elem}
                      index={index}
                      length={homeInfo?.missions.length}
                      onPress={() => handleMissionClicked(elem)}
                    />
                  ))
                ) : (
                  <PhCenter
                    style={{
                      width: 300,
                      height: 228,
                      borderColor: colors.BORDER_COLOR,
                      borderWidth: 2,
                      borderRadius: 16,
                    }}
                  >
                    <PhText header style={{ color: colors.dark50 }}>
                      Nenhuma missão
                    </PhText>
                    <PhText
                      paragraph
                      style={{ textAlign: "center", color: colors.dark50 }}
                    >{`Em breve iremos trazer\nmissões para seu pet`}</PhText>
                  </PhCenter>
                )}
              </ScrollView>
            )}
          </View>
          <PhDivider />
        </View>
      ) : null}

      {/* CONTENTS */}
      <View style={{ paddingBottom: measures.ySpace }}>
        <PhRow
          style={{
            marginBottom: measures.ySpace,
            marginHorizontal: measures.xSpace,
          }}
        >
          <PhText header>Conteúdos pra você</PhText>
          <PhLink onPress={handleSeeMoreArticles}>Ver mais</PhLink>
        </PhRow>
        {loading ? (
          <PhLoadingContainer containerStyle={{ height: 228 }} />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ marginHorizontal: measures.xSpace }}
          >
            {homeInfo?.articles && homeInfo?.articles.length ? (
              homeInfo?.articles?.map((elem, index) => (
                <CardItem
                  key={index}
                  index={index}
                  item={elem}
                  type={"article"}
                  onPress={() => handleArticleClicked(elem)}
                />
              ))
            ) : (
              <PhCenter
                style={{
                  width: 300,
                  height: 228,
                  borderColor: colors.BORDER_COLOR,
                  borderWidth: 2,
                  borderRadius: 16,
                }}
              >
                <PhText header style={{ color: colors.dark50 }}>
                  Nenhum conteúdo
                </PhText>
                <PhText
                  paragraph
                  style={{ textAlign: "center", color: colors.dark50 }}
                >{`Em breve teremos conteúdos para você e seu pet`}</PhText>
              </PhCenter>
            )}
          </ScrollView>
        )}
      </View>

      <PhDivider />

      {/* EVENTS */}
      <View style={{ paddingVertical: measures.ySpace }}>
        <PhRow
          style={{
            marginBottom: measures.ySpace,
            marginHorizontal: measures.xSpace,
          }}
        >
          <PhText header>Eventos</PhText>
        </PhRow>
        {loading ? (
          <PhLoadingContainer containerStyle={{ height: 228 }} />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 1 }}
            contentContainerStyle={{ marginHorizontal: measures.xSpace }}
          >
            {homeInfo?.events?.length
              ? homeInfo?.events?.map((elem, index) => (
                  <CardItem
                    key={index}
                    index={index}
                    item={elem}
                    type={"event"}
                    onPress={() => handleEventClicked(elem)}
                  />
                ))
              : null}
          </ScrollView>
        )}
      </View>

      {/* ATTENDENCE */}
      {isPremiumAccount ? (
        <>
          <PhDivider />
          <View style={{ padding: measures.xSpace }}>
            <Pressable
              onPress={() => handleCreateChat("app_team")}
              style={{ flex: 1, marginRight: 10 }}
            >
              <View
                style={{
                  backgroundColor: colors.dark5,
                  height: 150,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 10,
                  marginBottom: 10,
                }}
              >
                <Image
                  source={require("../../assets/img/chat_icon.png")}
                  style={{ height: 30, width: 31, marginBottom: 10 }}
                />
                <PhText label style={{ marginBottom: 10 }}>
                  Precisa de suporte
                </PhText>
                <PhText paragraph>Fale com nosso time</PhText>
              </View>
            </Pressable>
            {/* <PhText header style={{ marginBottom: measures.xSpace }}>
              Atendimento
            </PhText>
            <PhRow alignStart>
              <Pressable
                onPress={handleGoToChat}
                style={{ flex: 1, marginRight: 10 }}
              >
                <View
                  style={{
                    backgroundColor: colors.dark5,
                    height: 127,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 10,
                    marginBottom: 10,
                  }}
                >
                  <Image source={require("../../assets/img/chat_icon.png")} />
                </View>
                <PhText label style={{ marginBottom: 10 }}>
                  Chat
                </PhText>
                <PhText paragraph>
                  Converse com um especialista Bluu agora.
                </PhText>
              </Pressable>
              <Pressable
                onPress={handleGoToAppointment}
                style={{ flex: 1, marginLeft: 10 }}
              >
                <View
                  style={{
                    backgroundColor: colors.dark5,
                    height: 127,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 10,
                    marginBottom: 10,
                  }}
                >
                  <Image
                    source={require("../../assets/img/appointment_icon.png")}
                  />
                </View>
                <PhText label style={{ marginBottom: 10 }}>
                  Consulta
                </PhText>
                <PhText paragraph>
                  Agende um consulta com um especialista Bluu.
                </PhText>
              </Pressable>
            </PhRow> */}
          </View>
        </>
      ) : null}

      {/* EVENT BOTTOM SHEET */}
      <RBSheet
        animationType={"fade"}
        ref={rbsheetRef}
        height={measures.screenHeight / 3}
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
        <ScrollView>
          <View
            style={{ flex: 1, alignItems: "center", padding: measures.xSpace }}
          >
            <PhText
              header
              style={{
                textAlign: "center",
                paddingBottom: 12,
                color: colors.DARK,
              }}
            >
              {`Deseja confirmar sua participação?`}
            </PhText>
            {/* <PhText
              paragraph
              style={{
                textAlign: "center",
                paddingHorizontal: 12,
                color: colors.DARK,
              }}
            >{`Deseja confirmar sua participação?`}</PhText> */}
            <View
              style={{
                flexDirection: "row",
                flex: 1,
                justifyContent: "space-between",
                paddingTop: 12,
                paddingHorizontal: 12,
              }}
            >
              <PhButton
                link
                textStyle={{ color: colors.DARK }}
                onPress={() => rbsheetRef.current.close()}
                style={{ flex: 1, marginTop: measures.ySpace }}
              >
                Fechar
              </PhButton>
              <PhButton
                link
                onPress={handleConfirmAttendance}
                style={{ flex: 1, marginTop: measures.ySpace }}
              >
                Participar
              </PhButton>
            </View>
          </View>
        </ScrollView>
      </RBSheet>
    </PhScrollView>
  );
}

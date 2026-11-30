import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import { Image, Switch } from "react-native";
import { useSelector } from "react-redux";
import environment from "../../environment";
import { PhDivider } from "../../phTemplates/components";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { NotificationsService } from "../../services/NotificationsService";
import PushNotificationService from "../../services/PushNotificationService";
import UserService from "../../services/UserService";

const userService = new UserService();

export default function NotificationsSettingsScreen(props) {
  const screenTitle = "Notificações";

  const session = useSelector((state) => state.SessionReducer);

  const pushNotificationService = new PushNotificationService();
  const notificationsService = new NotificationsService();

  const isPremiumAccount = session?.isPremiumAccount;

  const [status, setStatus] = useState("");
  const [newMissions, setNewMissions] = useState(false);
  const [expiringMission, setExpiringMission] = useState(false);
  const [upcomingAppointment, setUpcomingAppointment] = useState(false);
  const [chatMessage, setChatMessage] = useState(false);
  const [newArticle, setNewArticle] = useState(false);

  useEffect(() => {
    getNotificationStatus();
  }, []);

  const getNotificationStatus = async () => {
    const st = await pushNotificationService.getPermission(false, false);
    setStatus(st);

    session?.notification_settings.map((elem) => {
      switch (elem.setting) {
        case "chat_message":
          setChatMessage(st === "granted" && elem.active);
          break;
        case "upcoming_appointment":
          setUpcomingAppointment(st === "granted" && elem.active);
          break;
        case "expiring_mission":
          setExpiringMission(st === "granted" && elem.active);
          break;
        case "new_mission":
          setNewMissions(st === "granted" && elem.active);
          break;
        case "new_article":
          setNewArticle(st === "granted" && elem.active);
          break;
        default:
          break;
      }
    });
    return st;
  };

  const updateUser = (params) => {
    userService
      .update(session?.id, params)
      .then((res) => {})
      .catch((error) =>
        console.log(
          "ERRO NO UPDATE USER NO NOTIFICATIONS SETTINGS SCREEN",
          error
        )
      );
  };

  const updateNotificationSettings = (key, params) => {
    notificationsService
      .settings(key, params)
      .then((res) => {
        userService.syncUserWithApi();
      })
      .catch((error) =>
        console.log(
          "ERRO NO UPDATE NOTIFICATIONS SETTINGS NA NOTIFICATIONS SETTINGS SCREEN",
          error
        )
      );
  };

  const handleNotificationSettingsChanged = async (type, setting) => {
    let sns = session?.notification_settings;

    let newSns = sns.map((e) => ({
      ...e,
      active: e.setting == type ? !setting : e.active,
    }));

    let hasActive = newSns.some((e) => e.active);

    let token = "";
    if (status === "granted") {
      if (hasActive) {
        token =
          await pushNotificationService.registerForPushNotificationsAsync();
      }
      updateUser({ notification_token: token });
      handleNotificationSettings(type);
    } else {
      const st = await pushNotificationService.getPermission();
      setStatus(st);
      if (st === "granted") {
        token =
          await pushNotificationService.registerForPushNotificationsAsync();
        updateUser({ notification_token: token });
      }
    }
  };

  const handleNotificationSettings = (type) => {
    switch (type) {
      case "chat_message":
        if (isPremiumAccount) {
          setChatMessage((chatMessage) => !chatMessage);
          updateNotificationSettings("chat_message", { active: !chatMessage });
        }
        break;
      case "upcoming_appointment":
        if (isPremiumAccount) {
          setUpcomingAppointment((upcomingAppointment) => !upcomingAppointment);
          updateNotificationSettings("upcoming_appointment", {
            active: !upcomingAppointment,
          });
        }
        break;
      case "expiring_mission":
        if (isPremiumAccount) {
          setExpiringMission((expiringMission) => !expiringMission);
          updateNotificationSettings("expiring_mission", {
            active: !expiringMission,
          });
        }
        break;
      case "new_mission":
        setNewMissions((newMissions) => !newMissions);
        updateNotificationSettings("new_mission", { active: !newMissions });
        break;
      case "new_article":
        setNewArticle((newArticle) => !newArticle);
        updateNotificationSettings("new_article", { active: !newArticle });
        break;
    }
  };

  return (
    <PhScrollView
      {...props}
      screenTitle={screenTitle}
      scrollViewProps={{ contentContainerStyle: { padding: measures.ySpace } }}
    >
      <PhText pagesubtitle>{screenTitle}</PhText>

      <PhText
        paragraph
        style={{ paddingVertical: 10 }}
      >{`Aqui você pode escolher quais tipos de mensagens do ${environment.appName} deseja receber`}</PhText>

      <LinearGradient
        colors={colors.primaryGradient}
        start={measures.primaryGradientStart}
        end={measures.primaryGradientEnd}
        style={{
          borderRadius: 37,
          paddingHorizontal: 10,
          backgroundColor: colors.dark5,
          height: 27,
          justifyContent: "center",
          alignSelf: "flex-start",
          paddingVertical: 3,
        }}
      >
        <PhText action style={{ color: colors.WHITE, textAlign: "center" }}>
          {"Aplicativo"}
        </PhText>
      </LinearGradient>

      {status === "denied" ? (
        <PhText
          paragraph
          style={{ color: colors.danger, paddingTop: measures.ySpace }}
        >
          {`Você não autorizou o ${environment.appName} te enviar notificações. Para receber notificações, você deve dar autorização nas configurações do sistema.`}
        </PhText>
      ) : null}

      <PhRow justifyCenter style={{ paddingVertical: measures.ySpace }}>
        <PhText paragraph style={{ opacity: status !== "denied" ? 1 : 0.25 }}>
          {"Novas missões"}
        </PhText>
        <Switch
          border={false}
          style={{ opacity: status !== "denied" ? 1 : 0.25 }}
          value={newMissions}
          disabled={status === "denied"}
          // value={ true }
          onChange={() =>
            handleNotificationSettingsChanged("new_mission", newMissions)
          }
          trackColor={{ false: colors.dark15, true: colors.primary }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.dark15}
        ></Switch>
      </PhRow>

      <PhDivider />

      <PhRow justifyCenter style={{ paddingVertical: measures.ySpace }}>
        <PhRow justifyStart>
          <PhText
            paragraph
            style={{ marginRight: 10, opacity: status !== "denied" ? 1 : 0.25 }}
          >
            {"Novos conteúdos"}
          </PhText>
          {!isPremiumAccount ? (
            <Image source={require("../../assets/img/crown_icon.png")} />
          ) : null}
        </PhRow>
        <Switch
          style={{
            opacity: isPremiumAccount && status !== "denied" ? 1 : 0.25,
          }}
          disabled={!isPremiumAccount}
          value={newArticle}
          onChange={() =>
            handleNotificationSettingsChanged("new_article", newArticle)
          }
          trackColor={{ false: colors.dark15, true: colors.primary }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.dark15}
        ></Switch>
      </PhRow>

      <PhDivider />

      <PhRow justifyCenter style={{ paddingVertical: measures.ySpace }}>
        <PhRow justifyStart>
          <PhText
            paragraph
            style={{ marginRight: 10, opacity: status !== "denied" ? 1 : 0.25 }}
          >
            {"Missões que vão vencer"}
          </PhText>
          {!isPremiumAccount ? (
            <Image source={require("../../assets/img/crown_icon.png")} />
          ) : null}
        </PhRow>
        <Switch
          style={{
            opacity: isPremiumAccount && status !== "denied" ? 1 : 0.25,
          }}
          disabled={!isPremiumAccount}
          value={expiringMission}
          onChange={() =>
            handleNotificationSettingsChanged(
              "expiring_mission",
              expiringMission
            )
          }
          trackColor={{ false: colors.dark15, true: colors.primary }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.dark15}
        ></Switch>
      </PhRow>

      <PhDivider />

      <PhRow justifyCenter style={{ paddingVertical: measures.ySpace }}>
        <PhRow justifyStart>
          <PhText
            paragraph
            style={{ marginRight: 10, opacity: status !== "denied" ? 1 : 0.25 }}
          >
            {"Datas de consulta"}
          </PhText>
          {!isPremiumAccount ? (
            <Image source={require("../../assets/img/crown_icon.png")} />
          ) : null}
        </PhRow>
        <Switch
          border={false}
          style={{
            opacity: isPremiumAccount && status !== "denied" ? 1 : 0.25,
          }}
          disabled={!isPremiumAccount}
          value={upcomingAppointment}
          onChange={() =>
            handleNotificationSettingsChanged(
              "upcoming_appointment",
              upcomingAppointment
            )
          }
          trackColor={{ false: colors.dark15, true: colors.primary }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.dark15}
        ></Switch>
      </PhRow>

      <PhDivider />

      <PhRow justifyCenter style={{ paddingVertical: measures.ySpace }}>
        <PhRow justifyStart>
          <PhText
            paragraph
            style={{ marginRight: 10, opacity: status !== "denied" ? 1 : 0.25 }}
          >
            {"Mensagens"}
          </PhText>
          {!isPremiumAccount ? (
            <Image source={require("../../assets/img/crown_icon.png")} />
          ) : null}
        </PhRow>
        <Switch
          border={false}
          style={{
            opacity: isPremiumAccount && status !== "denied" ? 1 : 0.25,
          }}
          disabled={!isPremiumAccount}
          value={chatMessage}
          onChange={() =>
            handleNotificationSettingsChanged("chat_message", chatMessage)
          }
          trackColor={{ false: colors.dark15, true: colors.primary }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.dark15}
        ></Switch>
      </PhRow>

      <PhDivider />
    </PhScrollView>
  );
}

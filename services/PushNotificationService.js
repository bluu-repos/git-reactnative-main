var pkg = require("../app.json");
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { useRef } from "react";
import { ChatService } from "./ChatService";
import { MissionsService } from "./MissionsService";
import PermissionsService from "./PermissionsService";
import * as RootNavigation from "./../routes/RootNavigation";
import UserInfoService from "./UserInfoService";
import { NotificationsService } from "./NotificationsService";
import { DeviceEventEmitter, Platform } from "react-native";
import UserService from "./UserService";

export default class PushNotificationService {
  constructor() {
    this.userService = new UserService();
    this.permissionsService = new PermissionsService();
    this.missionService = new MissionsService();
    this.chatService = new ChatService();
    this.userInfoService = new UserInfoService();
    this.notificationsService = new NotificationsService();
    this.notificationListener = useRef();
    this.responseListener = useRef();
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }

  setBadgeCount = () => {
    Notifications.setBadgeCountAsync(0);
  };

  setupNotificationReceivers(notificationReceived, notificationTapped) {
    this.notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        // fired whenever a notification is received while the app is foregrounded
        if (notificationReceived) {
          notificationReceived(notification.request.content.data);
        }
      });

    this.responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        // This listener is fired whenever a user taps the notification
        if (notificationTapped) {
          notificationTapped(response.notification.request.content.data);
        }
      });
  }

  handleNotificationReceived = async (notification) => {
    console.log({ notification });

    DeviceEventEmitter.emit("UpdateHomeNotifications");

    // let res = await this.notificationsService.list()

    switch (notification?.target_type) {
      case "mission":
        // this.userInfoService.updateInfo({ hasMissionNotification: res.data.some(e => e.target_type == 'mission' && !e.read) })
        this.userInfoService.updateInfo({ hasMissionNotification: true });
        break;
      case "appointment":
        // this.userInfoService.updateInfo({ hasAppointmentNotification: res.data.some(e => e.target_type == 'appointment' && !e.read) })
        this.userInfoService.updateInfo({ hasAppointmentNotification: true });
        break;
      case "chat":
        let chat = await this.chatService.list();
        this.userInfoService.updateInfo({
          hasChatNotification: chat.data.some(
            (e) => e?.latest_message && !e?.latest_message?.read
          ),
        });
        break;
    }
  };

  handleNotificationTapped = async (notification) => {
    // let type = notification?.task?.target || notification?.target_type
    console.log(
      "HANDLE NOTIFICATION TAPPED",
      JSON.stringify(notification, null, 4)
    );

    switch (notification?.target_type) {
      case "article":
        RootNavigation.navigate("ArticleDetail", {
          itemId: notification?.target_id,
        });
        break;
      case "mission":
        let mission = await this.missionService.show(notification?.target_id);
        mission = mission.data;
        console.log("mission", JSON.stringify(mission, null, 4));
        if (mission?.type == "standard" || mission?.type == "premium") {
          if (!this.userService.userNeedsSubscription()) {
            RootNavigation.navigate("LooseScreens", {
              screen: "MissionDetail",
              params: { mission },
            });
          }
        } else {
          RootNavigation.navigate("LooseScreens", {
            screen: "MissionDetail",
            params: { mission },
          });
        }
        break;
      case "appointment":
        RootNavigation.navigate("AttendanceTab", {
          screen: "AppointmentDetail",
          params: { appointmentId: notification?.target_id },
          initial: false,
        });
        break;
      case "task":
        RootNavigation.navigate("MissionsTab");
        DeviceEventEmitter.emit("changeMissionsScreenTab", { tab: "for_me" });
        break;
      case "chat":
        let room = await this.chatService.show(notification?.target_id);
        RootNavigation.navigate("LooseScreens", {
          screen: "ChatRoom",
          params: { room: room.data },
        });
        break;
    }
  };

  /**
   *
   * @description verifica a permissao do usuário,
   * Se nao foi determinada pergunta se deseja aceitar ou nao.
   * Se for denied, verifica se pode perguntar de novo ( pq no aparelho da pra vc escolher pra nunca mais perguntar) e entao pergunta novamente.
   * Passando a função com os parametros default, ele executa com todos os alerts
   * Passando a funcao com os 2 parametros false, ele retorna só o status da permissao, util quando quiser só consultar
   * @param {*} showAlert mostra o alert de configurações do app default: true
   * @param {*} requestIfFirstTime se for a primeira vez que esta verificando a permissao, ja exibe o alert de permitir ou nao
   * @returns status da permissao: granted, undetermined, denied
   */
  async getPermission(showAlert = true, requestIfFirstTime = true) {
    const existingStatus = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus.status;
    if (finalStatus === "denied") {
      if (existingStatus.canAskAgain && requestIfFirstTime) {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      } else {
        if (showAlert) {
          this.permissionsService.showSettingsAlert(
            this.permissionsService.ALERT_NOTIFICATIONS
          );
        }
      }
    }
    if (finalStatus === "undetermined") {
      if (requestIfFirstTime) {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
    }
    return finalStatus;
  }

  /**
   *
   * @description verifica a permissao mostrando os devidos alerts e retorna o push notification token
   * @returns retorna o token criado pelo expo
   */
  async registerForPushNotificationsAsync() {
    let token;
    if (Device.isDevice) {
      const status = await this.getPermission();
      if (status === "granted") {
        token = (
          await Notifications.getExpoPushTokenAsync({
            projectId: pkg.expo.extra.eas.projectId,
          })
        ).data;
        // let experienceId = `@phurshell/${pkg.expo.slug}`;
        // token = (await Notifications.getExpoPushTokenAsync({ experienceId }))
        //   .data;
        if (Platform.OS === "android") {
          Notifications.setNotificationChannelAsync(`${pkg.expo.name}`, {
            name: `${pkg.expo.name}`,
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
          });
        }
      }
      return token;
    } else {
      throw { message: "Push not supported" };
    }
  }
}

var pkg = require("../app.json");
import Constants from "expo-constants";
import { ActivityAction, startActivityAsync } from "expo-intent-launcher";
import { Alert, Linking, Platform } from "react-native";

export default class PermissionsService {
  constructor() {}

  ALERT_NOTIFICATIONS = 1;
  ALERT_MEDIA = 2;
  ALERT_LOCATION = 3;

  showSettingsAlert(type, onCancelled = () => {}, onConfirmed = () => {}) {
    let title;
    let message;
    let action = ActivityAction.APPLICATION_DETAILS_SETTINGS;
    switch (type) {
      case this.ALERT_LOCATION:
        title = "Permissão negada";
        message =
          "Verificamos que você não deu permissão para usar sua localização.\nSe deseja permitir, você pode autorizar no menu de configurações do seu aparelho";
        break;
      case this.ALERT_MEDIA:
        title = "Permissão negada";
        message =
          "Verificamos que você não deu permissão para usar sua camera ou galeria.\nSe deseja permitir, você pode autorizar no menu de configurações do seu aparelho";
        break;
      case this.ALERT_NOTIFICATIONS:
        title = "Permissão negada";
        message =
          "Verificamos que você não deu permissão para o uso de notitifações.\nSe deseja permitir, você pode autorizar no menu de configurações do seu aparelho";
        break;
      default:
        return;
    }

    Alert.alert(
      title,
      message,
      [
        {
          text: "Cancelar",
          onPress: () => {
            onCancelled();
          },
          style: "cancel",
        },
        {
          text: "Ir para configurações",
          onPress: () => {
            if (Platform.OS == "ios") {
              Linking.openURL("app-settings:");
            } else {
              // const pkg = Constants.manifest.releaseChannel
              // 	? Constants.manifest.android.package  // When published, considered as using standalone build
              // 	: "host.exp.exponent"; // In expo client mode
              // startActivityAsync(action, { data: 'package:' + pkg })
              console.log("Cheguei 1");
              startActivityAsync(ActivityAction.APPLICATION_DETAILS_SETTINGS, {
                data: "package:" + Constants.expoConfig.android.package,
              });
              console.log("Cheguei 2");
            }
            onConfirmed();
          },
        },
      ],
      { cancelable: true }
    );
  }
}

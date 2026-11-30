import { Platform } from "react-native";

const pkg = require("./app.json");

export default environment = {
  appName: process.env.EXPO_PUBLIC_APP_NAME,
  baseUrl: process.env.EXPO_PUBLIC_API_URL,
  baseImgUrl: process.env.EXPO_PUBLIC_BASE_IMG_URL,
  pusherKey: process.env.EXPO_PUBLIC_PUSHER_KEY,
  pusherConf: {
    // encrypted: true,
    // disableStats: true,
    // forceTLS: true,
    // wsHost: process.env.EXPO_PUBLIC_PUSHER_HOST,
    // wsPort: process.env.EXPO_PUBLIC_PUSHER_PORT,
    // wssPort: process.env.EXPO_PUBLIC_PUSHER_PORT,
    cluster: process.env.EXPO_PUBLIC_PUSHER_CLUSTER,
  },
  subscriptionPlanId: process.env.EXPO_PUBLIC_SUBSCRIPTION_PLAN_ID,
  appVersion: `${pkg.expo.version} (${
    Platform.OS == "android"
      ? pkg.expo.android.versionCode
      : pkg.expo.ios.buildNumber
  }) ${process.env.EXPO_PUBLIC_APP_ENVIRONMENT_STRING}`,
  IAP_SUBSCRIPTION_SKUS: {
    ios: "ios_premium_subscription",
    android: "android_premium_subscription",
  },
  WEB_APP_URL: process.env.EXPO_PUBLIC_WEB_APP_URL,
  WHATSAPP_PHONE_NUMBER: process.env.EXPO_PUBLIC_WHATSAPP_PHONE_NUMBER,
  WHATSAPP_TEXT_MESSAGE: process.env.EXPO_PUBLIC_WHATSAPP_TEXT_MESSAGE,
};

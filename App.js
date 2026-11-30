import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import "expo-dev-client";
import * as Notifications from "expo-notifications";
import { requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import "moment/locale/pt-br";
import React, { useEffect } from "react";
import { AppState, View } from "react-native";
import { Settings } from "react-native-fbsdk-next";
import { Provider, useSelector } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { PhBottomAlert, PhToast } from "./phTemplates/components";
import { PhSplashScreen } from "./phTemplates/containers";
import EmailConfirmationStack from "./routes/EmailConfirmationStack";
import LooseScreensStack from "./routes/LooseScreensStack";
import ModalStack from "./routes/ModalStack";
import OnboardingStack from "./routes/OnboardingStack";
import { navigationRef } from "./routes/RootNavigation";
import TabsStack from "./routes/TabsStack";
import WelcomeStack from "./routes/WelcomeStack";
import PushNotificationService from "./services/PushNotificationService";
import UserService from "./services/UserService";
import { persistor, store } from "./stores/store";
import "./utils/onLoadFunctions";

let appLastState;

export default function App() {
  return (
    <PhSplashScreen>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <MainContainer />
        </PersistGate>
      </Provider>
    </PhSplashScreen>
  );
}
const pkg = require("./app.json");

function MainContainer(props) {
  const Stack = createStackNavigator();
  const pushNotificationService = new PushNotificationService();
  const userService = new UserService();
  // const subscriptionService = new SubscriptionService();
  const session = useSelector((state) => state.SessionReducer);
  const userInfo = useSelector((state) => state.UserInfoReducer);

  useEffect(() => {
    configureFBEvents();
    // configureInapp();
    // subscriptionService.configureIAP();
    checkSubscription();
    const subscription = AppState.addEventListener("change", (currentState) => {
      if (currentState !== "active") {
        appLastState = currentState;
      }
      if (appLastState === "background" && currentState === "active") {
        checkSubscription();
      }
    });

    return () => {
      // subscriptionService.disconnect();
      subscription.remove();
      // subscriptionService.clearIAPConfig();
    };
  }, []);

  const configureFBEvents = async () => {
    try {
      const { status } = await requestTrackingPermissionsAsync();

      if (status === "granted") {
        await Settings.setAdvertiserTrackingEnabled(true);
      }

      Settings.initializeSDK();
    } catch (error) {
      console.log(
        "ERRO NO CONFIGURE FB EVENTS",
        JSON.stringify(error, null, 4)
      );
    }
  };

  // const configureInapp = async () => {
  //   try {
  //     subscriptionService.connect();
  //     subscriptionService.setupPurchase(
  //       async (purchase) => {
  //         console.log({ ...purchase, transactionReceipt: "" });
  //         let params = {
  //           type: Platform.OS,
  //           orderId: purchase?.originalOrderId,
  //           purchaseToken: purchase?.purchaseToken,
  //         };
  //         let res = await userService.subscriptionVerify(params);
  //         console.log({ ...res.data, transactionReceipt: "" });
  //         if (res.status) {
  //           if (res.data.premium) {
  //             // TODO: Ver a melhor forma de mandar isso aqui para aparecer apenas quando tiver na tela do plano.
  //             DeviceEventEmitter.emit("PurchaseListener", {
  //               purchase,
  //               error: {
  //                 code: "unavailable",
  //                 message: "Este aparelho já possuí uma conta premium.",
  //               },
  //             });
  //           } else {
  //             DeviceEventEmitter.emit("PurchaseListener", { purchase });
  //           }
  //         }
  //       },
  //       (err) => {
  //         DeviceEventEmitter.emit("PurchaseListener", {
  //           purchase: {},
  //           error: err,
  //         });
  //       }
  //     );
  //   } catch (e) {
  //     console.log("ERRO NO CONFIGURE IN APP NO APP.JS", e);
  //     DeviceEventEmitter.emit("PurchaseListener", {
  //       purchase: {},
  //       error: { code: "inapp", message: "Erro nas configurações de compra." },
  //     });
  //   }
  // };

  const checkSubscription = async () => {
    try {
      if (session) {
        console.log("CHECKING SUBSCRIPTION");
        await userService.syncUserWithApi();
      }
    } catch (e) {
      console.log("ERRO NO CHECK SUBSCRIPTION", e);
    }
  };

  const linking = {
    prefixes: ["bluu://"],
    config: {
      initialRouteName:
        session && session?.email_verified_at
          ? "TabsStack"
          : session && !session?.email_verified_at
          ? "EmailConfirmationStack"
          : !session && !userInfo.hideOnBoarding
          ? "OnboardingStack"
          : "WelcomeStack",
    },
  };

  useEffect(() => {
    /**
     * CONFIGURAÇÕES DE PUSH NOTIFICATION
     */
    pushNotificationService.setupNotificationReceivers(
      (notification) => {
        /**
         * EXECUTA QUANDO RECEBE NOTIFICAÇÃO COM O APP EM FOREGROUND
         */
        try {
          pushNotificationService.handleNotificationReceived(notification);
        } catch (error) {
          console.log(
            "ERRO NO HANDLE NOTIFICATION RECEIVED NA NOTIFICATIONS SCREEN",
            error
          );
        }
      },
      (notification) => {
        /**
         * EXECUTA QUANDO USUARIO CLICA NA NOTIFICAÇÃO
         */
        try {
          pushNotificationService.handleNotificationTapped(notification);
        } catch (error) {
          console.log(
            "ERRO NO HANDLE NOTIFICATION CLICKED NA NOTIFICATIONS SCREEN",
            error
          );
        }
      }
    );
    return () => {
      Notifications.removeNotificationSubscription(
        pushNotificationService.notificationListener
      );
      Notifications.removeNotificationSubscription(
        pushNotificationService.responseListener
      );
    };
  }, []);

  // HELPERS
  function capitalizeFirstPrototype(str) {
    if (!str) {
      str = this;
    }
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  String.prototype.capitalizeFirst = capitalizeFirstPrototype;

  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer ref={navigationRef} linking={linking}>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            presentation: "transparentModal",
          }}
        >
          {session && session?.email_verified_at ? (
            <Stack.Screen name="TabsStack" component={TabsStack}></Stack.Screen>
          ) : session && !session?.email_verified_at ? (
            <Stack.Screen
              name="EmailConfirmationStack"
              component={EmailConfirmationStack}
            ></Stack.Screen>
          ) : (
            !session &&
            !userInfo.hideOnBoarding && (
              <Stack.Screen
                name="OnboardingStack"
                component={OnboardingStack}
              ></Stack.Screen>
            )
          )}
          <Stack.Screen
            name="WelcomeStack"
            component={WelcomeStack}
          ></Stack.Screen>
          <Stack.Screen
            name="LooseScreens"
            component={LooseScreensStack}
          ></Stack.Screen>
          <Stack.Group screenOptions={{ presentation: "modal" }}>
            <Stack.Screen
              name="ModalStack"
              component={ModalStack}
            ></Stack.Screen>
          </Stack.Group>
        </Stack.Navigator>
      </NavigationContainer>
      <PhBottomAlert />
      <PhToast />
    </View>
  );
}

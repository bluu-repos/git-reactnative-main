import React, { useLayoutEffect, useState } from "react";
import { Image, View } from "react-native";
import { measures } from "../../phTemplates/PhStyles";
import { PhButton } from "../../phTemplates/buttons";
import { PhSafeAreaContainer } from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import PushNotificationService from "../../services/PushNotificationService";
import SessionService from "../../services/SessionService";
import UserService from "../../services/UserService";

export default function NotificationPermissionScreen(props) {
  const { userRegisterValues } = props?.route?.params;

  const [jumpLoading, setJumpLoading] = useState(false);
  const [activeNotificationLoading, setActiveNotificationLoading] =
    useState(false);

  const pushNotificationService = new PushNotificationService();
  const userService = new UserService();
  const sessionService = new SessionService();

  useLayoutEffect(() => {
    props.navigation.setOptions({ headerShown: false });
  }, []);

  // const handleJump = async (values = userRegisterValues) => {
  //     props.navigation.navigate('RegisterSubscription', { userRegisterValues: values })
  //     return
  //     try {
  //         let res = await userService.create({ type: 'user', ...values })
  //         if (res.status) {
  //             sessionService.saveAuthToken(res.access_token)
  //             userService.syncUserWithApi(res.data?.id)
  //         }
  //     } catch (error) {
  //         console.log('ERRO NO HANDLE JUMP NA NOTIFICATIONS PERMISSION SCREEN', error)
  //     }
  // }

  //   const handleRegister = async (values = userRegisterValues) => {
  //     try {
  //       let res = await userService.create({ type: "user", ...values });
  //       console.log(JSON.stringify(res, null, 4));
  //       if (res.status) {
  //         sessionService.saveAuthToken(res.access_token);
  //         await userService.syncUserWithApi(res.data?.id);
  //         if (res.data.email_verified_at) {
  //           props.navigation.dispatch(
  //             CommonActions.reset({
  //               index: 1,
  //               routes: [{ name: "TabsStack" }],
  //             })
  //           );
  //         } else {
  //           props.navigation.navigate("EmailConfirmationStack");
  //         }
  //       }
  //     } catch (error) {
  //       console.log(
  //         "ERRO NO HANDLE REGISTER NA NOTIFICATION PERMISSIONS SCREEN",
  //         error
  //       );
  //     } finally {
  //       setActiveNotificationLoading(false);
  //       setJumpLoading(false);
  //     }
  //   };

  const handleContinue = async () => {
    try {
      await userService.syncUserWithApi(userRegisterValues?.id);
      props.navigation.navigate("EmailConfirmationStack");
    } catch (error) {
      console.log(
        "ERRO NO HANDLE CONTINUE NA NOTIFICATION PERMISSIONS SCREEN",
        error
      );
    } finally {
      setActiveNotificationLoading(false);
      setJumpLoading(false);
    }
  };

  const handleActivateNotifications = async () => {
    try {
      setActiveNotificationLoading(true);
      let notification_token =
        await pushNotificationService.registerForPushNotificationsAsync();
      await userService.update(userRegisterValues?.id, {
        notification_token,
      });
      handleContinue();
    } catch (error) {
      console.log(
        "ERRO NO HANDLE ACTIVATE NOTIFICATIONS NA NOTIFICATIONS PERMISSION SCREEN",
        error
      );
    }
  };

  const handleJump = async () => {
    try {
      setJumpLoading(true);
      handleContinue();
    } catch (error) {
      console.log(
        "ERRO NO HANDLE JUMP NA NOTIFICATIONS PERMISSION SCREEN",
        error
      );
    }
  };

  return (
    <PhSafeAreaContainer mode="default">
      <View
        style={{
          marginHorizontal: measures.xSpace,
          marginTop: measures.ySpace,
        }}
      >
        <Image
          source={require("../../assets/img/bell_icon.png")}
          style={{ marginBottom: measures.ySpace }}
        />
        <PhText pagesubtitle style={{ marginBottom: measures.ySpace }}>
          Quer ativar as notificações?
        </PhText>
        <PhText paragraph style={{ marginBottom: measures.ySpace + 10 }}>
          Seja notificado sempre que alguém enviar uma mensagem, quando uma nova
          missão for criada pra você ou quando uma missão estiver pra vencer.
        </PhText>
      </View>
      <PhButton
        loading={activeNotificationLoading}
        gradient
        noFlex
        onPress={handleActivateNotifications}
        containerStyle={{ marginBottom: measures.ySpace }}
      >
        Sim, ativar notificações
      </PhButton>
      <PhButton loading={jumpLoading} outline noFlex onPress={handleJump}>
        Pular
      </PhButton>
    </PhSafeAreaContainer>
  );
}

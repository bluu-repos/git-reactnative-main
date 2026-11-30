import React, { useEffect, useRef, useState } from "react";
import { DeviceEventEmitter, Image, ScrollView, View } from "react-native";
import RBSheet from "react-native-raw-bottom-sheet";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhButton, PhLink } from "../../phTemplates/buttons";
import { PhSafeAreaContainer } from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import SessionService from "../../services/SessionService";
import UserService from "../../services/UserService";
import { CommonActions } from "@react-navigation/native";
import PushNotificationService from "../../services/PushNotificationService";

const pkg = require("../../app.json");

export default function EmailConfirmationScreen(props) {
  const userService = new UserService();
  const sessionService = new SessionService();
  const pushNotificationService = new PushNotificationService();

  const [loading, setLoading] = useState(false);

  const refRBSheet = useRef();

  useEffect(() => {
    props.navigation.setOptions({
      headerLeft: null,
      headerRight: () => (
        <PhLink
          containerStyle={{ marginHorizontal: measures.xSpace }}
          textStyle={{ color: colors.danger }}
          onPress={() => refRBSheet.current.open()}
        >
          Sair
        </PhLink>
      ),
    });
  }, []);

  const confirmEmail = async () => {
    try {
      setLoading(true);
      await userService.syncUserWithApi();
      if (sessionService.getSession()?.email_verified_at) {
        // let pushNotificationStatus = await pushNotificationService.getPermission(false, false)
        // if (pushNotificationStatus === 'granted') {
        //     let notification_token = await pushNotificationService.registerForPushNotificationsAsync()
        //     await userService.update(sessionService.getSession()?.id, { notification_token })
        //     await userService.syncUserWithApi(sessionService.getSession()?.id)
        // }
        props.navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [{ name: "TabsStack" }],
          })
        );
      } else {
        DeviceEventEmitter.emit("alertMessage", {
          title: "Ocorreu um erro",
          message: "Você ainda não verificou seu email.",
        });
      }
    } catch (error) {
      console.log("ERRO NO CONFIRM EMAIL", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogOut = async () => {
    try {
      let res = await userService.logout();
      console.log({ res });
    } catch (error) {
      console.log("ERRO NO LOGOUT:", error);
    } finally {
      sessionService.clearSession();
      refRBSheet.current.close();
      setTimeout(() => {
        props.navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [{ name: "WelcomeStack" }],
          })
        );
      }, 250);
    }
  };

  return (
    <PhSafeAreaContainer>
      <View
        style={{
          marginHorizontal: measures.xSpace,
          marginBottom: measures.ySpace,
        }}
      >
        <Image
          source={require("../../assets/img/email_confirmation_icon.png")}
          style={{ marginBottom: measures.ySpace }}
        />
        <PhText pagesubtitle style={{ marginBottom: measures.ySpace }}>
          Verifique o seu email para prosseguir
        </PhText>
        <PhText paragraph>
          Por favor, verifique sua caixa de entrada do seu email cadastrado para
          validarmos a sua conta
        </PhText>
      </View>
      <PhButton loading={loading} onPress={confirmEmail}>
        Já verifiquei
      </PhButton>
      <RBSheet
        closeOnPressMask={false}
        animationType={"fade"}
        ref={refRBSheet}
        height={measures.screenHeight * 0.275}
        customStyles={{
          container: {
            borderTopRightRadius: 18,
            borderTopLeftRadius: 18,
            backgroundColor: colors.WHITE,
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
              Você fará logoff do aplicativo
            </PhText>
            <PhText
              paragraph
              style={{
                textAlign: "center",
                paddingHorizontal: 12,
                color: colors.DARK,
              }}
            >{`Deseja sair do ${pkg.expo?.name}?`}</PhText>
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
                onPress={() => refRBSheet.current.close()}
                style={{ flex: 1, marginTop: measures.ySpace }}
              >
                Não
              </PhButton>
              <PhButton
                link
                onPress={handleLogOut}
                style={{ flex: 1, marginTop: measures.ySpace }}
              >
                Sim
              </PhButton>
            </View>
          </View>
        </ScrollView>
      </RBSheet>
    </PhSafeAreaContainer>
  );
}

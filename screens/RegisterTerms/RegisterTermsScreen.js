import React, { useEffect, useState } from "react";
import { Image, Pressable } from "react-native";
import { AppEventsLogger } from "react-native-fbsdk-next";
import RenderHtml from "react-native-render-html";
import { measures } from "../../phTemplates/PhStyles";
import { PhButton } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import PushNotificationService from "../../services/PushNotificationService";
import SessionService from "../../services/SessionService";
import { SettingsService } from "../../services/SettingsService";
import UserService from "../../services/UserService";
import { CommonActions } from "@react-navigation/native";

export default function RegisterTermsScreen(props) {
  const screenTitle = "Termos de uso";

  const { userRegisterValues } = props?.route?.params;

  const [loading, setLoading] = useState(false);
  const [terms, setTerms] = useState();
  const [isSubmitting, setSubmitting] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const settingsService = new SettingsService();
  const userService = new UserService();
  const sessionService = new SessionService();
  const pushNotificationService = new PushNotificationService();

  useEffect(() => {
    setLoading(true);
    getTerms();
  }, []);

  const registerFBEvent = () => {
    // Log standard event. e.g. completed registration
    AppEventsLogger.logEvent("Cadastro Concluído", {
      ["email"]: userRegisterValues?.email,
    });
    AppEventsLogger.logEvent(AppEventsLogger.AppEvents.CompletedRegistration, {
      [AppEventsLogger.AppEventParams.RegistrationMethod]: "email",
    });
  };

  const handleContinue = async (values) => {
    try {
      setSubmitting(true);
      let res = await userService.create({
        type: "user",
        ...userRegisterValues,
      });
      console.log(JSON.stringify(res, null, 4));
      if (res.status) {
        registerFBEvent();
        sessionService.saveAuthToken(res.access_token);

        let pushNotificationStatus =
          await pushNotificationService.getPermission(false, false);
        console.log({ pushNotificationStatus });
        if (pushNotificationStatus != "granted") {
          props.navigation.navigate("NotificationPermission", {
            userRegisterValues: {
              ...userRegisterValues,
              ...values,
              id: res?.data?.id,
            },
          });
        } else {
          let notification_token =
            await pushNotificationService.registerForPushNotificationsAsync();
          await userService.update(res?.data?.id, {
            notification_token,
          });
          await userService.syncUserWithApi(res.data?.id);

          if (sessionService.getSession().email_verified_at) {
            props.navigation.dispatch(
              CommonActions.reset({
                index: 1,
                routes: [{ name: "TabsStack" }],
              })
            );
          } else {
            props.navigation.navigate("EmailConfirmation");
          }
        }
      }
    } catch (error) {
      console.log(
        "ERRO NO HANDLE CONTINUE DA REGISTER TERMS SCREEN",
        JSON.stringify(error, null, 4)
      );
    } finally {
      setSubmitting(false);
    }
  };

  // const handleContinue = async (values) => {
  //   try {
  //     setSubmitting(true);
  //     let pushNotificationStatus = await pushNotificationService.getPermission(
  //       false,
  //       false
  //     );
  //     console.log({ pushNotificationStatus });
  //     if (pushNotificationStatus != "granted") {
  //       props.navigation.navigate("NotificationPermission", {
  //         userRegisterValues: { ...userRegisterValues, ...values },
  //       });
  //     } else {
  //       handleRegister();
  //     }
  //     console.log({ userRegisterValues: { ...userRegisterValues, ...values } });
  //   } catch (error) {
  //     console.log("ERRO NO HANDLE DA RegisterConfirmPasswordScreen:", error);
  //     setSubmitting(false);
  //   }
  // };

  // const handleRegister = async () => {
  //   try {
  //     let res = await userService.create({
  //       type: "user",
  //       ...userRegisterValues,
  //     });
  //     console.log(JSON.stringify(res, null, 4));
  //     if (res.status) {
  //       sessionService.saveAuthToken(res.access_token);
  //       // await userService.syncUserWithApi(res.data?.id);
  //       if (res.data.email_verified_at) {
  //         props.navigation.dispatch(
  //           CommonActions.reset({
  //             index: 1,
  //             routes: [{ name: "TabsStack" }],
  //           })
  //         );
  //       } else {
  //         props.navigation.navigate("EmailConfirmationStack");
  //       }
  //     }
  //   } catch (error) {
  //     console.log(
  //       "ERRO NO HANDLE JUMP NA REGISTER CONFIRM PASSWORD SCREEN",
  //       error
  //     );
  //   } finally {
  //     setSubmitting(false);
  //   }
  // };

  const getTerms = async () => {
    try {
      let res = await settingsService.show("initial-terms-of-use");
      if (res.status) {
        setTerms(res.data.value);
      }
    } catch (error) {
      console.log({ error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PhScrollView
      {...props}
      screenTitle={screenTitle}
      loading={loading}
      style={{ paddingHorizontal: measures.xSpace }}
      outsideComponent={
        <>
          <PhDivider />
          <PhButton
            gradient
            onPress={handleContinue}
            disabled={!accepted}
            // onPressDisabled={() => formProps.setFieldTouched('confirm_password')}
            loading={isSubmitting}
            containerStyle={{
              marginBottom: measures.bottomSpace,
              marginTop: measures.ySpace,
            }}
          >
            Continuar
          </PhButton>
        </>
      }
    >
      <PhText pagetitle style={{ marginVertical: measures.ySpace }}>
        {screenTitle}
      </PhText>

      <RenderHtml
        contentWidth={measures.screenWidth}
        source={{
          html: terms,
        }}
      />

      <Pressable
        onPress={() => setAccepted(!accepted)}
        style={{ paddingBottom: measures.bottomSpace, marginTop: "auto" }}
      >
        <PhRow noFlex justifyStart style={{ marginTop: 20 }}>
          {accepted ? (
            <Image source={require("../../assets/img/checked_icon.png")} />
          ) : (
            <Image source={require("../../assets/img/unchecked_icon.png")} />
          )}
          <PhText paragraph style={{ marginLeft: 10 }}>
            Concordo e aceito o termos de uso.
          </PhText>
        </PhRow>
      </Pressable>
    </PhScrollView>
  );
}

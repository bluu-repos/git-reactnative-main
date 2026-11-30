import { CommonActions } from "@react-navigation/native";
import { Formik } from "formik";
import React, { useLayoutEffect, useState } from "react";
import { DeviceEventEmitter, Keyboard } from "react-native";
import * as Yup from "yup";
import { PhButton } from "../../phTemplates/buttons";
import { PhSafeAreaContainer } from "../../phTemplates/containers";
import { PhTextInput } from "../../phTemplates/inputs";
import { measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import PushNotificationService from "../../services/PushNotificationService";
import SessionService from "../../services/SessionService";
import UserService from "../../services/UserService";
import UserInfoService from "../../services/UserInfoService";
import { useSelector } from "react-redux";

export default function LoginScreen(props) {
  const screenTitle = "Entrar";
  const [isSubmitting, setSubmitting] = useState(false);
  const userService = new UserService();
  const sessionService = new SessionService();
  const userInfoService = new UserInfoService();
  const pushNotificationService = new PushNotificationService();
  const userInfo = useSelector((state) => state.UserInfoReducer);

  const validationSchema = Yup.object().shape({
    email: Yup.string()
      .required("Informe um email")
      .email("Informe um email válido"),
    password: Yup.string().required("Informe uma senha"),
  });

  const refs = {
    emailRef: React.createRef(),
    passwordRef: React.createRef(),
  };

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerRight: () => (
        <PhButton
          link
          containerStyle={{ minWidth: 156 }}
          onPress={() => props.navigation.navigate("PasswordRecovery")}
        >
          Esqueci minha senha
        </PhButton>
      ),
    });
  }, []);

  async function handleLogin(values) {
    try {
      Keyboard.dismiss();
      setSubmitting(true);
      const res = await userService.login({ ...values });
      sessionService.saveAuthToken(res.access_token);

      const notification_token =
        await pushNotificationService.registerForPushNotificationsAsync();

      await userService.update(res.data?.id, {
        notification_token,
      });

      await userService.syncUserWithApi(res.data?.id);

      // const session = sessionService.getSession();
      // if (!session.isPremiumAccount) {
      //   DeviceEventEmitter.emit("alertMessage", {
      //     title: "Erro",
      //     message: "Você não possui acesso ao Bluu App",
      //   });
      //   sessionService.clearSession();
      //   return;
      // }

      if (res.data.email_verified_at) {
        props.navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [{ name: "TabsStack" }],
          })
        );

        if (userInfo?.firstTime && userInfo?.firstTime.includes(res.data.id)) {
        } else {
          const firstTime = userInfo?.firstTime
            ? [...userInfo?.firstTime, res.data.id]
            : [res.data.id];
          userInfoService.updateInfo({ firstTime });
          props.navigation.navigate("MissionsTab");
        }
      } else {
        props.navigation.navigate("EmailConfirmationStack");
      }
    } catch (error) {
      console.log("ERRO NO HANDLE LOGIN:", error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Formik
      validationSchema={validationSchema}
      validateOnMount={true}
      initialValues={
        __DEV__
          ? {
              // email: "vinicius.ab@hotmail.com", // Subs By Admin
              // email: "vinnie194@phurshell.com", // IAP iOS
              // email: "vinnie181@phurshell.com",
              // password: "12345678",
              email: "vinniebatista@phurshell.com", // No subs
              // email: "vinniebo@phurshell.com", // Stripe
              // email: "vinniestripe@phurshell.com", // Stripe
              // email: "vinnieessencial@phurshell.com", // Essencial
              password: "123123123",
            }
          : {}
      }
    >
      {(formProps) => (
        <PhSafeAreaContainer>
          <PhText
            pagetitle
            style={{
              paddingHorizontal: measures.xSpace,
              paddingTop: measures.ySpace,
            }}
          >
            {screenTitle}
          </PhText>
          <PhTextInput
            onRef={(r) => {
              refs.emailRef = r;
            }}
            value={formProps.values.email}
            labelTitle="Email"
            placeholder="name@email.com"
            keyboardType={"email-address"}
            autoCapitalize={"none"}
            returnKeyType="next"
            onSubmitEditing={() => refs.passwordRef.focus()}
            blurOnSubmit={false}
            onChangeText={(text) => formProps.setFieldValue("email", text)}
            onBlur={formProps.handleBlur("email")}
            fieldHasError={{
              show: formProps.touched.email && formProps.errors.email,
              message: formProps.errors.email,
            }}
          />
          <PhTextInput
            onRef={(r) => {
              refs.passwordRef = r;
            }}
            value={formProps.values.password}
            labelTitle="Senha"
            placeholder="Digite sua senha"
            autoCapitalize={"none"}
            secureTextEntry={true}
            onChangeText={(text) => formProps.setFieldValue("password", text)}
            onBlur={formProps.handleBlur("password")}
            fieldHasError={{
              show: formProps.touched.password && formProps.errors.password,
              message: formProps.errors.password,
            }}
          />
          <PhButton
            gradient
            onPressDisabled={() =>
              formProps.setTouched({ email: true, password: true })
            }
            onPress={() => handleLogin(formProps.values)}
            containerStyle={{ marginTop: measures.ySpace + 10 }}
            disabled={!formProps.isValid}
            loading={isSubmitting}
          >
            Entrar
          </PhButton>
        </PhSafeAreaContainer>
      )}
    </Formik>
  );
}

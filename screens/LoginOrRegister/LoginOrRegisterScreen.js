import { Formik } from "formik";
import React, { useState } from "react";
import { Image, Keyboard, Pressable, View } from "react-native";
import * as Yup from "yup";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhButton } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import { PhScrollView } from "../../phTemplates/containers";
import { PhTextInput } from "../../phTemplates/inputs";
import { PhText } from "../../phTemplates/typography";
import PushNotificationService from "../../services/PushNotificationService";
import SessionService from "../../services/SessionService";
import UserService from "../../services/UserService";
import { CommonActions } from "@react-navigation/native";

export default function LoginOrRegisterScreen(props) {
  const screenTitle = "Entrar";
  const [isSubmitting, setSubmitting] = useState(false);
  const userService = new UserService();
  const sessionService = new SessionService();
  const pushNotificationService = new PushNotificationService();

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

  async function handleLogin(values) {
    try {
      Keyboard.dismiss();
      setSubmitting(true);
      let res = await userService.login({ ...values });
      sessionService.saveAuthToken(res.access_token);
      let notification_token =
        await pushNotificationService.registerForPushNotificationsAsync();
      let update = await userService.update(res.data?.id, {
        notification_token,
      });
      await userService.syncUserWithApi(res.data.id);
      if (res.data.email_verified_at) {
        props.navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [{ name: "TabsStack" }],
          })
        );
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
              // email: "vinicius.ab@hotmail.com",
              // email: 'vinicius@phurshell.com',
              // email: "vinnie911@phurshell.com",
              email: "vinnie181@phurshell.com",
              password: "12345678",
            }
          : {}
      }
    >
      {(formProps) => (
        <PhScrollView
          {...props}
          screenTitle={"Entrar ou criar uma conta"}
          hasAnimation={false}
          scrollViewProps={{ bounces: false }}
          setHeaderOptions={{
            headerLeft: () => (
              <Pressable
                style={{ paddingHorizontal: measures.xSpace }}
                onPress={() => props.navigation.goBack()}
              >
                <Image source={require("../../assets/img/times_icon.png")} />
              </Pressable>
            ),
          }}
        >
          {/* <View style={{ borderWidth: 1, borderColor: colors.dark5, marginBottom: measures.ySpace }}></View> */}
          <PhDivider style={{ marginBottom: measures.ySpace }} />

          <PhText header style={{ paddingHorizontal: measures.xSpace }}>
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

          <PhButton
            link
            containerStyle={{ marginBottom: measures.ySpace }}
            onPress={() =>
              props.navigation.navigate("LooseScreens", {
                screen: "PasswordRecovery",
              })
            }
          >
            Esqueceu sua senha?
          </PhButton>

          <View
            style={{
              borderWidth: 1,
              borderColor: colors.dark5,
              marginBottom: measures.ySpace,
            }}
          ></View>

          <PhText header style={{ textAlign: "center", marginBottom: 10 }}>
            Ainda não tem conta?
          </PhText>

          <PhButton
            onPress={() =>
              props.navigation.navigate("LooseScreens", {
                screen: "RegisterName",
              })
            }
            bgColor={colors.primary25}
            textStyle={{ color: colors.primary }}
          >
            Criar uma conta
          </PhButton>
        </PhScrollView>
      )}
    </Formik>
  );
}

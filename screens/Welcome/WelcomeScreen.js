import { CommonActions } from "@react-navigation/native";
import React, { useLayoutEffect } from "react";
import { Image, Linking, View } from "react-native";
import { PhButton } from "../../phTemplates/buttons";
import { PhCenter, PhSafeAreaContainer } from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import environment from "../../environment";

export default function WelcomeScreen(props) {
  // useLayoutEffect(() => {
  //     props.navigation.setOptions({
  //         headerLeft: null,
  //         headerRight: () => <PhButton
  //             link
  //             onPress={handleEnterAsGuest}
  //             containerStyle={{ minWidth: 172 }}>
  //             Entrar como convidado
  //         </PhButton>
  //     })
  // }, [])

  const handleEnterAsGuest = () => {
    props.navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: "TabsStack" }],
      })
    );
    // props.navigation.navigate('TabsStack')
  };

  const handleLogin = () => {
    props.navigation.navigate("LooseScreens", { screen: "Login" });
  };

  const handleRegister = () => {
    props.navigation.navigate("LooseScreens", { screen: "RegisterName" });
    // const link = `${environment.WEB_APP_URL}cadastrar`;
    // Linking.openURL(link);
  };

  useLayoutEffect(() => {
    props.navigation.setOptions({ headerShown: false });
  }, [props.navigation]);

  return (
    <PhSafeAreaContainer>
      <PhCenter>
        <Image
          source={require("../../assets/img/logo.png")}
          style={{ marginBottom: measures.xSpace }}
        />

        <PhText
          paragraph
          style={{ textAlign: "center", marginBottom: measures.ySpace * 2 }}
        >
          {`Primeira plataforma de tratamento\npreventivo para seu pet`}
        </PhText>

        {/* <PhText header style={{ marginBottom: 12 }}>
          Como deseja acessar?
        </PhText> */}

        <PhButton
          onPress={handleLogin}
          bgColor={colors.primary25}
          containerStyle={{
            width: measures.screenWidth - 40,
            marginBottom: measures.ySpace,
          }}
          textStyle={{ color: colors.primary }}
        >
          Já tenho uma conta
        </PhButton>

        <PhButton
          gradient
          onPress={handleRegister}
          containerStyle={{
            width: measures.screenWidth - 40,
            // marginBottom: measures.ySpace,
          }}
        >
          Criar uma conta
        </PhButton>
        {/*

        <View
          style={{
            borderWidth: 0.5,
            width: measures.screenWidth,
            borderColor: colors.BORDER_COLOR,
            marginBottom: measures.ySpace,
          }}
        ></View>

        <PhText header style={{ marginBottom: 12 }}>
          Quer conhecer mais?
        </PhText>

        <PhButton link onPress={handleEnterAsGuest}>
          Entrar como convidado
        </PhButton> */}
      </PhCenter>
    </PhSafeAreaContainer>
  );
}

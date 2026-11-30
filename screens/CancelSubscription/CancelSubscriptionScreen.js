import React, { useLayoutEffect } from "react";
import { Image, Platform, Pressable, ScrollView, View } from "react-native";
import { PhButton } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import { PhSafeAreaContainer } from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";

export default function CancelSubscriptionScreen(props) {
  const description = Platform.select({
    ios: "Sua assinatura é gerenciada pela App Store da Apple",
    android: "Sua assinatura é gerenciada pela Play Store da Google",
  });

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerLeft: () => (
        <Pressable
          style={{ paddingHorizontal: measures.xSpace }}
          onPress={() => props.navigation.goBack()}
        >
          <Image source={require("../../assets/img/times_icon.png")} />
        </Pressable>
      ),
      headerTitle: "Cancelar assinatura",
    });
  }, []);

  return (
    <PhSafeAreaContainer>
      <PhDivider />
      <ScrollView>
        <View style={{ marginHorizontal: measures.xSpace }}>
          <View
            style={{
              backgroundColor: `${colors.warning}26`,
              justifyContent: "flex-end",
              alignItems: "center",
              height: 213,
              borderRadius: 20,
              marginVertical: measures.ySpace,
            }}
          >
            <Image
              source={require("../../assets/img/subscription_image.png")}
            />
          </View>
          <PhText header style={{ marginBottom: 10 }}>
            {description}
          </PhText>
          <PhText paragraph style={{ marginBottom: measures.ySpace }}>
            Para cancelar sua assinatura, será necessário acessar as tela de
            assinaturas dentro das configurações do sistema.
          </PhText>
          <PhButton
            gradient
            noFlex
            containerStyle={{ marginHorizontal: 0 }}
            onPress={() => props.navigation.goBack()}
          >
            Fechar
          </PhButton>
        </View>
      </ScrollView>
    </PhSafeAreaContainer>
  );
}

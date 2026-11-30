import * as Linking from "expo-linking";
import React from "react";
import { View } from "react-native";
import { useSelector } from "react-redux";
import PhScrollView from "../../phTemplates/Containers/PhScrollView";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhLink } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import { PhRow } from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import UserService from "../../services/UserService";

export default function SubscriptionDetailScreen(props) {
  const screenTitle = "Assinatura Premium";
  const session = useSelector((state) => state.SessionReducer);
  const items = new UserService().prepareMySubsInfo();

  const handleCancelSubscription = () => {
    props.navigation.navigate("ModalStack", { screen: "CancelSubscription" });
  };

  const handleManageSubs = () => {
    Linking.openURL(
      `${environment.WEB_APP_URL}meu-plano?user_id=${session?.id}&appRedirect=true`
    );
  };

  return (
    <PhScrollView {...props} screenTitle={screenTitle}>
      <View style={{ paddingHorizontal: measures.xSpace }}>
        <PhText pagesubtitle style={{ marginBottom: 10 }}>
          {screenTitle}
        </PhText>
        <PhText paragraph style={{ marginBottom: measures.xSpace }}>
          Aqui você irá encontrar todas as informações referentes a sua
          assinatura do membro plus.
        </PhText>
        <PhDivider />
        {items.map((elem, index) => (
          <PhRow
            key={index}
            style={{
              paddingVertical: measures.ySpace,
              borderBottomWidth: 2,
              borderColor: colors.BORDER_COLOR,
            }}
          >
            <PhText paragraph>{elem.key}</PhText>
            {elem.action ? (
              <PhLink onPress={elem.action}>{elem.value}</PhLink>
            ) : (
              <PhText subtitle>{elem.value}</PhText>
            )}
          </PhRow>
        ))}
        <View style={{ marginTop: measures.ySpace }}>
          {session?.hasSubsByAdmin ? (
            <PhText paragraph>
              Sua assinatura foi realizada pelo administrador
            </PhText>
          ) : session?.hasIAPSubs ? (
            <PhLink
              textStyle={{ color: colors.danger }}
              onPress={handleCancelSubscription}
            >
              Cancelar assinatura
            </PhLink>
          ) : session?.hasStripeSubs ? (
            <PhLink onPress={handleManageSubs}>Gerenciar assinatura</PhLink>
          ) : null}
        </View>
      </View>
    </PhScrollView>
  );
}

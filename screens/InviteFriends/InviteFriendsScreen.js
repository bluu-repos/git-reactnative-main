import { FontAwesome5 } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import React from "react";
import { Alert, Image, Pressable, Share, View } from "react-native";
import { useSelector } from "react-redux";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhDivider, PhIcon } from "../../phTemplates/components";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import { HelperService } from "../../services/HelperService";

export default function InviteFriendsScreen(props) {
  const session = useSelector((state) => state.SessionReducer);
  const helper = new HelperService();
  const message = `Olá! Estou amando os benefícios exclusivos do plano da Bluu e quero que você também aproveite. Utilize meu código ${session?.invitation_code} e descubra as vantagens de se juntar à comunidade Bluu.`;
  // const message = ``;

  const handleInviteFriends = async () => {
    try {
      const result = await Share.share({
        message,
      });
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      Alert.alert(error.message);
    }
  };

  const copyToClipboard = async () => {
    let res = await Clipboard.setStringAsync(session?.invitation_code);
    if (res) {
      helper.showToast({
        text1: "Sucesso",
        text2: "Código copiado com sucesso",
      });
    }
  };

  const handleValidateCode = () => {
    props.navigation.navigate("LooseScreens", { screen: "ValidateCode" });
  };

  const styles = {
    cardContainer: {
      borderWidth: 1,
      borderRadius: measures.xSpace,
      borderColor: colors.BORDER_COLOR,
      padding: measures.xSpace,
      marginBottom: measures.ySpace,
    },
  };

  return (
    <PhScrollView {...props}>
      <View
        style={{
          marginHorizontal: measures.xSpace,
          marginTop: measures.ySpace,
        }}
      >
        <Image
          source={require("../../assets/img/share_icon.png")}
          style={{ marginBottom: measures.ySpace }}
        />
        <PhText pagesubtitle style={{ marginBottom: measures.ySpace }}>
          {`Convide seus\namigos para a bluu`}
        </PhText>
        <PhText paragraph style={{ marginBottom: measures.ySpace }}>
          {`Convide seus amigos e ganhe recompensas. Toda vez que você convidar alguém e essa pessoa se tornar um assinante, você ganha R$10 mensalmente enquanto ela for um assinante.`}
        </PhText>
        <View style={styles.cardContainer}>
          <PhText paragraph style={{ marginBottom: 5 }}>
            Meu código
          </PhText>
          <PhRow noFlex>
            <PhText header>{session?.invitation_code}</PhText>
            <Pressable onPress={copyToClipboard}>
              <PhRow noFlex row>
                <PhText
                  action
                  style={{ marginRight: 10 }}
                >{`Copiar código`}</PhText>
                <PhIcon name={"copy"} />
              </PhRow>
            </Pressable>
          </PhRow>
        </View>
        <PhRow row>
          <Pressable
            onPress={handleInviteFriends}
            style={{ ...styles.cardContainer, alignItems: "center" }}
          >
            <PhIcon name={"user-plus"} />
            <PhText action style={{ marginTop: 10 }}>
              Convidar amigos
            </PhText>
          </Pressable>
          <Pressable
            onPress={handleValidateCode}
            disabled={session?.invited}
            style={{ ...styles.cardContainer, alignItems: "center" }}
          >
            <PhIcon
              name={"envelope-open-text"}
              color={session?.invited ? colors.dark25 : colors.primary}
            />
            <PhText
              action
              style={{
                color: session?.invited ? colors.dark25 : colors.primary,
                marginTop: 10,
              }}
            >
              Validar convite
            </PhText>
          </Pressable>
        </PhRow>
      </View>

      {session?.referrals && session?.referrals.length ? (
        <View style={{ marginBottom: 30 }}>
          <PhDivider />
          <View
            style={{
              marginHorizontal: measures.xSpace,
              marginTop: measures.ySpace,
            }}
          >
            <PhText header>Convites aceitos</PhText>
            {session?.referrals.map((elem, index) => (
              <View key={index}>
                <PhRow noFlex style={{ paddingVertical: measures.ySpace }}>
                  <PhText paragraph>{elem?.user_info?.name}</PhText>
                  {elem?.user_info?.plan_id &&
                  elem?.user_info?.plan_status == "paid" ? (
                    <PhText action>Assinante</PhText>
                  ) : (
                    <PhText muted>Gratuíto</PhText>
                  )}
                </PhRow>
                <PhDivider />
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </PhScrollView>
  );
}

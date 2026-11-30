import { FontAwesome5 } from "@expo/vector-icons";
import React from "react";
import { Image, Pressable, View } from "react-native";
import { useSelector } from "react-redux";
import { PhLink } from "../phTemplates/buttons";
import { PhRow } from "../phTemplates/containers";
import { colors, measures } from "../phTemplates/PhStyles";
import { PhText } from "../phTemplates/typography";
import * as RootNavigation from "../routes/RootNavigation";

export default function PendingTaskItem({ item, onPress, index }) {
  const session = useSelector((state) => state.SessionReducer);
  const premium = item.type == "premium";
  const isPremiumAccount = session?.isPremiumAccount;
  const concluded = item?.status == "concluded";
  const file = item?.file;

  const handleFileClicked = () => {
    RootNavigation.navigate("LooseScreens", {
      screen: "FileViewer",
      params: {
        uri: environment.baseImgUrl + item?.file,
        title: "Pedido médico",
      },
    });
  };

  const styles = {
    container: {
      padding: measures.ySpace,
      marginHorizontal: measures.xSpace,
      marginBottom: measures.ySpace,
      marginTop: index == 0 ? measures.ySpace : 0,
      borderRadius: 16,
      borderWidth: 2,
      borderColor: colors.BORDER_COLOR,
    },
    text: {
      marginRight: 5,
      color:
        concluded || (premium && !isPremiumAccount)
          ? colors.dark50
          : colors.DARK,
    },
  };

  return (
    <Pressable onPress={() => (concluded ? null : onPress())}>
      <PhRow style={styles.container}>
        <PhRow justifyStart>
          <View>
            <PhText paragraph style={styles.text}>{`${index + 1}º - ${
              item.title
            }`}</PhText>
            {file ? (
              <PhLink onPress={handleFileClicked}>Visualizar anexo</PhLink>
            ) : null}
          </View>
        </PhRow>
        <View
          style={{
            justifyContent: "flex-end",
            width: 35,
            alignItems: "flex-end",
          }}
        >
          {concluded ? (
            <Image source={require("../assets/img/check_success_icon.png")} />
          ) : premium && !isPremiumAccount ? (
            <Image source={require("../assets/img/crown_icon.png")} />
          ) : (
            <FontAwesome5
              name="chevron-right"
              size={15}
              color={colors.dark25}
            />
          )}
        </View>
      </PhRow>
    </Pressable>
  );
}

import React, { useEffect, useState } from "react";
import { Image, View } from "react-native";
import { useSelector } from "react-redux";
import environment from "../../environment";
import { PhButton } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import PhGradientText from "../../phTemplates/Components/PhGradientText";
import { PhRow } from "../../phTemplates/containers";
import PhScrollView from "../../phTemplates/Containers/PhScrollView";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { ArticlesService } from "../../services/ArticlesService";
import { HelperService } from "../../services/HelperService";
import UserService from "../../services/UserService";

export default function ArticleDetailScreen(props) {
  const session = useSelector((state) => state.SessionReducer);
  const isPremiumAccount = session?.isPremiumAccount;

  const articlesService = new ArticlesService();
  const helper = new HelperService();
  const userService = new UserService();

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { itemId } = props.route.params;

  const [item, setItem] = useState();

  useEffect(() => {
    setLoading(true);
    getItem();
  }, []);

  const refresh = () => {
    setRefreshing(true);
    getItem();
  };

  const getItem = async () => {
    try {
      let res = await articlesService.show(itemId);
      if (res.status) {
        setItem(res.data);
      }
    } catch (error) {
      console.log("ERRO NO GET ITEM NA ArticleDetailScreen:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSendMessage = () => {
    if (!userService.userNeedsSubscription()) {
      props.navigation.navigate("LooseScreens", {
        screen: "CreateChatSubject",
        params: { specialistId: item?.author?.id },
      });
    }
  };

  const Content = () => {
    const styles = {
      imageStyle: {
        width: measures.screenWidth - 40,
        height: (measures.screenWidth / 16) * 10,
        borderRadius: 6,
        marginBottom: measures.ySpace,
      },
    };
    return (
      <>
        <View style={{ paddingHorizontal: measures.xSpace }}>
          {item?.image ? (
            <Image
              source={{ uri: environment.baseImgUrl + item?.image }}
              style={styles.imageStyle}
            />
          ) : (
            <Image
              source={require("../../assets/img/content_placeholder.png")}
              style={styles.imageStyle}
            />
          )}

          <PhGradientText confs={helper.getPillarGradient(item?.pillar)}>
            <PhText subtitle style={{ marginBottom: 10 }}>
              {helper.getPillarLabel(item?.pillar)}
            </PhText>
          </PhGradientText>

          <PhText header style={{ marginBottom: measures.ySpace }}>
            {item?.title}
          </PhText>

          <PhText
            label
            style={{ marginBottom: measures.ySpace, color: colors.dark50 }}
          >{`Publicado ${helper.getContentDate(
            item?.publication_date ? item?.publication_date : item?.created_at
          )}`}</PhText>

          <PhText paragraph style={{ marginBottom: measures.ySpace }}>
            {item?.content}
          </PhText>

          <PhDivider style={{ marginBottom: measures.ySpace }} />

          <PhRow style={{ marginBottom: 10 }}>
            <PhText header>{`Escrito por ${item?.author?.name}`}</PhText>
            {item?.author?.specialist_info?.image ? (
              <Image
                source={{
                  uri:
                    environment.baseImgUrl +
                    item?.author?.specialist_info?.image,
                }}
                style={{ width: 32, height: 32, borderRadius: 16 }}
              />
            ) : null}
          </PhRow>
          <PhText paragraph style={{ marginBottom: measures.ySpace }}>
            {item?.author?.specialist_info?.bio}
          </PhText>
        </View>
        <PhButton
          onPress={handleSendMessage}
          onPressDisabled={handleSendMessage}
          outline
          disabled={!isPremiumAccount}
          style={{ marginBottom: measures.bottomSpace }}
          rightIcon={
            !isPremiumAccount ? (
              <Image
                source={require("../../assets/img/crown_icon.png")}
                style={{ marginLeft: 5 }}
              />
            ) : null
          }
        >
          Enviar uma mensagem
        </PhButton>
      </>
    );
  };

  return (
    <PhScrollView
      {...props}
      hasAnimation={false}
      loading={loading}
      refreshing={refreshing}
      onRefresh={() => refresh()}
    >
      <Content />
    </PhScrollView>
  );
}

import { FontAwesome5 } from "@expo/vector-icons";
import React, { useRef } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import RBSheet from "react-native-raw-bottom-sheet";
import { useSelector } from "react-redux";
import UserAsGuest from "../../components/UserAsGuest";
import env from "../../environment";
import { PhLink, PhButton } from "../../phTemplates/buttons";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import SessionService from "../../services/SessionService";
import UserService from "../../services/UserService";

const pkg = require("../../app.json");

export default function MoreScreen(props) {
  const screenTitle = "Mais";
  const session = useSelector((state) => state.SessionReducer);
  const refRBSheet = useRef();
  const sessionService = new SessionService();
  const userService = new UserService();

  const items = [
    {
      id: 1,
      title: "Minha conta",
      onPress: () =>
        props.navigation.navigate("LooseScreens", { screen: "MyAccount" }),
    },
    {
      id: 1,
      title: "Assinatura",
      onPress: () => {
        if (session?.hasSubs || session?.hasSubsByAdmin) {
          props.navigation.navigate("SubscriptionDetail");
        } else {
          props.navigation.navigate("ModalStack", {
            screen: "PlanSubscription",
          });
        }
      },
    },
    {
      id: 1,
      title: "Alterar senha",
      onPress: () =>
        props.navigation.navigate("LooseScreens", { screen: "PasswordUpdate" }),
    },
    {
      id: 1,
      title: "Precisa de ajuda?",
      onPress: () => props.navigation.navigate("Support"),
    },
    {
      id: 1,
      title: "Sobre o Bluu",
      onPress: () => props.navigation.navigate("About"),
    },
  ];

  const Header = () => (
    <PhRow noFlex style={{ marginBottom: measures.ySpace }}>
      <PhText pagetitle style={{ marginHorizontal: 20 }}>
        {screenTitle}
      </PhText>
      {session ? (
        <PhLink
          containerStyle={{ marginRight: measures.xSpace }}
          onPress={() => refRBSheet.current.open()}
        >
          Sair
        </PhLink>
      ) : null}
    </PhRow>
  );

  const ItemContainer = ({ item, index }) => (
    <Pressable
      onPress={item.onPress}
      style={{
        marginHorizontal: measures.xSpace,
        paddingVertical: measures.ySpace,
        borderBottomWidth: 1,
        borderColor: colors.BORDER_COLOR,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <PhText subtitle>{item.title}</PhText>
      <FontAwesome5 name="chevron-right" color={colors.dark25} size={15} />
    </Pressable>
  );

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
        props.navigation.navigate("WelcomeStack");
      }, 250);
    }
  };

  const handleInvite = () => {
    if (session?.key_pix) {
      props.navigation.navigate("InviteFriends");
    } else {
      props.navigation.navigate("LooseScreens", {
        screen: "InvitationTos",
      });
    }
  };

  return (
    <>
      <PhScrollView
        {...props}
        screenTitle={screenTitle}
        scrollViewProps={{ scrollEnabled: session ? true : false }}
        setHeaderOptions={{ headerLeft: null }}
      >
        {/* HEADER */}
        <Header />

        {session ? (
          <>
            <Pressable
              onPress={handleInvite}
              style={{
                marginHorizontal: measures.xSpace,
                marginBottom: 10,
                borderRadius: 20,
                backgroundColor: colors.primary15,
                width: measures.screenWidth - 40,
                padding: measures.xSpace,
                overflow: "hidden",
              }}
            >
              <PhText
                header
                style={{ color: colors.primary }}
              >{`Convide seus\namigos para o Bluu`}</PhText>
              <Image
                source={require("../../assets/img/dog_icon_invite_your_friends_banner.png")}
                style={{ position: "absolute", right: 0, bottom: 0 }}
              />
            </Pressable>

            {items.map((item, index) => (
              <ItemContainer key={index} item={item} index={index} />
            ))}

            <PhText
              paragraph
              style={{ padding: measures.xSpace, color: colors.dark50 }}
            >{`Versão ${env.appVersion}`}</PhText>
          </>
        ) : (
          <UserAsGuest screen={"more"} />
        )}
      </PhScrollView>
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
    </>
  );
}

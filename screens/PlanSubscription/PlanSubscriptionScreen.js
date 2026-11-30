import * as Linking from "expo-linking";
import React, { useEffect, useState } from "react";
import {
  DeviceEventEmitter,
  Image,
  Platform,
  Pressable,
  View,
} from "react-native";
import { finishTransaction } from "react-native-iap";
import environment from "../../environment";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhButton } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import { HelperService } from "../../services/HelperService";
import { PlansService } from "../../services/PlansService";
import SubscriptionService from "../../services/SubscriptionService";
import UserService from "../../services/UserService";
import SessionService from "../../services/SessionService";
import { useSelector } from "react-redux";
import qs from "qs";

// const subscriptionService = new SubscriptionService();
const plansService = new PlansService();
const helper = new HelperService();
const userService = new UserService();
const sessionService = new SessionService();

export default function PlanSubscriptionScreen(props) {
  const session = useSelector((state) => state.SessionReducer);
  const [plans, setPlans] = useState();
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);

  const subscriptionType =
    Platform.OS == "android"
      ? SubscriptionService.SUBSCRIPTION_TYPE.STRIPE
      : SubscriptionService.SUBSCRIPTION_TYPE.IAPP;

  const items = [
    "Missões personalizadas para seu pet.",
    "Chat 24h com especialista.",
    "Acesso à consultas com especialistas.",
    "Acesso ao prontuário.",
    "Acesso à diversas funções.",
  ];

  useEffect(() => {
    setLoading(true);
    getPlans();

    const subscriptionRedirectionListener = Linking.addEventListener(
      "url",
      (url) => {
        try {
          let { hostname, path, queryParams } = Linking.parse(url.url);
          switch (path) {
            case "subscription/done":
              handleSuccess();
              break;
            default:
              return;
          }
        } catch (e) {
          console.log(e);
        }
      }
    );

    return () => {
      subscriptionRedirectionListener.remove();
    };
  }, []);

  const handleContinue = () => {
    // const msg = environment.WHATSAPP_TEXT_MESSAGE;
    // const phone = environment.WHATSAPP_PHONE_NUMBER;
    // const link = `https://api.whatsapp.com/send?phone=${phone}&text=${msg}`;
    // Linking.openURL(link);
    if (subscriptionType == SubscriptionService.SUBSCRIPTION_TYPE.IAPP) {
      // handleContinueIAP();
      handleContinueRegular();
    } else {
      handleContinueRegular();
    }
  };

  const handleContinueRegular = async () => {
    const uri = `${environment.WEB_APP_URL}planos`;
    const params = {
      token: sessionService.getAuthToken(),
      user_id: sessionService.getSession()?.id,
      appRedirect: true,
    };
    const URL = `${uri}?${qs.stringify(params)}`;
    console.log(`url do app: ${URL}`);

    Linking.openURL(URL);
  };

  // const handleContinueIAP = async () => {
  //   try {
  //     setSubmitting(true);
  //     const subs = await subscriptionService.listSubscriptions();
  //     let sku = subs[0]?.productId;
  //     let offerToken =
  //       Platform.OS == "ios"
  //         ? null
  //         : subs[0]?.subscriptionOfferDetails[0]?.offerToken;
  //     let purchase = await subscriptionService.subscribeIAP(sku, offerToken);
  //     purchase = Platform.OS == "ios" ? purchase : purchase[0];
  //     await finishTransaction({ purchase, isConsumable: false });
  //     handleSign(purchase);
  //   } catch (e) {
  //     console.log("ERRO", e);
  //     DeviceEventEmitter.emit("alertMessage", {
  //       title: "Erro",
  //       message: "Ocorreu um erro ao efetuar a assinatura",
  //     });
  //     setSubmitting(false);
  //   }
  // };

  const handleSign = async (purchase) => {
    plansService
      .subscription({
        type: Platform.OS,
        plan_id: plan?.id,
        orderId: Platform.select({
          ios: purchase?.originalTransactionIdentifierIOS,
          android: purchase?.transactionId,
        }),
        purchaseToken: purchase?.purchaseToken,
        transactionReceipt: purchase?.transactionReceipt,
      })
      .then((res) => {
        console.log({ ...res.data, transactionReceipt: "" });
        if (res.status) {
          handleSuccess();
        }
      })
      .catch((error) => {
        console.log("ERRO NO HANDLE SIGN", JSON.stringify(error, null, 4));
        handleError(error.message || "Algo deu errado");
      })
      .finally(() => setSubmitting(false));
  };

  const handleSuccess = () => {
    userService.syncUserWithApi();
    props.navigation.navigate("LooseScreens", {
      screen: "SubscriptionSuccess",
    });
  };

  const handleError = (message) => {
    setTimeout(() => {
      DeviceEventEmitter.emit("alertMessage", {
        title: "Ocorreu um problema",
        message,
      });
    }, 1000);
  };

  const getPlans = async () => {
    try {
      const res = await plansService.list();
      console.log("RES", JSON.stringify(res, null, 4));
      const data = res.data.map((elem) => plansService.preparePlan(elem));
      console.log(data);
      if (res.status) {
        setPlans(data);
      }
    } catch (e) {
      console.log("ERRO NO GET PLANS NO PLAN SUBSCRIPTION SCREEN", e);
    } finally {
      setLoading(false);
    }
  };

  const handleGoToTerms = () => {
    props.navigation.navigate("LooseScreens", {
      screen: "Terms",
      params: { type: "terms-of-use" },
    });
  };

  const handleGoToPrivacyPolicy = () => {
    props.navigation.navigate("LooseScreens", {
      screen: "Terms",
      params: { type: "support" },
    });
  };

  return (
    <>
      <PhDivider />
      <PhScrollView
        {...props}
        loading={loading}
        hasAnimation={false}
        screenTitle={"Membro Premium"}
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
        <View style={{ padding: measures.xSpace }}>
          <View
            style={{
              backgroundColor: `${colors.warning}26`,
              justifyContent: "flex-end",
              alignItems: "center",
              height: 213,
              borderRadius: 20,
              marginBottom: measures.ySpace,
            }}
          >
            <Image
              source={require("../../assets/img/subscription_image.png")}
            />
          </View>
          <PhText header style={{ marginBottom: 10 }}>
            Torne-se um membro Premium
          </PhText>
          <PhText paragraph>
            O membro premium tem dezenas de benefícios, além de um atendimento
            personalizado para seu pet.
          </PhText>
        </View>

        <PhDivider />

        {plans &&
          plans.map((elem, index) => (
            <View key={index}>
              <View
                style={{
                  paddingHorizontal: measures.xSpace,
                  paddingTop: measures.ySpace,
                }}
              >
                <PhText header style={{ marginBottom: measures.ySpace }}>
                  {elem.title}
                </PhText>
                {/* <PhText paragraph style={{ marginBottom: measures.ySpace }}>
                {elem.description}
              </PhText> */}
                {elem.benefits.map((benefit, index) => (
                  <PhRow
                    noFlex
                    justifyStart
                    alignCenter
                    key={index}
                    style={{ marginBottom: measures.ySpace }}
                  >
                    <Image
                      source={require("../../assets/img/check_circle_icon.png")}
                      style={{ marginRight: 10 }}
                    />
                    <View style={{ flex: 1 }}>
                      <PhText paragraph>{benefit.label}</PhText>
                    </View>
                  </PhRow>
                ))}
              </View>
              <PhDivider />
            </View>
          ))}
        {/* 
        <View
          style={{
            paddingHorizontal: measures.xSpace,
            paddingTop: measures.ySpace,
          }}
        >
          <PhText header style={{ marginBottom: measures.ySpace }}>
            Benefícios
          </PhText>
          {items.map((elem, index) => (
            <PhRow
              justifyStart
              key={index}
              style={{ marginBottom: measures.ySpace }}
            >
              <Image
                source={require("../../assets/img/check_circle_icon.png")}
                style={{ marginRight: 10 }}
              />
              <PhText paragraph>{elem}</PhText>
            </PhRow>
          ))}
        </View>

        
        <PhDivider />

        <View style={{ padding: measures.xSpace }}>
          <PhText paragraph>
            {"Ao assinar, você estará concordando com nossos"}
            <PhText
              paragraph
              onPress={handleGoToTerms}
              style={{ color: colors.primary }}
            >
              {" "}
              Termos de Uso
            </PhText>
            {" e "}
            <PhText
              paragraph
              onPress={handleGoToPrivacyPolicy}
              style={{ color: colors.primary }}
            >
              Política de privacidade
            </PhText>
          </PhText>
        </View> */}

        <PhButton
          gradient
          loading={submitting}
          containerStyle={{
            marginBottom: measures.bottomSpace,
            marginTop: measures.ySpace,
          }}
          onPress={handleContinue}
        >
          {`Quero fazer parte`}
        </PhButton>
      </PhScrollView>
    </>
  );
}

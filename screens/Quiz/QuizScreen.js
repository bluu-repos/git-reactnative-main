import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useState } from "react";
import { Image } from "react-native";
import environment from "../../environment";
import PhButton from "../../phTemplates/Buttons/PhButton";
import PhCenter from "../../phTemplates/Containers/PhCenter";
import { colors, measures } from "../../phTemplates/PhStyles";
import PhText from "../../phTemplates/Typography/PhText";
import { PhScrollView } from "../../phTemplates/containers";
import { HelperService } from "../../services/HelperService";
import { QuizzesService } from "../../services/QuizzesService";

export default function QuizScreen(props) {
  const quizzesService = new QuizzesService();
  const helper = new HelperService();

  const [item, setItem] = useState();
  const [loading, setLoading] = useState(false);
  const [gradientConfig, setGradientConfig] = useState(
    helper.getPillarGradient("behavior", true)
  );

  const { quizId } = props.route?.params;

  useEffect(() => {
    setLoading(true);
    getQuiz();
  }, []);

  const getQuiz = async () => {
    try {
      let res = await quizzesService.show(quizId);
      if (res.status) {
        setItem(res.data);
        setGradientConfig(helper.getPillarGradient(res.data.pillar, true));
      }
    } catch (error) {
      console.log("ERRO NO GET QUIZ NA QUIZ SCREEN", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartRegistration = () => {
    props.navigation.navigate("QuizQuestions", {
      quiz: item,
      answers: { quiz_id: item?.id, answers: [] },
      currentIndex: 0,
    });
  };

  const GradientContainer = useMemo(() => {
    return (
      <LinearGradient
        colors={gradientConfig?.colors}
        start={gradientConfig?.start}
        end={gradientConfig?.end}
        style={{
          height: 220,
          marginBottom: measures.ySpace,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Image source={helper.getPillarImage(item?.pillar)} />
      </LinearGradient>
    );
  }, [gradientConfig]);

  return (
    <PhScrollView {...props} loading={loading}>
      <PhText
        pagesubtitle
        style={{
          marginHorizontal: measures.xSpace,
          marginVertical: measures.ySpace,
        }}
      >
        {item?.title}
      </PhText>

      {item?.pillar ? (
        GradientContainer
      ) : (
        <PhCenter
          noFlex
          style={{
            backgroundColor: colors.dark10,
            height: 220,
            marginBottom: measures.ySpace,
          }}
        >
          {item?.picture ? (
            <Image
              source={{ uri: environment.baseImgUrl + item?.picture }}
              style={{ width: 120, height: 120, borderRadius: 120 }}
            />
          ) : (
            <Image source={require("../../assets/img/register_my_pet_3.png")} />
          )}
        </PhCenter>
      )}

      <PhText
        paragraph
        style={{
          marginHorizontal: measures.xSpace,
          marginBottom: measures.ySpace,
        }}
      >
        {item?.description}
      </PhText>

      <PhButton gradient noFlex onPress={handleStartRegistration}>
        Iniciar questionário
      </PhButton>
    </PhScrollView>
  );
}

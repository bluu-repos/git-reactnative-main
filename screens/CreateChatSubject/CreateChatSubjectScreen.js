import { Formik } from "formik";
import React, { createRef, useState } from "react";
import { Image, Pressable, View } from "react-native";
import * as Yup from "yup";
import { PhButton } from "../../phTemplates/buttons";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { useSelector } from "react-redux";

export default function CreateChatSubjectScreen(props) {
  const screenTitle = "Qual o motivo principal da sua conversa?";

  const session = useSelector((state) => state.SessionReducer);

  const isPremium = session?.isPremiumAccount;

  const [isSubmitting, setSubmitting] = useState(false);

  const validationSchema = Yup.object().shape({
    subject: Yup.string().required(
      "Informe o motivo principal da sua conversa"
    ),
  });

  var formRef = createRef();

  const subjects = [
    {
      key: "health",
      value: "Saúde",
    },
    {
      key: "nutrition",
      value: "Nutrição",
    },
    {
      key: "behavior",
      value: "Comportamento",
    },
    {
      key: "vaccination",
      value: "Vacinas",
    },
  ];

  const handleContinue = async (values) => {
    try {
      let specialist_id = props.route?.params?.specialistId;
      setSubmitting(true);
      let params = { chatForm: values };
      if (specialist_id) {
        params.chatForm = { ...params.chatForm, specialist_id };
      }
      console.log({ params });
      props.navigation.navigate("CreateChatReason", params);
    } catch (error) {
      console.log("ERRO NO HANDLE DA CreateChatSubjectScreen:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const styles = {
    rowStyle: {
      paddingVertical: measures.ySpace,
      marginHorizontal: measures.xSpace,
      borderBottomWidth: 1,
      borderColor: colors.BORDER_COLOR,
    },
  };

  return (
    <Formik
      validationSchema={validationSchema}
      validateOnMount={true}
      innerRef={(p) => {
        if (p) {
          formRef = p;
        }
      }}
      initialValues={{}}
    >
      {(formProps) => (
        <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
          <PhText
            pagetitle
            style={{
              marginHorizontal: measures.xSpace,
              marginTop: measures.ySpace,
            }}
          >
            {screenTitle}
          </PhText>
          {isPremium
            ? subjects.map((elem, index) => (
                <Pressable
                  key={index}
                  onPress={() => formProps.setFieldValue("subject", elem.key)}
                >
                  <PhRow noFlex style={styles.rowStyle}>
                    <PhText paragraph>{elem.value}</PhText>
                    {formProps.values.subject == elem.key ? (
                      <Image
                        source={require("../../assets/img/selected_icon.png")}
                      />
                    ) : (
                      <Image
                        source={require("../../assets/img/unselected_icon.png")}
                      />
                    )}
                  </PhRow>
                </Pressable>
              ))
            : null}
          <Pressable
            onPress={() => formProps.setFieldValue("subject", "medical_duty")}
          >
            <PhRow noFlex style={styles.rowStyle}>
              <PhText paragraph>Plantão</PhText>
              {formProps.values.subject == "medical_duty" ? (
                <Image source={require("../../assets/img/selected_icon.png")} />
              ) : (
                <Image
                  source={require("../../assets/img/unselected_icon.png")}
                />
              )}
            </PhRow>
          </Pressable>
          <Pressable
            onPress={() => formProps.setFieldValue("subject", "app_team")}
          >
            <PhRow noFlex style={styles.rowStyle}>
              <PhText paragraph>Fale com nosso time</PhText>
              {formProps.values.subject == "app_team" ? (
                <Image source={require("../../assets/img/selected_icon.png")} />
              ) : (
                <Image
                  source={require("../../assets/img/unselected_icon.png")}
                />
              )}
            </PhRow>
          </Pressable>
          <View style={{ flex: 1 }}></View>
          <PhButton
            gradient
            onPress={() => handleContinue(formProps.values)}
            disabled={!formProps.isValid}
            onPressDisabled={() => formProps.setFieldTouched("subject")}
            loading={isSubmitting}
            containerStyle={{ marginBottom: measures.bottomSpace }}
          >
            Continuar
          </PhButton>
        </PhScrollView>
      )}
    </Formik>
  );
}

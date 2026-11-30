import { CommonActions } from "@react-navigation/native";
import { Formik } from "formik";
import React, { createRef, useState } from "react";
import { View, DeviceEventEmitter } from "react-native";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import { PhButton } from "../../phTemplates/buttons";
import { PhScrollView } from "../../phTemplates/containers";
import { PhTextInput } from "../../phTemplates/inputs";
import { measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { ChatService } from "../../services/ChatService";

export default function CreateCreateChatReasonScreen(props) {
  const screenTitle = "Descreva o motivo em breves palavras abaixo:";

  const session = useSelector((state) => state.SessionReducer);

  const [isSubmitting, setSubmitting] = useState(false);

  const chatService = new ChatService();

  const { chatForm } = props.route?.params;
  console.log(chatForm);

  const validationSchema = Yup.object().shape({
    reason: Yup.string().required("Informe o motivo em breves palavras"),
  });

  var formRef = createRef();

  const handleContinue = async (values) => {
    try {
      setSubmitting(true);
      let res = await chatService.create({
        ...chatForm,
        ...values,
        user_id: session?.id,
      });
      console.log({ res });
      if (res.status) {
        let chat = await chatService.show(res.data.id);
        DeviceEventEmitter.emit("changeAttendanceScreenTab", { type: "chat" });
        props.navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [{ name: "ChatRoom", params: { room: chat.data } }],
          })
        );
      }
    } catch (error) {
      console.log("ERRO NO HANDLE DA CreateChatReasonScreen:", error);
    } finally {
      setSubmitting(false);
    }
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

          <PhTextInput
            required
            blurOnSubmit={true}
            placeholder="Descreva"
            value={formProps.values.reason}
            onChangeText={(text) => formProps.setFieldValue("reason", text)}
            onBlur={formProps.handleBlur("reason")}
            onSubmitEditing={() =>
              formProps.isValid ? handleContinue(formProps.values) : null
            }
            fieldHasError={{
              show: formProps.touched.reason && formProps.errors.reason,
              message: formProps.errors.reason,
            }}
          />

          <View style={{ flex: 1 }}></View>
          <PhButton
            gradient
            onPress={() => handleContinue(formProps.values)}
            disabled={!formProps.isValid}
            onPressDisabled={() => formProps.setFieldTouched("reason")}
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

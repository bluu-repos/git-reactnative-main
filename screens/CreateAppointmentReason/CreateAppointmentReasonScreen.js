import { Formik } from "formik";
import React, { createRef, useState } from "react";
import { DeviceEventEmitter, View } from "react-native";
import * as Yup from "yup";
import { PhButton } from "../../phTemplates/buttons";
import { PhScrollView } from "../../phTemplates/containers";
import { PhTextInput } from "../../phTemplates/inputs";
import { measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { AppointmentsService } from "../../services/AppointmentsService";
import moment from "moment";
import { HelperService } from "../../services/HelperService";
import { CommonActions } from "@react-navigation/native";

export default function CreateAppointmentReasonScreen(props) {
  const screenTitle = "Descreva o motivo em breves palavras abaixo:";

  const [isSubmitting, setSubmitting] = useState(false);

  const appointmentService = new AppointmentsService();
  const helper = new HelperService();

  const { appointmentForm } = props.route?.params;

  const validationSchema = Yup.object().shape({
    reason: Yup.string().required("Informe o motivo em breves palavras"),
  });

  var formRef = createRef();

  const handleContinue = async (values) => {
    try {
      setSubmitting(true);
      let params = { appointmentForm: { ...appointmentForm, ...values } };
      console.log("RES", JSON.stringify(params.appointmentForm, null, 4));
      // return;
      if (params.appointmentForm.pillar == "medical_duty") {
        let res = await appointmentService.create({
          ...params.appointmentForm,
          online: true,
          date: moment().format("YYYY-MM-DD HH:mm:ss"),
        });
        console.log({ res });
        if (res.status) {
          helper.showToast({
            type: "success",
            text1: "Consulta agendada com sucesso!",
            text2:
              "Agora é só aguardar o dia e horário que a consulta foi agendada.",
          });
          props.navigation.dispatch(
            CommonActions.reset({
              index: 1,
              routes: [{ name: "TabsStack" }],
            })
          );
          props.navigation.navigate("AttendanceTab");
          props.navigation.navigate("AppointmentDetail", {
            appointmentId: res.data.id,
          });
          setTimeout(() => {
            DeviceEventEmitter.emit("changeAttendanceScreenTab", {
              type: "consultation",
            });
          }, 250);
        }
      } else {
        props.navigation.navigate("CreateAppointmentAvailability", params);
      }
    } catch (error) {
      console.log("ERRO NO HANDLE DA CreateAppointmentReasonScreen:", error);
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
            maxLength={800}
            multiline
            required
            blurOnSubmit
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

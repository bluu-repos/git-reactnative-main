import { FontAwesome5 } from "@expo/vector-icons";
import { Formik } from "formik";
import React, { createRef, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhButton } from "../../phTemplates/buttons";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { PhTextInput } from "../../phTemplates/inputs";
import { PhText } from "../../phTemplates/typography";
import UserService from "../../services/UserService";
import { HelperService } from "../../services/HelperService";
export default function ValidateCodeScreen(props) {
  const screenTitle = "Validar convite";

  const [isSubmitting, setSubmitting] = useState(false);

  const validationSchema = Yup.object().shape({
    invitation_code: Yup.string().required("Preencha o código do convite"),
  });

  const userService = new UserService();
  const helper = new HelperService();

  const session = useSelector((state) => state.SessionReducer);

  var formRef = createRef();

  const handleSubmit = async (values) => {
    try {
      setSubmitting(true);
      let res = await userService.update(session?.id, values);
      console.log("res", JSON.stringify(res, null, 4));
      await userService.syncUserWithApi();
      helper.showToast({
        text1: "Convite validado com sucesso",
        text2:
          "Seu convite foi validado, não é mais possível validar novos convites.",
      });
      props.navigation.goBack();
    } catch (error) {
      console.log("ERRO NO HANDLE SUBMIT DA ValidateCodeScreen:", error);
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
            pagesubtitle
            style={{
              margin: measures.xSpace,
            }}
          >
            {screenTitle}
          </PhText>
          <PhText
            paragraph
            style={{
              marginHorizontal: measures.xSpace,
            }}
          >{`Caso você tenha recebido um convite, adicione abaixo para validar.`}</PhText>
          <PhTextInput
            editable={!session?.invited}
            blurOnSubmit={true}
            labelTitle="Código do convite"
            placeholder="Insira o código aqui"
            autoCapitalize={"words"}
            value={formProps.values.invitation_code}
            onChangeText={(text) =>
              formProps.setFieldValue("invitation_code", text)
            }
            onBlur={formProps.handleBlur("invitation_code")}
            fieldHasError={{
              show:
                formProps.touched.invitation_code &&
                formProps.errors.invitation_code,
              message: formProps.errors.invitation_code,
            }}
          />
          {session?.invited ? (
            <PhRow
              noFlex
              justifyStart
              alignCenter
              style={{ margin: measures.xSpace }}
            >
              <PhText
                paragraph
                style={{ color: colors.success, marginRight: 10 }}
              >
                Convite aceito
              </PhText>
              <FontAwesome5
                name="check-circle"
                solid
                size={16}
                color={colors.success}
              />
            </PhRow>
          ) : (
            <PhButton
              noFlex
              gradient
              onPress={() => handleSubmit(formProps.values)}
              disabled={!formProps.isValid}
              onPressDisabled={() =>
                formProps.setFieldTouched("invitation_code")
              }
              loading={isSubmitting}
              containerStyle={{ marginTop: measures.xSpace }}
            >
              Validar
            </PhButton>
          )}
        </PhScrollView>
      )}
    </Formik>
  );
}

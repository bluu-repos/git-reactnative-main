import { Formik } from "formik";
import React, { createRef, useState } from "react";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import { measures } from "../../phTemplates/PhStyles";
import { PhButton } from "../../phTemplates/buttons";
import { PhScrollView } from "../../phTemplates/containers";
import { PhTextInput } from "../../phTemplates/inputs";
import { PhText } from "../../phTemplates/typography";
import { HelperService } from "../../services/HelperService";
import UserService from "../../services/UserService";

export default function RegisterPixScreen(props) {
  const screenTitle = "Seus convidados assinam e você ganha R$10";

  const [isSubmitting, setSubmitting] = useState(false);

  const validationSchema = Yup.object().shape({
    key_pix: Yup.string().required("Preencha o código do convite"),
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
      props.navigation.navigate("MoreTab", { screen: "InviteFriends" });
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
          >{`Cada convidado que se tornar um assinante da Bluu, você ganha R$10/mês enquanto ele for um assinante.`}</PhText>
          <PhTextInput
            blurOnSubmit={true}
            autoCapitalize={"none"}
            labelTitle="Insira sua chave pix abaixo"
            placeholder="Sua chave pix"
            value={formProps.values.key_pix}
            onChangeText={(text) => formProps.setFieldValue("key_pix", text)}
            onBlur={formProps.handleBlur("key_pix")}
            fieldHasError={{
              show: formProps.touched.key_pix && formProps.errors.key_pix,
              message: formProps.errors.key_pix,
            }}
          />

          <PhButton
            noFlex
            gradient
            onPress={() => handleSubmit(formProps.values)}
            disabled={!formProps.isValid}
            onPressDisabled={() => formProps.setFieldTouched("key_pix")}
            loading={isSubmitting}
            containerStyle={{ marginTop: measures.xSpace }}
          >
            Continuar
          </PhButton>
        </PhScrollView>
      )}
    </Formik>
  );
}

import { Formik } from "formik";
import React, { createRef, useState } from "react";
import { View } from "react-native";
import { useSelector } from "react-redux";
import * as Yup from "yup";
import { PhButton } from "../../phTemplates/buttons";
import { PhScrollView } from "../../phTemplates/containers";
import { PhTextInput } from "../../phTemplates/inputs";
import { measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";

export default function RegisterPetDescriptionScreen(props) {
  const screenTitle = "Quais palavras descrevem melhor o seu pet?";

  const [isSubmitting, setSubmitting] = useState(false);

  const { petRegisterForm } = props.route?.params;

  const session = useSelector((state) => state.SessionReducer);

  const validationSchema = Yup.object().shape({
    description: Yup.string().required("Preencha uma descrição para seu pet"),
  });

  var formRef = createRef();

  const handleContinue = async (values) => {
    try {
      setSubmitting(true);
      let params = { petRegisterForm: { ...petRegisterForm, ...values } };
      console.log({ params });
      props.navigation.navigate("RegisterPetCastration", params);
    } catch (error) {
      console.log("ERRO NO HANDLE DA RegisterPetDescriptionScreen:", error);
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
      initialValues={
        session?.pet
          ? {
              description: session?.pet.description,
            }
          : {}
      }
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
            multiline
            required
            blurOnSubmit={true}
            placeholder="Descreva"
            value={formProps.values.description}
            onChangeText={(text) => {
              if (text.trim().length == 0) {
                formProps.setFieldValue("description", "");
              } else {
                formProps.setFieldValue("description", text);
              }
            }}
            onBlur={formProps.handleBlur("description")}
            onSubmitEditing={() =>
              formProps.isValid ? handleContinue(formProps.values) : null
            }
            fieldHasError={{
              show:
                formProps.touched.description && formProps.errors.description,
              message: formProps.errors.description,
            }}
          />
          <View style={{ flex: 1 }}></View>
          <PhButton
            gradient
            onPress={() => handleContinue(formProps.values)}
            disabled={!formProps.isValid}
            onPressDisabled={() => formProps.setFieldTouched("description")}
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

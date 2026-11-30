import { Formik } from "formik";
import React, { createRef, useEffect, useState } from "react";
import { Image, Pressable, View } from "react-native";
import * as Yup from "yup";
import environment from "../../environment";
import { PhButton } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { AppointmentsService } from "../../services/AppointmentsService";
import { HelperService } from "../../services/HelperService";
import UserService from "../../services/UserService";

export default function CreateAppointmentSpecialistScreen(props) {
  const screenTitle = "Selecione um especialista";

  const userService = new UserService();
  const helper = new HelperService();

  const [isSubmitting, setSubmitting] = useState(false);

  const validationSchema = Yup.object().shape({
    specialist_id: Yup.string().required("Selecione um especialista"),
  });

  const { appointmentForm } = props.route?.params;

  const [specialists, setSpecialists] = useState([]);

  var formRef = createRef();

  useEffect(() => {
    getSpecialists();
  }, []);

  const getSpecialists = async () => {
    try {
      let filters = {
        type: "specialist",
        showOnlyAvailable: true,
        specialty: appointmentForm.pillar,
      };
      if (appointmentForm.pillar == "medical_duty") {
        filters = {
          type: "specialist",
          showOnlyAvailable: true,
          online: true,
        };
      }
      let res = await userService.list(filters);
      console.log(res);
      if (res.status) {
        setSpecialists(res.data);
      }
    } catch (error) {
      console.log({ error });
    }
  };

  const handleContinue = async (values) => {
    try {
      setSubmitting(true);
      let params = { appointmentForm: { ...appointmentForm, ...values } };
      console.log({ params });
      props.navigation.navigate("CreateAppointmentReason", params);
    } catch (error) {
      console.log(
        "ERRO NO HANDLE DA CreateAppointmentSpecialistScreen:",
        error
      );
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
        <PhScrollView
          {...props}
          outsideComponent={
            <>
              <PhDivider />
              <PhButton
                gradient
                onPress={() => handleContinue(formProps.values)}
                disabled={!formProps.isValid}
                onPressDisabled={() =>
                  formProps.setFieldTouched("specialist_id")
                }
                loading={isSubmitting}
                containerStyle={{
                  marginBottom: measures.bottomSpace,
                  marginTop: 20,
                }}
              >
                Continuar
              </PhButton>
            </>
          }
        >
          <PhText
            pagetitle
            style={{
              marginHorizontal: measures.xSpace,
              marginTop: measures.ySpace,
            }}
          >
            {screenTitle}
          </PhText>
          {specialists.map((elem, index) => (
            <Pressable
              key={index}
              onPress={() => formProps.setFieldValue("specialist_id", elem.id)}
            >
              <PhRow
                alignStart
                noFlex
                key={index}
                style={{
                  paddingVertical: measures.ySpace,
                  marginHorizontal: measures.xSpace,
                  borderBottomWidth: 1,
                  borderColor: colors.BORDER_COLOR,
                }}
              >
                <Image
                  source={{
                    uri: environment.baseImgUrl + elem.specialist_info?.image,
                  }}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    marginRight: 10,
                  }}
                />
                <PhRow alignStart>
                  <View style={{ flex: 1 }}>
                    <PhText subtitle>{elem.name}</PhText>
                    <PhText paragraph style={{ color: colors.dark50 }}>
                      {`Especialista sobre `}
                      {elem.specialist_info?.specialties
                        .split("|")
                        .map((elem, index, arr) => {
                          if (index + 1 == arr.length) {
                            return helper.getPillarLabel(elem, false);
                          } else if (index + 1 == arr.length - 1) {
                            return `${helper.getPillarLabel(elem, false)} e `;
                          } else {
                            return `${helper.getPillarLabel(elem, false)}, `;
                          }
                        })}
                    </PhText>
                  </View>
                  <View>
                    {formProps.values.specialist_id == elem.id ? (
                      <Image
                        source={require("../../assets/img/selected_icon.png")}
                      />
                    ) : (
                      <Image
                        source={require("../../assets/img/unselected_icon.png")}
                      />
                    )}
                  </View>
                </PhRow>
              </PhRow>
            </Pressable>
          ))}
          <View style={{ flex: 1 }}></View>
        </PhScrollView>
      )}
    </Formik>
  );
}

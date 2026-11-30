import { FontAwesome5 } from "@expo/vector-icons";
import { Formik } from "formik";
import React, { useEffect, useRef, useState } from "react";
import {
  DeviceEventEmitter,
  Image,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import RBSheet from "react-native-raw-bottom-sheet";
import * as Yup from "yup";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhButton } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import { AppointmentsService } from "../../services/AppointmentsService";
import { useSelector } from "react-redux";

export default function CreateAppointmentPillarScreen(props) {
  const screenTitle = "Selecione o pilar da consulta";

  const session = useSelector((state) => state.SessionReducer);

  const appointmentsService = new AppointmentsService();

  const [isSubmitting, setSubmitting] = useState(false);

  const validationSchema = Yup.object().shape({
    pillar: Yup.string().required("Informe o pilar da consulta"),
  });

  var rbsheetRef = useRef();

  const [pillars, setPillars] = useState([
    {
      key: "health",
      value: "Saúde",
    },
    {
      key: "nutrition",
      value: "Nutrição",
    },
    {
      key: "hygiene",
      value: "Higiene",
    },
    {
      key: "behavior",
      value: "Comportamento",
    },
    {
      key: "medical_duty",
      value: "Plantão",
    },
    // {
    //     key: 'vaccination',
    //     value: 'Vacinas'
    // },
  ]);

  useEffect(() => {
    getPillarsConcluded();
  }, []);

  const getPillarsConcluded = async () => {
    try {
      let res = await appointmentsService.pillarsConcluded();
      console.log("res", JSON.stringify(res, null, 4));
      if (res.status) {
        let p = pillars.map((elem) => ({
          ...elem,
          status: elem.key == "medical_duty" || res.data[elem.key],
        }));
        setPillars(p);
      }
    } catch (error) {
      console.log({ error });
    }
  };

  const handleWarning = async (values) => {
    try {
      let res = await appointmentsService.list();
      if (res.data.length) {
        handleContinue(values);
      } else {
        rbsheetRef.current.open();
      }
    } catch (error) {
      console.log(
        "ERRO NO HANDLE WARNING DA CREATE APPOINTMENT PILLAR SCREEN: ",
        error
      );
    }
  };

  const handleContinue = async (values) => {
    try {
      if (rbsheetRef.current) {
        rbsheetRef.current.close();
      }
      setSubmitting(true);
      let params = { appointmentForm: values };
      console.log({ params });
      props.navigation.navigate("CreateAppointmentSpecialist", params);
    } catch (error) {
      console.log("ERRO NO HANDLE DA CreateAppointmentPillarScreen:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoToTaks = () => {
    props.navigation.navigate("MissionsTab");
    DeviceEventEmitter.emit("changeMissionsScreenTab", { tab: "for_me" });
  };

  const handleRegisterPet = () => {
    props.navigation.navigate("LooseScreens", { screen: "RegisterMyPet" });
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
          screenTitle={screenTitle}
          outsideComponent={
            <PhButton
              gradient
              onPress={() => handleWarning(formProps.values)}
              disabled={!formProps.isValid}
              onPressDisabled={() => formProps.setFieldTouched("pillar")}
              loading={isSubmitting}
              containerStyle={{
                marginBottom: measures.bottomSpace,
                marginTop: measures.xSpace,
              }}
            >
              Continuar
            </PhButton>
          }
        >
          <PhText
            pagetitle
            style={{
              margin: measures.xSpace,
            }}
          >
            {screenTitle}
          </PhText>

          {/* {pillars.some((elem) => !elem.status) ? ( */}
          <View
            style={{
              marginBottom: 10,
              marginHorizontal: measures.xSpace,
              padding: measures.xSpace,
              borderWidth: 2,
              borderColor: colors.BORDER_COLOR,
              borderRadius: 20,
            }}
          >
            {session?.pet ? (
              <>
                <PhText paragraph style={{ marginBottom: measures.xSpace / 2 }}>
                  Recomendamos que você responda os questionários antes de
                  continuar
                </PhText>
                <PhButton noFlex noMargin onPress={handleGoToTaks}>
                  Ver questionários pendentes
                </PhButton>
              </>
            ) : (
              <>
                <PhText paragraph style={{ marginBottom: measures.xSpace / 2 }}>
                  Antes de agendar uma consulta você deve cadastrar seu pet
                  primeiro.
                </PhText>
                <PhButton noFlex noMargin onPress={handleRegisterPet}>
                  Cadastrar seu pet
                </PhButton>
              </>
            )}
          </View>
          {/* ) : null} */}

          {pillars.map((elem, index) => (
            <Pressable
              key={index}
              onPress={() => formProps.setFieldValue("pillar", elem.key)}
              disabled={!elem.status}
            >
              <PhRow
                noFlex
                key={index}
                style={{
                  paddingVertical: measures.ySpace,
                  marginHorizontal: measures.xSpace,
                  borderBottomWidth: 1,
                  borderColor: colors.BORDER_COLOR,
                }}
              >
                <PhText
                  paragraph
                  style={{ color: elem.status ? colors.DARK : colors.dark25 }}
                >
                  {elem.value}
                </PhText>
                {formProps.values.pillar == elem.key ? (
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
          ))}

          <RBSheet
            animationType={"fade"}
            ref={rbsheetRef}
            height={measures.screenHeight / 3}
            customStyles={{
              container: {
                borderTopRightRadius: 18,
                borderTopLeftRadius: 18,
                backgroundColor: colors.WHITE,
                paddingTop: measures.ySpace,
              },
              draggableIcon: {
                backgroundColor: colors.DARK,
              },
            }}
          >
            <ScrollView>
              <View style={{ paddingHorizontal: measures.xSpace }}>
                <PhRow justifyStart noFlex style={{ marginBottom: 10 }}>
                  <FontAwesome5
                    name="exclamation-circle"
                    color={colors.warning}
                    size={20}
                    style={{ marginRight: 10 }}
                  />
                  <PhText header>Em caso de emergência</PhText>
                </PhRow>
                <PhText paragraph style={{ marginBottom: measures.ySpace }}>
                  Caso o assunto que você deseja abordar com um de nossos
                  especialistas seja urgente, recomendamos ir a um veterinário.
                </PhText>
                <PhDivider style={{ marginBottom: measures.ySpace }} />
              </View>
              <PhButton
                gradient
                onPress={() => handleContinue(formProps.values)}
              >
                Continuar
              </PhButton>
            </ScrollView>
          </RBSheet>
        </PhScrollView>
      )}
    </Formik>
  );
}

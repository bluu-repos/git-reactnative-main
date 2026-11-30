import { CommonActions } from "@react-navigation/native";
import { Formik } from "formik";
import moment from "moment";
import React, { createRef, useEffect, useState } from "react";
import { DeviceEventEmitter, Image, Pressable, View } from "react-native";
import * as Yup from "yup";
import { PhButton, PhLink } from "../../phTemplates/buttons";
import PhCalendar from "../../phTemplates/Components/PhCalendar";
import {
  PhEmptyStateContainer,
  PhLoadingContainer,
  PhRow,
  PhScrollView,
} from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { AppointmentsService } from "../../services/AppointmentsService";
import { HelperService } from "../../services/HelperService";
import UserService from "../../services/UserService";

export default function CreateAppointmentAvailabilityScreen(props) {
  const screenTitle = "Escolha sua disponibilidade";

  const userService = new UserService();
  const appointmentService = new AppointmentsService();
  const helper = new HelperService();

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [availableDays, setAvailableDays] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    moment().format("YYYY-MM-DD")
  );

  const { appointmentForm } = props.route?.params;

  const validationSchema = Yup.object().shape({
    date: Yup.string().required("Informe o motivo em breves palavras"),
  });

  var formRef = createRef();

  useEffect(() => {
    setLoading(true);
    getAvailableDays();
    // getAvailableTimes(moment().format('YYYY-MM-DD'))
  }, []);

  useEffect(() => {
    const listener = DeviceEventEmitter.addListener(
      "calendarDateChanged",
      (params) => {
        setLoading(true);
        setSelectedDate(params?.date);
        getAvailableTimes(params?.date);
      }
    );
    return () => listener.remove();
  }, []);

  const getAvailableDays = async () => {
    try {
      let res = await userService.availableDays({
        user_id: appointmentForm.specialist_id,
      });
      setAvailableDays(res);
      // getAvailableTimes(moment(res.data[0]).format('YYYY-MM-DD'))
    } catch (error) {
      console.log(
        "ERRO NO GET AVAILABLE DAYS NA CreateAppointmentAvailabilityScreen",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  const getAvailableTimes = async (date) => {
    try {
      let res = await userService.availableTimes({
        user_id: appointmentForm.specialist_id,
        date,
      });
      if (res.status) {
        setAvailableTimes(res.data);
      }
    } catch (error) {
      console.log(
        "ERRO NO GET AVAILABLE TIMES NA CreateAppointmentAvailabilityScreen",
        error
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refresh = () => {
    setRefreshing(true);
    getAvailableDays();
    getAvailableTimes(selectedDate, false);
  };

  const handleSchedule = async (values) => {
    try {
      if (moment(values.date).diff(moment(), "hours") < 24) {
        DeviceEventEmitter.emit("alertMessage", {
          title: "Atenção",
          message: "Necessário agendamento com pelo menos 24h de antecedência.",
        });
        return;
      }
      setSubmitting(true);
      console.log({ ...values, ...appointmentForm });
      let res = await appointmentService.create({
        ...values,
        ...appointmentForm,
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
    } catch (error) {
      console.log("ERRO NO HANDLE SCHEDULE", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Formik
      validationSchema={validationSchema}
      validateOnMount={true}
      initialValues={{}}
      innerRef={(p) => {
        if (p) {
          formRef = p;
        }
      }}
    >
      {(formProps) => (
        <PhScrollView
          outsideComponent={
            <View
              style={{
                paddingBottom: measures.bottomSpace,
                paddingTop: measures.ySpace,
                borderTopWidth: 1,
                borderColor: colors.BORDER_COLOR,
              }}
            >
              <PhButton
                loading={submitting}
                gradient
                onPress={() => handleSchedule(formProps.values)}
              >
                Agendar
              </PhButton>
            </View>
          }
          screenTitle={screenTitle}
          refreshing={refreshing}
          onRefresh={() => refresh()}
          {...props}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              padding: measures.xSpace,
            }}
          >
            <PhText pagesubtitle>{screenTitle}</PhText>
          </View>
          <PhCalendar days={availableDays} enableDaySelection />
          <PhText
            header
            style={{
              marginHorizontal: measures.xSpace,
              marginTop: measures.ySpace,
            }}
          >
            Horários disponíveis
          </PhText>
          {loading ? (
            <PhLoadingContainer />
          ) : availableTimes.length ? (
            availableTimes.map((item, index) => (
              <Pressable
                key={index}
                onPress={() => formProps.setFieldValue("date", item)}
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
                  <PhText paragraph>
                    {`${moment(item).format("dddd [das] HH[h]mm")} as ${moment(
                      item
                    )
                      .add(30, "minutes")
                      .format("HH[h]mm")}`.capitalizeFirst()}
                  </PhText>
                  {formProps.values.date == item ? (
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
          ) : (
            <PhEmptyStateContainer
              textStyle={{ color: colors.primary50 }}
              title="Nenhuma horário disponível"
            />
          )}
        </PhScrollView>
      )}
    </Formik>
  );
}

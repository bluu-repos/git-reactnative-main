import moment from "moment";
import React, { useEffect, useRef, useState } from "react";
import { DeviceEventEmitter, Image, Linking, View } from "react-native";
import RBSheet from "react-native-raw-bottom-sheet";
import environment from "../../environment";
import { PhButton, PhLink } from "../../phTemplates/buttons";
import { PhDivider, PhVotingStars } from "../../phTemplates/components";
import { PhRow } from "../../phTemplates/containers";
import PhScrollView from "../../phTemplates/Containers/PhScrollView";
import { PhTextInput } from "../../phTemplates/inputs";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { AppointmentsService } from "../../services/AppointmentsService";
import { HelperService } from "../../services/HelperService";
import PushNotificationService from "../../services/PushNotificationService";
import UserInfoService from "../../services/UserInfoService";

export default function AppointmentDetailScreen(props) {
  const { appointmentId } = props.route.params;

  const appointmentService = new AppointmentsService();
  const helper = new HelperService();
  const pushNotificationService = new PushNotificationService();
  const userInfoService = new UserInfoService();

  const [screenTitle, setScreenTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [rating, setRating] = useState(0);
  const [item, setItem] = useState();
  const [bottomSheetOptions, setBottomSheetOptions] = useState();

  const refRBSheet = useRef();

  const styles = {
    status: {
      color: helper.getAppointmentStatusColor(item?.status),
    },
    image: {
      width: 24,
      height: 24,
      borderRadius: 12,
      marginLeft: 5,
    },
    divider: {
      marginVertical: measures.ySpace,
    },
  };

  useEffect(() => {
    const focus = props.navigation.addListener("focus", () => {
      pushNotificationService.setBadgeCount();
      userInfoService.updateInfo({ hasAppointmentNotification: true });
      // pushNotificationService.handleNotificationReceived({ target_type: 'appointment' })
    });
    return focus;
  }, [props.navigation]);

  useEffect(() => {
    setLoading(true);
    getItem();
  }, []);

  const refresh = () => {
    setRefreshing(true);
    getItem();
  };

  const getItem = async () => {
    try {
      let res = await appointmentService.show(appointmentId);
      if (res.status) {
        setItem(res.data);
        setScreenTitle(
          item?.pillar == "medical_duty"
            ? "Consulta de plantão"
            : `Consulta sobre ${helper.getPillarLabel(res.data.pillar, false)}`
        );
      }
    } catch (error) {
      console.log("ERRO NO GET ITEM NA AppointmentDetailScreen:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleCancelAppointment = async (value) => {
    console.log("ENTREI NO CANCEL", value);
    try {
      let res = await appointmentService.update(appointmentId, {
        status: "canceled",
        cancel_reason: value,
      });
      if (res.status) {
        DeviceEventEmitter.emit("changeAttendanceScreenTab", {
          type: "consultation",
        });
        handleCloseBottomSheet();
        getItem();
      }
    } catch (error) {
      console.log({ error });
    }
  };

  const handleGoToCallLink = () => {
    // props.navigation.navigate("LooseScreens", {
    //   screen: "AppointmentRoom",
    //   params: { callLink: item?.call_link },
    // });
    Linking.openURL(`${item?.call_link}`);
  };

  const handleReschedule = () => {
    let appointmentForm = {
      specialist_id: item?.specialist_id,
      pillar: item?.pillar,
      reason: item?.reason,
      main_appointment_id: item?.id,
    };
    console.log(appointmentForm);
    props.navigation.navigate("LooseScreens", {
      screen: "CreateAppointmentAvailability",
      params: { appointmentForm },
    });
  };

  const handleRateAppointment = async () => {
    try {
      console.log({ rating });
      // return
      let res = await appointmentService.update(appointmentId, { rating });
      console.log({ res });
      if (res.status) {
        getItem();
      }
    } catch (error) {
      console.log("ERRO NO HANDLE RATE APPOINTMENT", error);
    }
  };

  const handleTalkToAppTeam = async (value) => {
    try {
      console.log({ value });
      // return
      let res = await appointmentService.update(appointmentId, {
        feedback: value,
      });
      console.log({ res });
      if (res.status) {
        helper.showToast({
          type: "success",
          text1: "Mensagem enviada com sucesso",
          text2:
            "Nossos especialistas estarão analisando sua mensagem em breve.",
        });
        handleCloseBottomSheet();
        getItem();
      }
    } catch (error) {
      console.log("ERRO NO HANDLE TALK TO APP TEAM", error);
    }
  };

  const handleCloseBottomSheet = () => {
    refRBSheet.current.close();
    setBottomSheetOptions({});
  };

  const handleOpenBottomSheet = (type) => {
    let options;
    if (type == "cancel") {
      options = {
        title: "Porque gostaria de cancelar?",
        inputLabel: "Motivo",
        inputPlaceholder: "Descreva o motivo aqui",
        btnLabel: "Cancelar agendamento",
        btnAction: (value) => handleCancelAppointment(value),
        value: "",
      };
    } else {
      options = {
        title: "Falar com o time Bluu",
        inputPlaceholder: "Descreva o que aconteceu",
        btnLabel: "Enviar",
        btnAction: (value) => handleTalkToAppTeam(value),
        value: "",
      };
    }
    setBottomSheetOptions(options);
    refRBSheet.current.open();
  };

  return (
    <PhScrollView
      {...props}
      loading={loading}
      refreshing={refreshing}
      screenTitle={screenTitle}
      onRefresh={() => refresh()}
      setHeaderOptions={{
        headerRight: () =>
          item?.status == "scheduled" ||
          item?.status == "pending_reschedule" ? (
            <PhLink
              onPress={() => handleOpenBottomSheet("cancel")}
              containerStyle={{
                paddingHorizontal: measures.xSpace,
                minWidth: 106,
              }}
            >
              Cancelar
            </PhLink>
          ) : null,
      }}
    >
      <View
        style={{ padding: measures.xSpace, marginBottom: measures.bottomSpace }}
      >
        <PhText pagesubtitle style={{ marginBottom: 10 }}>
          {screenTitle}
        </PhText>
        <PhText paragraph>{item?.reason}</PhText>

        <PhDivider style={styles.divider} />

        <PhRow>
          <PhText paragraph>Status</PhText>
          <PhText style={styles.status} subtitle>
            {helper.getAppointmentStatusLabel(item?.status)}
          </PhText>
        </PhRow>

        <PhDivider style={styles.divider} />

        <PhRow>
          <PhText paragraph>Especialista</PhText>
          <PhRow noFlex>
            <PhText subtitle>{item?.specialist?.name.split(" ")[0]}</PhText>
            {item?.specialist?.specialist_info?.image ? (
              <Image
                source={{
                  uri:
                    environment.baseImgUrl +
                    item?.specialist?.specialist_info?.image,
                }}
                style={styles.image}
              />
            ) : null}
          </PhRow>
        </PhRow>

        <PhDivider style={styles.divider} />

        <PhText header style={{ marginBottom: 10 }}>
          Horário agendado
        </PhText>
        <PhText paragraph>{`${moment(item?.date).format(
          "DD/MM [-] dddd [às] HH[h]mm"
        )} - ${moment(item?.date)
          .add(30, "minutes")
          .format("HH[h]mm")}`}</PhText>

        {item?.status == "pending_reschedule" ? (
          <>
            <PhText
              paragraph
              style={{ marginTop: 10, marginBottom: measures.ySpace }}
            >
              Infelizmente o horário que você agendou não está mais disponivel.
              Deseja remarcar?
            </PhText>
            <PhButton
              onPress={handleReschedule}
              noMargin
              bgColor={colors.warning}
            >
              Reagendar
            </PhButton>
          </>
        ) : null}

        <PhDivider style={styles.divider} />

        {item?.status == "scheduled" ? (
          <>
            <PhText header style={{ marginBottom: 10 }}>
              Link de acesso
            </PhText>
            <PhText paragraph style={{ marginBottom: 10 }}>
              Para iniciar a conversa basta você clicar no link que nosso
              especialista criou abaixo:
            </PhText>
            {item?.call_link ? (
              <PhLink onPress={handleGoToCallLink}>{item?.call_link}</PhLink>
            ) : (
              <PhText subtitle style={{ color: colors.dark50 }}>
                Link da consulta em breve
              </PhText>
            )}
            <PhDivider style={styles.divider} />
          </>
        ) : null}

        {item?.status == "concluded" ? (
          <>
            <PhText header style={{ marginBottom: 10 }}>
              Avaliação do especialista
            </PhText>
            <PhText paragraph style={{ marginBottom: 10 }}>
              como você avalia sua consulta?
            </PhText>
            <PhRow>
              <PhVotingStars
                value={item?.rating}
                disabled={item?.rating ? true : false}
                onPress={(rate) => setRating(rate)}
              />
              {rating && !item?.rating ? (
                <PhLink onPress={handleRateAppointment}>
                  Enviar avaliação
                </PhLink>
              ) : null}
              {item?.rating ? (
                <PhText subtitle style={{ color: colors.dark50 }}>
                  Enviada
                </PhText>
              ) : null}
            </PhRow>

            <PhDivider style={styles.divider} />

            <PhText header style={{ marginBottom: 10 }}>
              Precisa de ajuda?
            </PhText>
            {item?.feedback ? (
              <PhText paragraph>{item?.feedback}</PhText>
            ) : (
              <PhLink onPress={() => handleOpenBottomSheet("app_team")}>
                Falar com o time Bluu
              </PhLink>
            )}
          </>
        ) : null}

        {item?.status == "canceled" && item?.cancel_reason ? (
          <>
            <PhText header style={{ marginBottom: 10 }}>
              Motivo do cancelamento
            </PhText>
            <PhText paragraph style={{ marginBottom: 10 }}>
              {item?.cancel_reason}
            </PhText>
          </>
        ) : null}
      </View>

      <RBSheet
        animationType={"fade"}
        ref={refRBSheet}
        height={measures.screenHeight / 2}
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
        <PhText header style={{ marginHorizontal: measures.xSpace }}>
          {bottomSheetOptions?.title}
        </PhText>

        <PhScrollView>
          <PhTextInput
            required
            multiline
            border={false}
            containerStyle={{ marginBottom: 0 }}
            placeholder={bottomSheetOptions?.inputPlaceholder}
            value={bottomSheetOptions?.value}
            labelTitle={bottomSheetOptions?.inputLabel}
            onChangeText={(text) =>
              setBottomSheetOptions((o) => ({ ...o, value: text }))
            }
          />
        </PhScrollView>

        <PhDivider />

        <PhButton
          onPress={() =>
            bottomSheetOptions?.btnAction(bottomSheetOptions?.value)
          }
          disabled={!bottomSheetOptions?.value}
          bgColor={colors.danger}
          containerStyle={{
            marginBottom: measures.bottomSpace,
            marginTop: measures.xSpace,
          }}
        >
          {bottomSheetOptions?.btnLabel}
        </PhButton>
      </RBSheet>
    </PhScrollView>
  );
}

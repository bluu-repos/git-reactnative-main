import { FontAwesome5 } from "@expo/vector-icons";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { DeviceEventEmitter, Image, Pressable, View } from "react-native";
import { useSelector } from "react-redux";
import PremiumBanner from "../../components/PremiumBanner";
import UserAsGuest from "../../components/UserAsGuest";
import environment from "../../environment";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhDivider } from "../../phTemplates/components";
import {
  PhLoadingContainer,
  PhRow,
  PhScrollView,
} from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import { HelperService } from "../../services/HelperService";
import { MissionsService } from "../../services/MissionsService";
import UserInfoService from "../../services/UserInfoService";
import UserService from "../../services/UserService";
import { PetsService } from "../../services/PetsService";

export default function MyPetScreen(props) {
  const screenTitle = "Meu pet";

  const helper = new HelperService();
  const missionsService = new MissionsService();
  const userInfoService = new UserInfoService();
  const userService = new UserService();

  const session = useSelector((state) => state.SessionReducer);

  const isPremiumAccount = session?.isPremiumAccount;

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [completedMissionsCount, setcompletedMissionsCount] = useState();

  const pillars = [
    "behavior",
    "health",
    "nutrition",
    "hygiene",
    // 'vaccination',
  ];

  const profileItems = [
    {
      key: "type",
      label: "Tipo",
      value:
        PetsService.PET_TYPE_LABELS[
          `${session?.pet?.type}.${session?.pet?.gender}`
        ],
    },
    {
      key: "birthday",
      label: "Nascimento",
      value: moment(session?.pet?.birthday).format("DD/MM/YYYY"),
    },
    {
      key: "breed",
      label: "Raça",
      value: session?.pet?.breed,
    },
    {
      key: "weight",
      label: "Peso",
      value: `${String(session?.pet?.weight).replace(".", ",")}kg`,
    },
  ];

  const medicalRecords = [
    // {
    // ONHOLD: Comentar esse item de histórico, ordem do Brunão, deixar on hold
    // key: 'attendance_history',
    // value: 'Histórico de atendimento',
    // premium: true
    // },
    {
      key: "pets_health",
      value: "Exames e RPVAR",
      premium: true,
    },
    // {
    //     key: 'vaccination',
    //     value: 'Vacinas',
    //     premium: false
    // },
  ];

  useEffect(() => {
    if (session && session?.pet) {
      setLoading(true);
      getMissionsSummary();
    }
  }, []);

  const getMissionsSummary = async () => {
    try {
      let res = await missionsService.summary({ pet_id: session?.pet?.id });
      setcompletedMissionsCount(res.data.count.done);
    } catch (error) {
      console.log("ERRO NO GET MISSIONS SUMMARY NO MY PET SCREEN", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refresh = () => {
    if (session && session?.pet) {
      setRefreshing(true);
      getMissionsSummary();
    }
  };

  const handleRegisterMyPet = () => {
    if (!session?.pet) {
      props.navigation.navigate("LooseScreens", { screen: "RegisterMyPet" });
    }
  };

  const handleSeeFullProfile = () => {
    props.navigation.navigate("MyPetDetail");
  };

  const handleGoToPendingVaccines = () => {
    props.navigation.navigate("Vaccines");
  };

  const handleMedicalRecordClicked = (item) => {
    console.log("KEY", JSON.stringify(item, null, 4));
    switch (item?.key) {
      case "attendance_history":
        if (!userService.userNeedsSubscription()) {
        }
        break;
      case "pets_health":
        if (!userService.userNeedsSubscription()) {
          props.navigation.navigate("LooseScreens", { screen: "PetHealth" });
        }
        break;
      case "vaccination":
        // TODO: Testar isso
        DeviceEventEmitter.emit("changeMissionsScreenTab", {
          tab: "for_my_pet",
        });
        userInfoService.updateMissionsPillarsFilters(["vaccination"]);
        props.navigation.navigate("MissionsTab");
        break;
    }
  };

  const handleGoToCompletedMissions = (item) => {
    // TODO: Testar isso
    DeviceEventEmitter.emit("changeMissionsScreenTab", { tab: "for_my_pet" });
    userInfoService.updateMissionsPillarsFilters([item]);
    props.navigation.navigate("MissionsTab");
  };

  const Header = () => (
    <PhText pagetitle style={{ marginLeft: 20, marginBottom: measures.ySpace }}>
      {screenTitle}
    </PhText>
  );

  return (
    <PhScrollView
      {...props}
      scrollViewProps={{ scrollEnabled: session ? true : false }}
      setHeaderOptions={{ headerLeft: null }}
      loading={loading}
      refreshing={refreshing}
      screenTitle={screenTitle}
      onRefresh={refresh}
    >
      {/* HEADER */}
      <Header />

      {session ? (
        <>
          {/* PREMIUM BANNER */}
          {session && !isPremiumAccount ? (
            <PremiumBanner containerStyle={{ marginBottom: measures.ySpace }} />
          ) : null}

          {/* PET'S PICTURE, NAME AND AGE */}
          <Pressable onPress={handleRegisterMyPet}>
            <PhRow
              noFlex
              justifyStart
              style={{
                borderWidth: 2,
                borderColor: colors.BORDER_COLOR,
                borderRadius: 20,
                padding: measures.xSpace,
                marginHorizontal: measures.xSpace,
                marginBottom: measures.ySpace,
              }}
            >
              {session?.pet ? (
                <>
                  {session?.pet?.picture ? (
                    <Image
                      source={{
                        uri: environment.baseImgUrl + session?.pet?.picture,
                      }}
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: 29,
                        marginRight: 10,
                      }}
                    />
                  ) : (
                    <Image
                      source={require("../../assets/img/my_pet_placeholder.png")}
                      style={{
                        width: 58,
                        height: 58,
                        borderRadius: 29,
                        marginRight: 10,
                      }}
                    />
                  )}
                  <View style={{ flex: 1 }}>
                    <PhRow justifyStart>
                      <PhText pagesubtitle style={{ marginRight: 5 }}>
                        {session?.pet?.name}
                      </PhText>
                      {!isPremiumAccount ? (
                        <Image
                          source={require("../../assets/img/crown_icon.png")}
                        />
                      ) : null}
                    </PhRow>
                    <PhText paragraph>
                      {helper.getPetAge(session?.pet?.birthday)}
                    </PhText>
                  </View>
                </>
              ) : (
                <>
                  <Image
                    source={require("../../assets/img/register_my_pet_2.png")}
                    style={{ marginRight: 10 }}
                  />
                  <PhText action onPress={handleRegisterMyPet}>
                    Cadastrar meu pet
                  </PhText>
                </>
              )}

              <Image />
            </PhRow>
          </Pressable>

          {/* VACCINES */}
          <Pressable onPress={handleGoToPendingVaccines}>
            <PhRow
              noFlex
              justifyStart
              style={{
                borderWidth: 2,
                borderColor: colors.BORDER_COLOR,
                borderRadius: 20,
                padding: measures.xSpace,
                marginHorizontal: measures.xSpace,
                marginBottom: measures.ySpace,
              }}
            >
              <Image
                source={require("../../assets/img/vaccine_icon_background_2.png")}
                style={{ width: 58, height: 58, marginRight: 10 }}
              />
              <View style={{ flex: 1 }}>
                <PhRow justifyStart>
                  <PhText
                    subtitle
                    style={{ marginRight: 5 }}
                  >{`Carteira de vacinação`}</PhText>
                </PhRow>
                <PhText paragraph>{`Ver vacinas pendentes`}</PhText>
              </View>
              <FontAwesome5
                name={"chevron-right"}
                size={15}
                color={colors.dark25}
              />
            </PhRow>
          </Pressable>

          {/* COMPLETED MISSIONS */}
          {session?.subsType == "full" ? (
            <>
              <PhDivider />
              <View style={{ paddingHorizontal: measures.xSpace }}>
                {loading ? (
                  <PhLoadingContainer />
                ) : (
                  pillars.map((elem, index) => (
                    <Pressable
                      key={index}
                      onPress={() => handleGoToCompletedMissions(elem)}
                    >
                      <PhRow
                        justifyStart
                        style={{
                          paddingVertical: measures.ySpace,
                          borderBottomWidth:
                            index + 1 == pillars.length ? 0 : 2,
                          borderColor: colors.BORDER_COLOR,
                        }}
                      >
                        <Image
                          source={helper.getPillarIcon(elem)}
                          style={{ marginRight: 10 }}
                        />
                        <View style={{ flex: 1 }}>
                          <PhText subtitle>
                            {helper.getPillarLabel(elem)}
                          </PhText>
                          {completedMissionsCount &&
                          completedMissionsCount[elem] ? (
                            completedMissionsCount[elem] == 1 ? (
                              <PhText
                                paragraph
                              >{`${completedMissionsCount[elem]} missão realizada`}</PhText>
                            ) : (
                              <PhText
                                paragraph
                              >{`${completedMissionsCount[elem]} missões realizadas`}</PhText>
                            )
                          ) : (
                            <PhText paragraph>{`0 missões realizadas`}</PhText>
                          )}
                        </View>
                        <FontAwesome5
                          name={"chevron-right"}
                          size={15}
                          color={colors.dark25}
                        />
                      </PhRow>
                    </Pressable>
                  ))
                )}
              </View>
            </>
          ) : null}

          {session?.pet ? (
            <>
              <PhDivider style={{ marginBottom: measures.ySpace }} />
              {/* PROFILE */}
              <View style={{ paddingHorizontal: measures.xSpace }}>
                <PhText header>{`Perfil ${
                  session?.pet?.gender == "male" ? "do" : "da"
                } ${session?.pet?.name}`}</PhText>
                {profileItems.map((elem, index) => (
                  <PhRow
                    noFlex
                    key={index}
                    style={{
                      paddingVertical: measures.ySpace,
                      borderBottomWidth: 2,
                      borderColor: colors.BORDER_COLOR,
                    }}
                  >
                    <PhText paragraph>{elem.label}</PhText>
                    <PhText
                      subtitle
                      style={{
                        width: measures.screenWidth - 140,
                        textAlign: "right",
                      }}
                    >
                      {elem.value}
                    </PhText>
                  </PhRow>
                ))}
                <Pressable onPress={handleSeeFullProfile}>
                  <PhRow style={{ paddingVertical: measures.ySpace }}>
                    <PhText action>Ver perfil completo</PhText>
                    <FontAwesome5
                      name={"chevron-right"}
                      size={15}
                      color={colors.primary}
                    />
                  </PhRow>
                </Pressable>
              </View>

              <PhDivider style={{ marginBottom: measures.ySpace }} />

              {/* MEDICAL RECORD */}
              <View style={{ paddingHorizontal: measures.xSpace }}>
                <PhText header>Prontuário</PhText>
                {medicalRecords.map((elem, index) => (
                  <Pressable
                    key={index}
                    onPress={() => handleMedicalRecordClicked(elem)}
                  >
                    <PhRow
                      style={{
                        paddingVertical: measures.ySpace,
                        borderBottomWidth:
                          index + 1 == medicalRecords.length ? 0 : 2,
                        borderColor: colors.BORDER_COLOR,
                      }}
                    >
                      <PhRow justifyStart noFlex>
                        <PhText paragraph style={{ marginRight: 5 }}>
                          {elem.value}
                        </PhText>
                        {elem.premium && !isPremiumAccount ? (
                          <Image
                            source={require("../../assets/img/crown_icon.png")}
                          />
                        ) : null}
                      </PhRow>
                      <FontAwesome5
                        name={"chevron-right"}
                        size={15}
                        color={colors.dark50}
                      />
                    </PhRow>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
        </>
      ) : (
        <UserAsGuest screen={"my_pet"} />
      )}
    </PhScrollView>
  );
}

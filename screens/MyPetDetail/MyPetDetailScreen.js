import { View, Text } from "react-native";
import React from "react";
import { useSelector } from "react-redux";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhDivider } from "../../phTemplates/components";
import moment from "moment";
import { PhLink } from "../../phTemplates/buttons";
import { HelperService } from "../../services/HelperService";
import { PetsService } from "../../services/PetsService";

export default function MyPetDetailScreen(props) {
  const screenTitle = "Perfil completo";
  const session = useSelector((state) => state.SessionReducer);
  const helper = new HelperService();

  const profileItems = [
    {
      key: "type",
      label: "Tipo",
      value:
        PetsService.PET_TYPE_LABELS[
          `${session?.pet?.type}.${session?.type?.gender}`
        ],
    },
    {
      key: "name",
      label: "Nome",
      value: session?.pet?.name,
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
    {
      key: "size",
      label: "Porte",
      value: helper.getSizeLabel(session?.pet?.size),
    },
    {
      key: "gender",
      label: "Sexo",
      value: session?.pet?.gender == "male" ? "Macho" : "Fêmea",
    },
    {
      key: "fur",
      label: "Pelagem",
      value: helper.getFurLabel(session?.pet?.fur),
    },
    {
      key: "castration",
      label: "Castrado",
      value: session?.pet?.castration ? "Sim" : "Não",
    },
    {
      key: "pedigree",
      label: "Pedigree",
      value: session?.pet?.pedigree ? "Sim" : "Não",
    },
  ];

  const handleEditPetProfile = () => {
    props.navigation.navigate("LooseScreens", { screen: "RegisterPetPicture" });
  };

  return (
    <PhScrollView
      {...props}
      screenTitle={screenTitle}
      setHeaderOptions={{
        headerRight: () => (
          <PhLink
            onPress={handleEditPetProfile}
            containerStyle={{ paddingHorizontal: measures.ySpace }}
          >
            Editar
          </PhLink>
        ),
      }}
    >
      {/* HEADER */}
      <PhText pagesubtitle style={{ marginHorizontal: measures.ySpace }}>
        {screenTitle}
      </PhText>

      {/* PROFILE ITEMS */}
      <View style={{ marginHorizontal: measures.ySpace }}>
        {profileItems.map((elem, index) => (
          <PhRow
            key={index}
            style={{
              paddingVertical: measures.ySpace,
              borderBottomWidth: index + 1 == profileItems.length ? 0 : 2,
              borderColor: colors.BORDER_COLOR,
            }}
          >
            <PhText paragraph>{elem.label}</PhText>
            <PhText
              subtitle
              style={{ width: measures.screenWidth - 140, textAlign: "right" }}
            >
              {elem.value}
            </PhText>
          </PhRow>
        ))}
      </View>

      <PhDivider style={{ marginBottom: measures.ySpace }} />

      {/* DESCRIPTION */}
      <View
        style={{
          marginHorizontal: measures.ySpace,
          marginBottom: measures.bottomSpace,
        }}
      >
        <PhText header style={{ marginBottom: measures.ySpace }}>
          Descrição do pet
        </PhText>
        <PhText paragraph>{session?.pet?.description}</PhText>
      </View>
    </PhScrollView>
  );
}

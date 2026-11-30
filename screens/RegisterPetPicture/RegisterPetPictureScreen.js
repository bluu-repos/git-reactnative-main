import React, { useState } from "react";
import { Image, Pressable } from "react-native";
import { useSelector } from "react-redux";
import environment from "../../environment";
import { PhButton } from "../../phTemplates/buttons";
import {
  PhCameraContainer,
  PhCenter,
  PhSafeAreaContainer,
} from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";

export default function RegisterPetPictureScreen(props) {
  const screenTitle = "Adicionar foto de perfil do seu Pet?";

  const session = useSelector((state) => state.SessionReducer);

  const [petPicture, setPetPicture] = useState(null);

  var cameraRef = React.useRef();

  const handleChoosePhoto = () => {
    cameraRef.current.openSheet();
  };

  const handleNext = async () => {
    props.navigation.navigate("RegisterPetType", {
      petRegisterForm: { picture: petPicture },
    });
  };

  const handleJump = () => {
    props.navigation.navigate("RegisterPetType", { petRegisterForm: {} });
  };

  return (
    <PhSafeAreaContainer>
      <PhCameraContainer
        ref={cameraRef}
        onImageInfoReturned={(image) => setPetPicture(image)}
      />
      <PhText
        pagesubtitle
        style={{
          marginHorizontal: measures.xSpace,
          marginTop: measures.ySpace,
        }}
      >
        {screenTitle}
      </PhText>
      <PhCenter>
        {
          // petPicture ?
          <Pressable
            onPress={handleChoosePhoto}
            style={{ justifyContent: "center", alignItems: "center" }}
          >
            {petPicture ? (
              <Image
                source={{ uri: petPicture.uri }}
                style={{
                  height: 150,
                  width: 150,
                  borderRadius: 100,
                  resizeMode: "contain",
                  marginBottom: measures.ySpace,
                }}
              />
            ) : session?.pet?.picture ? (
              <Image
                source={{
                  uri: `${environment.baseImgUrl}${session?.pet?.picture}`,
                }}
                resizeMode="contain"
                style={{
                  marginBottom: measures.ySpace,
                  width: 150,
                  height: 150,
                  borderRadius: 100,
                }}
              />
            ) : (
              <Image
                source={require("../../assets/img/register_pet_picture.png")}
                style={{ marginBottom: measures.ySpace }}
              />
            )}
            <PhText subtitle style={{ color: colors.primary }}>
              {session?.pet ? "Alterar foto" : "Adicionar uma foto"}
            </PhText>
            {/* <PhText subtitle style={{ color: colors.primary }}>{'Alterar foto'}</PhText> */}
            <Image
              source={require("../../assets/img/plus_circle_icon.png")}
              style={{
                position: "absolute",
                bottom: measures.ySpace * 2,
                right: 0,
              }}
            />
          </Pressable>
          // :
          // <Pressable onPress={() => handleChoosePhoto()} style={{ justifyContent: 'center', alignItems: 'center' }} >
          //     {
          //         session?.pet?.picture ?
          //             <Image source={{ uri: `${environment.baseImgUrl}${session?.pet?.picture}` }} resizeMode="contain" style={{ marginBottom: measures.ySpace, width: 150, height: 150, borderRadius: 100 }} />
          //             :
          //             <Image source={require('../../assets/img/register_pet_picture.png')} style={{ marginBottom: measures.ySpace }} />
          //     }
          //     <PhText subtitle style={{ color: colors.primary }}>{isEditing ? 'Alterar foto' : 'Adicionar uma foto'}</PhText>
          //     <Image source={require('../../assets/img/plus_circle_icon.png')} style={{ position: 'absolute', bottom: measures.ySpace * 2, right: 0 }} />
          // </Pressable>
        }
      </PhCenter>
      <PhButton
        link
        onPress={handleJump}
        textStyle={{ marginBottom: measures.ySpace }}
      >
        {session?.pet?.picture ? "Manter foto" : "Continuar sem foto"}
      </PhButton>
      <PhButton
        gradient
        onPress={handleNext}
        disabled={!petPicture}
        containerStyle={{ marginBottom: measures.bottomSpace }}
      >
        {"Continuar"}
      </PhButton>
    </PhSafeAreaContainer>
  );
}

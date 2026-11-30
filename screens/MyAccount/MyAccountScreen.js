import { CommonActions } from "@react-navigation/native";
import React, { useRef } from "react";
import RBSheet from "react-native-raw-bottom-sheet";
import { useSelector } from "react-redux";
import { PhButton, PhLink } from "../../phTemplates/buttons";
import { PhScrollView } from "../../phTemplates/containers";
import { PhTextInput, PhTextInputMask } from "../../phTemplates/inputs";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import SessionService from "../../services/SessionService";
import UserService from "../../services/UserService";

export default function MyAccountScreen(props) {
  const screenTitle = "Minha conta";

  const session = useSelector((state) => state.SessionReducer);

  const refRBSheet = useRef();

  const userService = new UserService();
  const sessionService = new SessionService();

  const canDeactivate = !session?.isPremiumAccount;

  const handleDeactivate = async () => {
    try {
      let res = await userService.delete(session?.id);
      if (res.status) {
        sessionService.clearSession();
        refRBSheet.current.close();
        setTimeout(() => {
          props.navigation.dispatch(
            CommonActions.reset({
              index: 1,
              routes: [{ name: "WelcomeStack" }],
            })
          );
          // props.navigation.navigate('WelcomeStack')
        }, 250);
      }
    } catch (error) {
      console.log("ERRO NO HANDLE DEACTIVATE NA MY ACCOUNT SCREEN", error);
    }
  };

  return (
    <>
      <PhScrollView {...props} screenTitle={screenTitle}>
        <PhText
          pagesubtitle
          style={{ paddingLeft: measures.xSpace, marginTop: measures.ySpace }}
        >
          {screenTitle}
        </PhText>
        <PhTextInput value={session?.name} editable={false} labelTitle="Nome" />
        <PhTextInput
          value={session?.email}
          editable={false}
          labelTitle="Email"
        />
        {session?.phone ? (
          <PhTextInputMask
            type={"cel-phone"}
            value={session?.phone}
            editable={false}
            labelTitle="Telefone"
          />
        ) : null}
        <PhLink
          containerStyle={{
            marginTop: measures.ySpace,
            marginLeft: measures.xSpace,
          }}
          onPress={() => refRBSheet.current.open()}
        >
          Deletar minha conta
        </PhLink>
      </PhScrollView>
      <RBSheet
        animationType={"fade"}
        ref={refRBSheet}
        height={300}
        customStyles={{
          container: {
            borderTopRightRadius: 18,
            borderTopLeftRadius: 18,
            backgroundColor: colors.WHITE,
            paddingHorizontal: measures.xSpace,
            paddingTop: measures.ySpace,
          },
          draggableIcon: {
            backgroundColor: colors.DARK,
          },
        }}
      >
        <PhText header style={{ marginBottom: 10 }}>
          {canDeactivate
            ? `Tem certeza que deseja deletar sua conta?`
            : `Antes de deletar sua conta`}
        </PhText>
        <PhText paragraph style={{ marginBottom: 20, flex: 1 }}>
          {canDeactivate
            ? `Ao deletar sua conta, você irá perder acesso\nao aplicativo e todas as suas configurações.\nDeseja realmente deletar sua conta?`
            : `Para deletar sua conta, você deve primeiro\ncancelar sua assinatura.`}
        </PhText>
        <PhButton
          onPress={handleDeactivate}
          disabled={!canDeactivate}
          bgColor={colors.danger}
          containerStyle={{
            marginHorizontal: 0,
            marginBottom: measures.bottomSpace,
          }}
        >
          Deletar sua conta
        </PhButton>
      </RBSheet>
    </>
  );
}

import React, { useEffect, useState } from "react";
import { Image, Pressable } from "react-native";
import RenderHtml from "react-native-render-html";
import { measures } from "../../phTemplates/PhStyles";
import { PhButton } from "../../phTemplates/buttons";
import { PhDivider } from "../../phTemplates/components";
import { PhRow, PhScrollView } from "../../phTemplates/containers";
import { PhText } from "../../phTemplates/typography";
import { SettingsService } from "../../services/SettingsService";

export default function InvitationTosScreen(props) {
  const screenTitle = "Termos de uso";

  const [loading, setLoading] = useState(false);
  const [terms, setTerms] = useState();
  const [isSubmitting, setSubmitting] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const settingsService = new SettingsService();

  useEffect(() => {
    setLoading(true);
    getTerms();
  }, []);

  const handleContinue = async () => {
    try {
      setSubmitting(true);
      props.navigation.navigate("RegisterPix");
    } catch (error) {
      console.log("ERRO NO HANDLE DA InvitationTosScreen:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const getTerms = async () => {
    try {
      let res = await settingsService.show("invitation-tos");
      if (res.status) {
        setTerms(res.data.value);
      }
    } catch (error) {
      console.log({ error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PhScrollView
      {...props}
      screenTitle={screenTitle}
      loading={loading}
      style={{ paddingHorizontal: measures.xSpace }}
      outsideComponent={
        <>
          <PhDivider />
          <PhButton
            gradient
            onPress={handleContinue}
            disabled={!accepted}
            loading={isSubmitting}
            containerStyle={{
              marginBottom: measures.bottomSpace,
              marginTop: measures.ySpace,
            }}
          >
            Continuar
          </PhButton>
        </>
      }
    >
      <PhText pagetitle style={{ marginVertical: measures.ySpace }}>
        {screenTitle}
      </PhText>

      <RenderHtml
        contentWidth={measures.screenWidth}
        source={{
          html: terms,
        }}
      />

      <Pressable
        onPress={() => setAccepted(!accepted)}
        style={{ paddingBottom: measures.bottomSpace, marginTop: "auto" }}
      >
        <PhRow noFlex justifyStart>
          {accepted ? (
            <Image source={require("../../assets/img/checked_icon.png")} />
          ) : (
            <Image source={require("../../assets/img/unchecked_icon.png")} />
          )}
          <PhText paragraph style={{ marginLeft: 10 }}>
            Concordo e aceito o termos de uso.
          </PhText>
        </PhRow>
      </Pressable>
    </PhScrollView>
  );
}

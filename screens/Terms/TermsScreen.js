import React, { useEffect, useState } from "react";
import RenderHtml from "react-native-render-html";
import { PhScrollView } from "../../phTemplates/containers";
import { measures } from "../../phTemplates/PhStyles";
import { SettingsService } from "../../services/SettingsService";

export default function TermsScreen(props) {
  const settingsService = new SettingsService();
  const [loading, setLoading] = useState(false);
  const [terms, setTerms] = useState();
  const { type } = props.route.params;

  useEffect(() => {
    setLoading(true);
    getTerms();
  }, []);

  async function getTerms() {
    try {
      let res = await settingsService.show(type);
      if (res.status) {
        setTerms(res.data.value);
      }
    } catch (error) {
      console.log({ error });
    } finally {
      setLoading(false);
    }
  }

  return (
    <PhScrollView
      {...props}
      loading={loading}
      style={{ paddingHorizontal: measures.xSpace }}
    >
      <RenderHtml
        contentWidth={measures.screenWidth}
        source={{
          html: terms,
        }}
      />
    </PhScrollView>
  );
}

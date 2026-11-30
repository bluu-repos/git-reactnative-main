import { View, Text } from "react-native";
import React from "react";
import WebView from "react-native-webview";
import { PhSafeAreaContainer } from "../../phTemplates/containers";

export default function WebviewScreen(props) {
  const uri = props.route.params?.uri;
  return (
    <PhSafeAreaContainer>
      <WebView source={{ uri }} style={{ flex: 1 }} />
    </PhSafeAreaContainer>
  );
}

import React, { useEffect } from "react";
import WebView from "react-native-webview";
import { PhSafeAreaContainer } from "../../phTemplates/containers";

export default function AppointmentRoomScreen(props) {
  // DOC: https://docs.whereby.com/customizing-rooms/using-url-parameters
  const { callLink } = props.route.params;
  const params = `?floatSelf&minimal&lang=pt&skipMediaPermissionPrompt&chat=on&people=off`;

  // const url = `https://bluu.whereby.com/`;
  // const id = `bap_f095d333-c252-4883-96c1-490c1ccb9340`;
  //   useEffect(() => {
  //     props.navigation.setOptions({ headerShown: false });
  //   }, [props.navigation]);

  return (
    <PhSafeAreaContainer mode="default" style={{ backgroundColor: "#000" }}>
      <WebView
        startInLoadingState
        // source={{ uri: url + id + params }}
        source={{ uri: callLink + params }}
        mediaPlaybackRequiresUserAction={false}
        // iOS specific:
        allowsInlineMediaPlayback
        // Android specific:
        javaScriptEnabled
        domStorageEnabled
      />
    </PhSafeAreaContainer>
  );
}

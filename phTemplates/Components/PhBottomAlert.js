import React, { useEffect, useRef, useState } from "react";
import { DeviceEventEmitter, ScrollView } from "react-native";
import RBSheet from "react-native-raw-bottom-sheet";
import { PhButton } from "../buttons";
import { colors, measures } from "../PhStyles";
import { PhText } from "../typography";

const PhBottomAlert = (props) => {
  const [messageParams, setMessageParams] = useState(null);
  const refRBSheet = useRef();

  useEffect(() => {
    DeviceEventEmitter.addListener("alertMessage", (params) => {
      refRBSheet.current.open();
      setMessageParams(params);
    });
  }, []);

  //   useEffect(() => {
  //     if (messageParams) {
  //     }
  //   }, [messageParams]);

  const handleClose = () => {
    refRBSheet.current.close();
    clearTimeout();
  };

  return (
    <RBSheet
      ref={refRBSheet}
      animationType={"fade"}
      height={200}
      customStyles={{
        container: {
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          backgroundColor: colors.WHITE,
        },
      }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingVertical: measures.xSpace,
          alignItems: "center",
        }}
        style={{ padding: measures.xSpace }}
      >
        <PhText header>{messageParams?.title || "Erro"}</PhText>
        <PhText paragraph style={{ textAlign: "center" }}>
          {messageParams?.message || "Ocorreu um erro inesperado"}
        </PhText>
        <PhButton
          link
          onPress={handleClose}
          containerStyle={{ marginTop: measures.ySpace }}
        >
          {"Fechar"}
        </PhButton>
      </ScrollView>
    </RBSheet>
  );
};

export default PhBottomAlert;

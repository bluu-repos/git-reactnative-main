import { FontAwesome5 } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { colors, measures } from "../PhStyles";
import { PhText } from "../typography";

const PhTextInput = (props) => {
  const [textInput, setTextInput] = useState(null);
  const [secureText, setSecureText] = useState(props.secureTextEntry);
  const maxLength = props.multiline
    ? 140
    : props.secureTextEntry
    ? 20
    : props.keyboardType == "email-address"
    ? 35
    : props.maxLength;

  useEffect(() => {
    if (props.onRef != null) {
      props.onRef(textInput);
    }
  }, [props.onRef]);

  function onSubmitEditing() {
    props.onSubmitEditing();
  }
  const style = {
    inputStyle: {
      fontSize: 16,
      fontFamily: "BostonRegular400",
      color: colors.DARK,
      marginTop: 3,
      marginBottom: measures.ySpace - 5,
      marginRight: 40,
    },
    containerStyle: {
      paddingTop: measures.xSpace,
      marginHorizontal: measures.xSpace,
      width: "100%",
    },
    border: {
      borderBottomColor:
        props.fieldHasError && props.fieldHasError.show
          ? colors.ERROR_MESSAGE_COLOR
          : colors.BORDER_COLOR,
      borderBottomWidth: 1,
      marginHorizontal: measures.xSpace,
    },
    labelStyle: {
      color:
        props.fieldHasError && props.fieldHasError.show
          ? colors.ERROR_MESSAGE_COLOR
          : colors.DARK,
    },
  };

  function toggleSecureTextEntry() {
    setSecureText(!secureText);
  }

  return (
    <>
      <View style={{ ...style.containerStyle, ...props.containerStyle }}>
        {props.secureTextEntry ? (
          <TouchableOpacity
            onPress={() => toggleSecureTextEntry()}
            activeOpacity={0.8}
            style={{
              zIndex: 4,
              width: 50,
              height: 40,
              justifyContent: "center",
              alignItems: "center",
              position: "absolute",
              right: measures.xSpace + 5,
              bottom: measures.ySpace / 2,
            }}
          >
            <FontAwesome5
              name={secureText ? "eye-slash" : "eye"}
              size={18}
              color={colors.TEXT_DISABLED}
            />
          </TouchableOpacity>
        ) : null}
        {props.labelTitle && (
          <PhText label style={{ ...style.labelStyle }}>
            {props.labelTitle}
            {props.required && (
              <Text style={{ color: colors.ERROR_MESSAGE_COLOR }}> *</Text>
            )}
          </PhText>
        )}
        <TextInput
          // keyboardAppearance={'dark'}
          ref={(input) => setTextInput(input)}
          placeholderTextColor={colors.TEXT_PLACEHOLDER}
          style={{ ...style.inputStyle, ...props.inputStyle }}
          {...props}
          // maxLength={maxLength || 70}
          secureTextEntry={secureText}
          returnKeyType={props.keyboardType == "numeric" ? "done" : null}
          onSubmitEditing={props.onSubmitEditing && onSubmitEditing.bind(this)}
        />
      </View>
      {(props.border === undefined || props.border == true) && (
        <View style={{ ...style.border, ...props.customBorderStyle }}></View>
      )}
      {props.fieldHasError && props.fieldHasError.show && (
        <PhText
          caption
          style={{
            color: colors.ERROR_MESSAGE_COLOR,
            marginHorizontal: measures.xSpace,
            paddingTop: 5,
          }}
        >
          {props.fieldHasError.message}
        </PhText>
      )}
    </>
  );
};

export default PhTextInput;

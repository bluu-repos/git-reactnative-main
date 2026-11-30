import React from "react";
import { Animated, Text } from "react-native";
import { colors } from "../PhStyles";

const PhText = (props) => {
  let st = {};
  // ACTION
  if (props.action) {
    st = {
      fontSize: 16,
      fontFamily: "BostonBold700",
      color: colors.primary,
      lineHeight: 20.8,
    };
  }
  // MUTED
  if (props.muted) {
    st = {
      fontSize: 16,
      fontFamily: "BostonBold700",
      color: colors.dark50,
      lineHeight: 20.8,
    };
  }
  // CAPTION
  if (props.caption) {
    st = {
      fontSize: 10,
      fontFamily: "BostonBold700",
      lineHeight: 13,
    };
  }
  // HEADER
  if (props.header) {
    st = {
      fontSize: 20,
      fontFamily: "BostonBold700",
      lineHeight: 32,
    };
  }
  // LABEL
  if (props.label) {
    st = {
      fontSize: 12,
      fontFamily: "BostonBold700",
      lineHeight: 15.6,
    };
  }
  // PAGE MAIN TITLE / SECONDARY TITLE
  if (props.pagesubtitle) {
    st = {
      fontSize: 26,
      fontFamily: "BostonBold700",
      lineHeight: 33.8,
    };
  }
  // PAGE TITLE
  if (props.pagetitle) {
    st = {
      fontSize: 32,
      fontFamily: "BostonBold700",
      lineHeight: 41.6,
    };
  }
  // PARAGRAPH
  if (props.paragraph) {
    st = {
      fontSize: 16,
      fontFamily: "BostonRegular400",
      lineHeight: 24,
    };
  }
  // SUBTITLE
  if (props.subtitle) {
    st = {
      fontSize: 16,
      fontFamily: "BostonBold700",
      lineHeight: 24,
    };
  }
  const style = {
    color: colors.PRIMARY_TEXT,
    ...st,
    ...props.style,
  };
  return (
    <Animated.Text {...props} style={style}>
      {props.children}
    </Animated.Text>
  );
};
export default PhText;

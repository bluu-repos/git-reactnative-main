import { useScrollToTop } from "@react-navigation/native";
import Constants from "expo-constants";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from "react-native";
import { colors, measures, navOptions } from "../PhStyles";
import PhLoadingContainer from "./PhLoadingContainer";
import PhSafeAreaContainer from "./PhSafeAreaContainer";

/**
 * PhScrollView
 * @safeAreaProps -> mesmas props da PhSafeArea
 * @scrollViewProps -> mesmas props do ScrollView
 * @screenTitle -> mesmas props do ScrollView
 * @setHeaderOptions -> mais coisa pro setOptions da tela
 * @onRefresh -> funcao que executa quando da o pull to refresh
 * @loadingColor -> cor do loading no pull to refresh
 * @refreshing -> se é pra mostrar o indicator
 */

const PhScrollView = (props) => {
  const HEADER_HEIGHT = props.headerHeight || 0;
  const scrollY = useRef(new Animated.Value(0)).current;
  const hasAnimation =
    props.hasAnimation === undefined || props.hasAnimation == true;
  const keyboardVerticalOffset =
    props.keyboardVerticalOffset || measures.ySpace;
  const behavior = props.behavior || "padding";

  const styles = {
    headerContainer: {
      position: "absolute",
      right: 0,
      zIndex: 10,
      backgroundColor: colors.WHITE,
      left: 0,
      top: 0,
      height: HEADER_HEIGHT,
      // paddingBottom: measures.ySpace,
      // paddingHorizontal: measures.xSpace,
      transform: [
        {
          translateY: scrollY.interpolate({
            inputRange: [0, HEADER_HEIGHT],
            outputRange: [0, -HEADER_HEIGHT],
            extrapolate: "clamp",
          }),
        },
      ],
    },
  };

  let scrollViewRef = useRef();

  useScrollToTop(scrollViewRef);

  useLayoutEffect(() => {
    let isMounted = true;

    if (isMounted && props.navigation) {
      props.navigation.setOptions({
        title: props.screenTitle || null,
        headerTitleStyle: hasAnimation && {
          opacity: scrollY.interpolate({
            inputRange: [1, 30, 60],
            outputRange: [0, 0, 1],
            // useNativeDriver: true
          }),
          transform: [
            {
              translateY: scrollY.interpolate({
                inputRange: [1, 30, 60],
                outputRange: [25, 15, 0],
                extrapolate: "clamp",
                // useNativeDriver: true
              }),
            },
          ],
        },
        headerTitle: (e) => (
          <Animated.Text style={{ ...navOptions.headerTitleStyle, ...e.style }}>
            {e.children}
          </Animated.Text>
        ),
        ...props.setHeaderOptions,
      });
    }
    return () => {
      isMounted = false;
    };
  });

  return useMemo(() => (
    <PhSafeAreaContainer mode={"onlyHorizontal"} {...props.safeAreaProps}>
      {/*  <PhSafeAreaContainer {...props.safeAreaProps}> */}
      <KeyboardAvoidingView
        behavior={Platform.OS == "ios" ? behavior : null}
        keyboardVerticalOffset={
          Platform.OS == "ios"
            ? Constants.statusBarHeight + keyboardVerticalOffset
            : null
        }
        style={{ flex: 1 }}
      >
        {props.header && (
          <Animated.View
            style={{ ...styles.headerContainer, ...props.headerContainerStyle }}
          >
            {props.header}
          </Animated.View>
        )}
        {props.loading ? (
          <PhLoadingContainer />
        ) : (
          <Animated.ScrollView
            ref={scrollViewRef}
            keyboardShouldPersistTaps={"always"}
            keyboardDismissMode={"on-drag"}
            contentInset={{ top: HEADER_HEIGHT }}
            contentOffset={{
              x: 0,
              y: Platform.select({ android: 0, ios: -HEADER_HEIGHT }),
            }}
            style={{
              paddingTop: Platform.select({ android: HEADER_HEIGHT, ios: 0 }),
              ...props.style,
            }}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            contentContainerStyle={{ flexGrow: 1 }}
            // contentContainerStyle={{ paddingTop: measures.ySpace, flexGrow: 1 }}
            onScroll={Animated.event(
              [
                {
                  nativeEvent: {
                    contentOffset: {
                      y: scrollY,
                    },
                  },
                },
              ],
              {
                useNativeDriver: true,
              }
            )}
            refreshControl={
              props.onRefresh ? (
                <RefreshControl
                  tintColor={colors.primary}
                  refreshing={props.refreshing || false}
                  onRefresh={() => props.onRefresh()}
                />
              ) : null
            }
            {...props.scrollViewProps}
          >
            {props.children}
          </Animated.ScrollView>
        )}
        {props.outsideComponent}
      </KeyboardAvoidingView>
    </PhSafeAreaContainer>
  ));
};

export default PhScrollView;

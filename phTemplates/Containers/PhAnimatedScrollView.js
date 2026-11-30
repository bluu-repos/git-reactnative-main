import { FontAwesome5 } from '@expo/vector-icons';
import { useScrollToTop } from '@react-navigation/native';
import Constants from 'expo-constants';
import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, RefreshControl, StatusBar, TouchableOpacity } from 'react-native';
import { colors, measures, navOptions } from '../PhStyles';
import { PhText } from '../typography';
import PhLoadingContainer from './PhLoadingContainer';
import PhRow from './PhRow';
import PhSafeAreaContainer from './PhSafeAreaContainer';

/**
 * PhAnimatedScrollView
 * @safeAreaProps -> mesmas props da PhSafeArea
 * @scrollViewProps -> mesmas props do ScrollView
 * @screenTitle -> mesmas props do ScrollView
 * @setHeaderOptions -> mais coisa pro setOptions da tela
 * @onRefresh -> funcao que executa quando da o pull to refresh
 * @loadingColor -> cor do loading no pull to refresh
 * @refreshing -> se é pra mostrar o indicator
 * @customHeaderRight  -> objeto para o botão de ação da direita do navigator: { label: string, icon: string, onPress: function }
 */

const PhAnimatedScrollView = (props) => {
    const HEADER_HEIGHT = props.headerHeight || 0
    const scrollY = useRef(new Animated.Value(0)).current
    const statusBarRef = useRef()
    const [statusBarStyle, setStatusBarStyle] = useState('light-content')
    const keyboardVerticalOffset = props.keyboardVerticalOffset || 50
    const behavior = props.behavior || 'padding'

    const styles = {
        headerContainer: {
            position: 'absolute',
            right: 0,
            zIndex: 10,
            backgroundColor: colors.WHITE,
            left: 0,
            top: 0,
            height: HEADER_HEIGHT,
            transform: [{
                translateY: scrollY.interpolate({
                    inputRange: [0, HEADER_HEIGHT],
                    outputRange: [0, -HEADER_HEIGHT],
                    extrapolate: 'clamp'
                })
            }]
        },
        backButton: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingTop: measures.statusBarHeight + 20,
            justifyContent: 'space-between',
            paddingHorizontal: measures.xSpace,
            position: 'absolute',
            width: measures.screenWidth,
            zIndex: 99
        },
        textWhite: HEADER_HEIGHT && {
            opacity: scrollY.interpolate({
                inputRange: [0, HEADER_HEIGHT],
                outputRange: [1, 0]
            }),
        },
        textGray: HEADER_HEIGHT && {
            opacity: scrollY.interpolate({
                inputRange: [0, HEADER_HEIGHT],
                outputRange: [0, 1]
            }),
        }
    }

    let scrollViewRef = useRef()

    useScrollToTop(scrollViewRef)

    useLayoutEffect(() => {
        let isMounted = true;

        if (isMounted && props.navigation) {
            props.navigation.setOptions({ headerShown: false, ...props.setHeaderOptions })
        }

        return () => { isMounted = false };
    })

    CustomNavigatorActions = () => (
        <>
            <Animated.View style={{ ...styles.backButton, ...styles.textGray }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => props.navigation.goBack()}>
                    <FontAwesome5 name="chevron-circle-left" size={25} color={colors.BACK_BUTTON_COLOR} />
                </TouchableOpacity>
                {
                    props.customHeaderRight &&
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => props.customHeaderRight.onPress()}>
                        <PhRow>
                            <PhText subtitle style={{ color: colors.BACK_BUTTON_COLOR, marginRight: 5 }}>{props.customHeaderRight.label}</PhText>
                            <FontAwesome5 solid name={props.customHeaderRight.icon} size={16} color={colors.BACK_BUTTON_COLOR} />
                        </PhRow>
                    </TouchableOpacity>
                }
            </Animated.View>

            <Animated.View style={{ ...styles.backButton, ...styles.textWhite }}>
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => props.navigation.goBack()}>
                    <FontAwesome5 name="chevron-circle-left" size={25} color={colors.WHITE} />
                </TouchableOpacity>
                {
                    props.customHeaderRight &&
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => props.customHeaderRight.onPress()}>
                        <PhRow>
                            <PhText subtitle style={{ color: colors.WHITE, marginRight: 5 }}>{props.customHeaderRight.label}</PhText>
                            <FontAwesome5 solid name={props.customHeaderRight.icon} size={16} color={colors.WHITE} />
                        </PhRow>
                    </TouchableOpacity>
                }
            </Animated.View>
        </>
    )

    return useMemo(() => (
        <PhSafeAreaContainer mode="onlyHorizontal" {...props.safeAreaProps}>
            {/* StatusBar animada conforme scroll */}
            <StatusBar animated ref={statusBarRef} translucent backgroundColor={'transparent'} barStyle={statusBarStyle} />

            {/* Botões de ação do navigator */}
            <CustomNavigatorActions />

            {/* Container do navigator animado que aparece conforme scroll */}
            <Animated.View style={{
                backgroundColor: colors.WHITE,
                position: 'absolute',
                top: 0,
                width: measures.screenWidth,
                height: navOptions.headerStyle.height,
                opacity: scrollY.interpolate({
                    inputRange: [0, HEADER_HEIGHT],
                    outputRange: [0, 1]
                }),
                zIndex: 1,
                ...props.customNavigatorStyle
            }}></Animated.View>

            <KeyboardAvoidingView
                behavior={Platform.OS == 'ios' ? behavior : null}
                keyboardVerticalOffset={Platform.OS == 'ios' ? Constants.statusBarHeight + keyboardVerticalOffset : null}
                style={{ flex: 1 }}>
                {
                    props.header &&
                    <Animated.View style={{ ...styles.headerContainer, ...props.headerContainerStyle }}>
                        {props.header}
                    </Animated.View>
                }
                {props.loading ? <PhLoadingContainer /> :
                    <Animated.ScrollView
                        ref={scrollViewRef}
                        contentInset={{ top: HEADER_HEIGHT }}
                        contentOffset={{ x: 0, y: Platform.select({ android: 0, ios: -HEADER_HEIGHT }) }}
                        style={{ paddingTop: Platform.select({ android: HEADER_HEIGHT, ios: 0 }), ...props.style }}
                        showsHorizontalScrollIndicator={false}
                        showsVerticalScrollIndicator={false}
                        scrollEventThrottle={16}
                        contentContainerStyle={{ flexGrow: 1 }}
                        // contentContainerStyle={{ paddingTop: measures.ySpace, flexGrow: 1 }}
                        onScroll={
                            Animated.event([
                                {
                                    nativeEvent: {
                                        contentOffset: {
                                            y: scrollY
                                        }
                                    }
                                }
                            ],
                                {
                                    useNativeDriver: true,
                                    listener: e => {
                                        let y = e.nativeEvent.contentOffset.y
                                        setStatusBarStyle((y > HEADER_HEIGHT / 2) ? 'dark-content' : 'light-content')
                                    }
                                }
                            )
                        }
                        refreshControl={props.onRefresh ?
                            <RefreshControl
                                tintColor={colors.primary}
                                refreshing={props.refreshing || false}
                                onRefresh={() => props.onRefresh()}
                            /> : null
                        }
                        {...props.scrollViewProps}>
                        {props.children}
                    </Animated.ScrollView>
                }
                {props.componentOutScrollView}
            </KeyboardAvoidingView>
        </PhSafeAreaContainer >
    ))
}

export default PhAnimatedScrollView

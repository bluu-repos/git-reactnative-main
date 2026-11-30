import { FontAwesome5 } from '@expo/vector-icons';
import { useScrollToTop } from '@react-navigation/native';
import Constants from 'expo-constants';
import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, KeyboardAvoidingView, Platform, RefreshControl, StatusBar, TouchableOpacity } from 'react-native';
import { colors, measures, navOptions } from '../PhStyles';
import { PhText } from '../typography';
import PhLoadingContainer from './PhLoadingContainer';
import PhRow from './PhRow';
import PhSafeAreaContainer from './PhSafeAreaContainer';

/**
 * * PhAnimatedFlatList
 * @param {*} props 
 * @returns 
 * @safeAreaProps -> mesmas props da PhSafeArea
 * @flatListProps -> mesmas props da flatlist
 * @screenTitle -> mesmas props do ScrollView
 * @setHeaderOptions -> mais coisa pro setOptions da tela
 * @onRefreshList -> funcao que executa quando da o pull to refresh
 * @loadingColor -> cor do loading no pull to refresh
 * @refreshing -> se é pra mostrar o indicator
 * @headerHeight -> altura do header
 * @hasMore -> boolean pra saber se tem mais conteúdo pra carregar
 * @handleLoadMore -> função para trigar quando tiver o hasMore
 * @customHeaderRight  -> objeto para o botão de ação da direita do navigator: { label: string, icon: string, onPress: function }
 */

const PhAnimatedFlatList = (props) => {
    const HEADER_HEIGHT = props.headerHeight || 0
    const scrollY = useRef(new Animated.Value(0)).current
    const keyboardVerticalOffset = props.keyboardVerticalOffset || 50
    const [statusBarStyle, setStatusBarStyle] = useState('light-content')
    const statusBarRef = useRef()

    let flatListRef = useRef()

    useScrollToTop(flatListRef)

    useLayoutEffect(() => {
        let isMounted = true;
        if (isMounted && props.navigation) {
            props.navigation.setOptions({ headerShown: false, ...props.setHeaderOptions })
        }
        return () => { isMounted = false };
    }, [])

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
                behavior={Platform.OS == 'ios' ? 'padding' : null}
                keyboardVerticalOffset={Platform.OS == 'ios' ? Constants.statusBarHeight + keyboardVerticalOffset : null}
                style={{ flex: 1 }}>
                {
                    props.header &&
                    <Animated.View style={{ ...styles.headerContainer, ...props.headerContainerStyle }}>
                        {props.header}
                    </Animated.View>
                }
                {
                    props.loading ? <PhLoadingContainer containerStyle={{ marginTop: HEADER_HEIGHT }} /> :
                        <Animated.FlatList
                            ref={flatListRef}
                            contentInset={{ top: HEADER_HEIGHT }}
                            contentOffset={{ x: 0, y: Platform.select({ android: 0, ios: -HEADER_HEIGHT }) }}
                            style={{ paddingTop: Platform.select({ android: HEADER_HEIGHT, ios: 0 }), ...props.style }}
                            scrollEventThrottle={16}
                            refreshControl={props.onRefreshList ?
                                <RefreshControl
                                    tintColor={colors.primary}
                                    refreshing={props.refreshing || false}
                                    onRefresh={() => props.onRefreshList()}
                                    progressViewOffset={HEADER_HEIGHT}

                                /> : null
                            }
                            listFooterComponent={
                                props.loadingMore ? <ActivityIndicator style={{ marginBottom: 20 }} size={'large'} /> : null
                            }
                            onEndReached={() => props.hasMore ? props.handleLoadMore() : null}
                            onEndReachedThreshold={0.5}
                            {...props.flatListProps}
                            contentContainerStyle={{
                                flexGrow: 1,
                                paddingBottom: Platform.select({ android: props.length > 0 ? HEADER_HEIGHT : 0, ios: 0 }),
                                ...props.contentContainerStyle
                            }}
                            showsVerticalScrollIndicator={false}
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
                                        // Listener do scroll para alterar a cor da status bar
                                        listener: e => {
                                            let y = e.nativeEvent.contentOffset.y
                                            setStatusBarStyle((y > HEADER_HEIGHT / 2) ? 'dark-content' : 'light-content')
                                        }
                                    },
                                )
                            }
                        />
                }
                {props.children}
            </KeyboardAvoidingView>
        </PhSafeAreaContainer>
    ))

}

export default PhAnimatedFlatList

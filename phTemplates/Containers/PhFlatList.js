import { useScrollToTop } from '@react-navigation/native';
import Constants from 'expo-constants';
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Animated, KeyboardAvoidingView, Platform, RefreshControl } from 'react-native';
import { colors, measures, navOptions } from '../PhStyles';
import PhLoadingContainer from './PhLoadingContainer';
import PhSafeAreaContainer from './PhSafeAreaContainer';

/**
 * * PhFlatList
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
 * @hasAnimation -> boolean do screenTitle, se true ele aparece conforme scrolla, false pra deixar fixo
 * @hasMore -> boolean pra saber se tem mais conteúdo pra carregar
 * @handleLoadMore -> função para trigar quando tiver o hasMore
 */

const PhFlatList = (props) => {
    const HEADER_HEIGHT = props.headerHeight || 1
    const scrollY = useRef(new Animated.Value(0)).current
    const hasAnimation = props.hasAnimation === undefined || props.hasAnimation == true
    const keyboardVerticalOffset = props.keyboardVerticalOffset || measures.ySpace

    let flatListRef = useRef()

    useScrollToTop(flatListRef)

    useLayoutEffect(() => {
        let isMounted = true;
        if (isMounted && props.navigation) {
            props.navigation.setOptions(
                {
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
                                    extrapolate: 'clamp',
                                    // useNativeDriver: true
                                })
                            }
                        ]
                    },
                    headerTitle: (e) => <Animated.Text style={{ ...navOptions.headerTitleStyle, ...e.style }}>{e.children}</Animated.Text>,
                    ...props.setHeaderOptions
                })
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
            }],
            ...props.headerContainerStyle
        },
    }

    return useMemo(() => (
        <PhSafeAreaContainer mode={'onlyHorizontal'} {...props.safeAreaProps}>
            {/* <PhSafeAreaContainer {...props.safeAreaProps}> */}
            <KeyboardAvoidingView
                behavior={Platform.OS == 'ios' ? 'padding' : null}
                keyboardVerticalOffset={Platform.OS == 'ios' ? Constants.statusBarHeight + keyboardVerticalOffset : null}
                style={{ flex: 1 }}>
                {
                    props.header &&
                    <Animated.View style={{ ...styles.headerContainer }}>
                        {props.header}
                    </Animated.View>
                }
                {
                    props.loading ? <PhLoadingContainer containerStyle={{ marginTop: HEADER_HEIGHT }} /> :
                        <Animated.FlatList
                            ref={flatListRef}
                            keyboardShouldPersistTaps={'always'}
                            keyboardDismissMode={'on-drag'}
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

export default PhFlatList

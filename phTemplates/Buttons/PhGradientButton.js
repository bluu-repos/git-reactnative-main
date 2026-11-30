import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ActivityIndicator, Animated, TouchableOpacity, View } from 'react-native';
import { colors, measures } from '../PhStyles';
import { PhText } from '../typography';


const PhGradientButton = (props) => {
    const shakeAnimation = new Animated.Value(0)
    const style = {
        containerStyle: {
            backgroundColor: 'transparent',
            marginHorizontal: measures.xSpace,
            height: 47,
            justifyContent: 'center',
        },
        textStyle: {
            color: colors.WHITE,
            fontFamily: 'BostonBold700',
        },
        textContainer: {
            justifyContent: 'center',
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: props.noFlex ? measures.xSpace : 0
        },
        noFlex: {
            alignSelf: props.noFlex ? 'flex-start' : null
        }
    }

    return (
        <Animated.View style={{ transform: [{ translateX: shakeAnimation }], ...props.style, ...style.noFlex }}>
            <TouchableOpacity
                activeOpacity={props.containerStyle?.activeOpacity || 0.8}
                onPress={() => {
                    if (props.disabled) {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
                        // startShake()
                        props.onPressDisabled ? props.onPressDisabled() : null
                    } else {
                        props.onPress()
                    }
                }}
                style={{ ...style.containerStyle, ...props.containerStyle }}>
                {
                    <LinearGradient
                        locations={[0, 1]}
                        start={{ x: 0.0297, y: 0.5 }}
                        end={{ x: 2.832, y: 0.5 }}
                        colors={colors.primaryGradient}
                        style={{ position: 'absolute', borderRadius: props.borderRadius || measures.buttonRadius, width: '100%', height: '100%', opacity: props.disabled ? 0.25 : 1 }}
                    />
                }
                <View style={style.textContainer} >
                    {
                        props.loading ? <ActivityIndicator color={colors.WHITE} style={style.indicatorStyle} /> :
                            <>
                                {props.leftIcon}
                                <PhText action style={{ ...style.textStyle, ...props.textStyle }}>
                                    {props.children}
                                </PhText>
                                {props.rightIcon}
                            </>
                    }
                </View>
            </TouchableOpacity>
        </Animated.View>
    )
}

export default PhGradientButton






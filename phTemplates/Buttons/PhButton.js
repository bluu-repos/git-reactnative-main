import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ActivityIndicator, Animated, TouchableOpacity, View } from 'react-native';
import { colors, measures } from '../PhStyles';
import { PhText } from '../typography';

const PhButton = (props) => {
    const shakeAnimation = new Animated.Value(0)
    const bgColor = props.bgColor || colors.primary

    const getColor = () => {
        if (props.outline || props.link) {
            if (props.disabled && !props.loading) {
                // return colors.colors.BUTTON_BG_DISABLED
                return colors.dark50
            } else {
                return props.textColor || colors.primary
            }
        } else {
            return colors.WHITE
        }
    }

    const getBGColor = () => {
        if (props.outline || props.link || props.gradient) {
            return 'transparent'
        }

        if (props.disabled && !props.loading) {
            if (props.bgColor) {
                return `${props.bgColor}60`
                // return colors.dark25
            } else {
                return colors.BUTTON_BG_DISABLED
            }
        } else {
            return bgColor
        }
    }

    const style = {
        containerStyle: {
            height: 47,
            justifyContent: 'center',
            backgroundColor: getBGColor(),
            marginHorizontal: props.noMargin ? 0 : measures.xSpace,
            borderWidth: props.outline ? 1 : 0,
            borderColor: props.borderColor || getColor(),
            borderRadius: props.borderRadius || measures.buttonRadius,
        },
        textStyle: {
            fontFamily: 'BostonBold700',
            color: getColor(),
        },
        textContainer: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: props.noFlex || props.center ? measures.xSpace : 0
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
                        props.onPressDisabled ? props.onPressDisabled() : null
                    } else {
                        props.onPress()
                    }
                }}
                style={{ ...style.containerStyle, ...props.containerStyle }}>
                {
                    props.gradient ?
                        <LinearGradient
                            locations={[0, 1]}
                            start={measures.primaryGradientStart}
                            end={measures.primaryGradientEnd}
                            colors={colors.primaryGradient}
                            style={{
                                position: 'absolute',
                                borderRadius: props.borderRadius || measures.buttonRadius,
                                width: '100%',
                                height: '100%',
                                opacity: props.disabled && !props.loading ? 0.25 : 1
                            }}
                        />
                        : null
                }
                <View style={style.textContainer}>
                    {
                        props.loading ? <ActivityIndicator color={getColor()} style={style.indicatorStyle} /> :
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

export default PhButton
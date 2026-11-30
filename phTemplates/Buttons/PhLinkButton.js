import React from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { colors, measures } from '../PhStyles';
import { PhText } from '../typography';

const PhLinkButton = (props) => {

    const style = {
        indicatorStyle: {
            paddingBottom: 0,
            paddingTop: 0,
        },
        containerStyle: {
            borderRadius: measures.buttonRadius,
            backgroundColor: 'transparent',
            marginHorizontal: measures.xSpace,
            justifyContent: 'center',
            height: 47,
            borderWidth: props.outline ? 1 : 0,
            borderColor: colors.DARK,
            paddingHorizontal: props.noFlex ? measures.xSpace : 0,
            alignSelf: props.noFlex ? 'flex-start' : null
        },
        textStyle: {
            color: colors.primary,
        },
        textContainer: {
            justifyContent: 'center',
            flexDirection: 'row',
            alignItems: 'center'
        }
    }

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={props.onPress}
            style={{ ...style.containerStyle, ...props.containerStyle }}
            disabled={props.disabled} >
            <View style={{ ...style.textContainer, ...props.textContainerStyle }} >
                {
                    props.loading ? <ActivityIndicator color={colors.primary} style={style.indicatorStyle} /> :
                        <>
                            {props.leftIcon}
                            <PhText action style={{ ...style.textStyle, ...props.textStyle, ...(props.disabled && !props.loading && { color: colors.TEXT_DISABLED }) }} >
                                {props.children}
                            </PhText>
                            {props.rightIcon}
                        </>
                }

            </View>
        </TouchableOpacity >
    )
}

export default PhLinkButton




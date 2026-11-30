import { FontAwesome5 } from '@expo/vector-icons';
import React from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { colors, measures } from '../PhStyles';
import { PhText } from '../typography';

const PhSelectInput = (props) => {
    // console.log('value', props.value)
    const style = {
        inputStyle: {
            fontSize: 16,
            fontFamily: 'BostonRegular400',
            marginBottom: Platform.OS == 'android' ? -5 : null,
            marginTop: 2,
            color: colors.DARK,
            paddingBottom: measures.ySpace - 5,
            paddingRight: measures.xSpace
        },
        containerStyle: {
            marginHorizontal: measures.xSpace,
            flexDirection: 'row',
            alignItems: 'center',
            paddingTop: measures.xSpace
        },
        labelsContainer: {
            flex: 1,
        },
        labelStyle: {
            color: colors.DARK,
            ...props.labelStyle
        },
        border: {
            borderBottomColor: (props.fieldHasError && props.fieldHasError.show) ? colors.ERROR_MESSAGE_COLOR : colors.BORDER_COLOR,
            borderBottomWidth: 1,
            marginHorizontal: measures.xSpace,
        }
    }
    return (
        <>
            <TouchableOpacity activeOpacity={1} onPress={() => props.onPress()} style={{ ...style.containerStyle, ...props.containerStyle }} >
                <View style={style.labelsContainer} >
                    <PhText label style={{ ...style.labelStyle }}>
                        {props.labelTitle}
                        {props.required && <Text style={{ color: colors.ERROR_MESSAGE_COLOR }}> *</Text>}
                    </PhText>
                    <Text
                        placeholderTextColor={colors.TEXT_PLACEHOLDER}
                        style={style.inputStyle}
                        editable={false}
                        {...props} >
                        {!props.value && <Text style={{ color: colors.TEXT_PLACEHOLDER }} >{props.placeholder}</Text>}
                        {props.value && <Text>{props.value}</Text>}
                    </Text>
                </View>
                <FontAwesome5 name="chevron-right" color={colors.SELECT_INPUT_DETAIL} size={props.iconSize || 15} />
            </TouchableOpacity>

            {
                props.border !== false && <View style={style.border}></View>
            }
            {props.fieldHasError && props.fieldHasError.show &&
                <PhText caption style={{ color: colors.ERROR_MESSAGE_COLOR, marginHorizontal: measures.xSpace, paddingTop: 5 }}>{props.fieldHasError.message}</PhText>}
        </>

    )
}

export default PhSelectInput

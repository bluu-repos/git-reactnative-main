import React from 'react';
import { Animated, Platform, Text } from "react-native";
import { colors } from '../PhStyles';

const PhHeader = (props) => {

    const style = {
        fontSize: 20,
        fontFamily: 'BostonBold700',
        color: colors.PRIMARY_TEXT,
        lineHeight: 32
    }
    return (
        <Text style={{ ...style, ...props.style }} >
            {props.children}
        </Text>
    )
}

export default PhHeader







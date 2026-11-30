import React from 'react';
import { Animated, Platform, Text } from "react-native";
import { colors } from '../PhStyles';

const PhPageSubtitle = (props) => {

    const style = {
        fontSize: 26,
        fontFamily: 'BostonBold700',
        color: colors.PRIMARY_TEXT,
        lineHeight: 33.8
    }

    return (
        <Text style={{ ...style, ...props.style }} >{props.children}</Text>
    )
}

export default PhPageSubtitle







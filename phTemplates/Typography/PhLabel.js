import React from 'react';
import { Animated, Platform, Text } from "react-native";
import { colors } from '../PhStyles';

const PhLabel = (props) => {

    const style = {
        fontSize: 12,
        fontFamily: 'BostonBold700',
        color: colors.PRIMARY_TEXT,
        lineHeight: 15.6
    }

    return (
        <Text style={{ ...style, ...props.style }} >
            {props.children}
        </Text>
    )
}


export default PhLabel







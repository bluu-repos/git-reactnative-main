import React from 'react';
import { Animated, Platform, Text } from "react-native";
import { colors } from '../PhStyles';

const PhCaption = (props) => {

    const style = {
        fontSize: 10,
        fontFamily: 'BostonBold700',
        color: colors.PRIMARY_TEXT,
        lineHeight: 13
    }

    return (
        <Animated.Text style={{ ...style, ...props.style }} >
            {props.children}
        </Animated.Text>
    )
}

export default PhCaption







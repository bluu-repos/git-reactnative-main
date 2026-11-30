import React from 'react';
import { Text } from "react-native";
import { colors } from '../PhStyles';

const PhAction = (props) => {
    const style = {
        fontSize: 16,
        fontFamily: 'BostonBold700',
        color: colors.primary,
        lineHeight: 20.8
    }
    return (
        <Text style={{ ...style, ...props.style }}>
            {props.children}
        </Text>
    )
}

export default PhAction







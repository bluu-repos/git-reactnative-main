import React from 'react';
import { Text } from "react-native";
import { colors } from '../PhStyles';
const PhPageTitle = (props) => {

    const style = {
        fontSize: 32,
        fontFamily: 'BostonBold700',
        color: colors.PRIMARY_TEXT,
        lineHeight: 41.6
    }

    return (
        <Text style={{ ...style, ...props.style }} >
            {props.children}
        </Text>
    )
}

export default PhPageTitle
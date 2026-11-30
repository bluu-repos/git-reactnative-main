import React from 'react';
import { Platform, Text } from "react-native";
import { colors } from '../PhStyles';

const PhSubtitle = (props) => {
    const style = {
        fontSize: 16,
        fontFamily: 'BostonBold700',
        color: colors.PRIMARY_TEXT,
        lineHeight: 24
    }
    return (
        <Text {...props} style={{ ...style, ...props.style }}>
            {props.children}
        </Text>
    )
}

export default PhSubtitle







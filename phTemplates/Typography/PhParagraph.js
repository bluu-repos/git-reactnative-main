import React from 'react';
import { Platform, Text } from "react-native";
import { colors } from '../PhStyles';

const PhParagraph = (props) => {

    const style = {
        fontSize: 16,
        color: colors.PRIMARY_TEXT,
        fontFamily: 'BostonRegular400',
        lineHeight: 24
    }

    return (
        <Text style={{ ...style, ...props.style }}>
            {props.children}
        </Text>
    )
}

export default PhParagraph







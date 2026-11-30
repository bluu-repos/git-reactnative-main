import React from 'react';
import { View } from 'react-native';
import { colors } from '../PhStyles';

const PhDivider = (props) => {
    return <View style={{ height: 2, backgroundColor: colors.BORDER_COLOR, ...props.style }} ></View>
}
export default PhDivider

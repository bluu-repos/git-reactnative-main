import React from 'react';
import { View } from 'react-native';

const PhCenter = (props) => {
    const flex = props.noFlex ? null : props.style?.flex || 1
    const styles = {
        justifyContent: 'center',
        alignItems: 'center',
        ...props.style,
        flex: flex
    }
    return (
        <View style={styles} >
            {props.children}
        </View>
    )
}

export default PhCenter

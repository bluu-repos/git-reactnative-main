import React from 'react';
import { Pressable } from 'react-native';
import { colors } from '../PhStyles';
import { PhText } from '../typography';

const PhLink = (props) => {

    const styles = {
        container: {
            ...props.containerStyle
        },
        text: {
            color: props.disabled ? colors.dark50 : colors.primary,
            ...props.textStyle,
        }
    }

    return (
        <Pressable style={styles.container} onPress={props.onPress} disabled={props.disabled}>
            <PhText action style={styles.text}>{props.children}</PhText>
        </Pressable>
    )
}

export default PhLink




import React from 'react';
import { Switch, View } from 'react-native';
import { PhDivider } from '../components';
import { colors, measures } from '../PhStyles';
import { PhText } from '../typography';

function PhSwitchInput(props) {
    return (
        <View style={{ paddingHorizontal: measures.xSpace, paddingTop: measures.ySpace }}>
            <View style={{ paddingBottom: measures.ySpace }}>
                <PhText paragraph>{props.label}</PhText>
                <Switch
                    trackColor={{ false: colors.SWITCH_TRACK_COLOR, true: colors.SWITCH_PRIMARY_COLOR }}
                    thumbColor={colors.WHITE}
                    ios_backgroundColor={colors.SWITCH_DISABLED_COLOR}
                    {...props}
                />
            </View>
            {
                props.border === undefined || props.border === true ? <PhDivider /> : null
            }

        </View>
    )
}

export default PhSwitchInput

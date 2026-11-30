import MaskedView from '@react-native-community/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Text } from 'react-native';
import { colors, measures } from '../PhStyles';

const PhGradientText = (props) => {
    const confs = props?.confs || { colors: colors.primaryGradient, start: measures.primaryGradientStart, end: measures.primaryGradientEnd }

    return (
        <MaskedView
            maskElement={<Text {...props} />}
            style={{ alignItems: 'flex-start' }}>

            <LinearGradient
                colors={confs?.colors}
                start={confs?.start}
                end={confs?.end}>

                <Text {...props} style={{ opacity: 0, ...props.style }} />

            </LinearGradient>
        </MaskedView>
    )
}

export default PhGradientText
import { FontAwesome } from '@expo/vector-icons';
import React from 'react';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import { colors, measures } from '../PhStyles';
import { PhText } from '../typography';

const PhToast = React.forwardRef((props, ref) => {
    const styles = {
        container: {
            padding: 20,
            backgroundColor: colors.WHITE,
            marginHorizontal: measures.xSpace,
            width: measures.screenWidth - 40,
            borderWidth: 1,
            borderRadius: 20,
            borderColor: colors.dark10,
            shadowColor: colors.dark10,
            shadowOpacity: 1,
            shadowOffset: { height: 10 },
        }
    }

    const toastConfig = {
        success: (internalState) => (
            <View style={styles.container}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <FontAwesome name={'check-square'} color={colors.success} size={20} style={{ marginRight: 5 }} />
                    <PhText subtitle>
                        {internalState.text1}
                    </PhText>
                </View>
                <PhText paragraph>{internalState.text2}</PhText>
            </View>
        ),
        error: (internalState) => (
            <View style={{ height: 60, width: '100%' }}>
                <View style={{ flex: 1, justifyContent: 'center', borderRadius: 6, padding: measures.xSpace, marginHorizontal: 12, backgroundColor: colors.ERROR_ALERT_BG, }} >
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flex: 1 }}>
                        <View>
                            <PhText subtitle style={{ color: colors.WHITE }} >{internalState.text1}</PhText>
                            <PhText paragraph style={{ color: colors.WHITE }}>{internalState.text2}</PhText>
                        </View>
                        <FontAwesome name={'times-circle'} color={colors.WHITE} size={20} />
                    </View>
                </View>
            </View>
        ),
        connection: (internalState) => (
            <View style={{ height: 60, width: '100%' }}>
                <View style={{ flex: 1, justifyContent: 'center', borderRadius: 6, padding: measures.xSpace, marginHorizontal: 12, backgroundColor: colors.MESSAGE_ALERT_BG, }} >
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', flex: 1 }}>
                        <FontAwesome name={'exclamation-circle'} color={colors.WHITE} size={20} />
                        <View>
                            {/* <PhText subtitle style={{ color: colors.WHITE }} >{internalState.text1}</PhText> */}
                            <PhText paragraph style={{ color: colors.WHITE, marginLeft: 15 }}>{'Sem Conexão a internet'}</PhText>
                        </View>
                    </View>
                </View>
            </View>
        ),
        info: (internalState) => (
            <View style={styles.container}>
                <View style={{ flexDirection: 'row' }}>
                    <FontAwesome name={'check-circle'} color={colors.primary} size={20} style={{ marginRight: 5 }} />
                    <PhText subtitle style={{ color: colors.primary }} >
                        {internalState.text1}
                    </PhText>
                </View>
                <PhText paragraph>{internalState.text2}</PhText>
            </View>
        ),
        any_custom_type: () => { }
    };

    return (
        <>
            <Toast config={toastConfig} />
        </>

    )
})


export default PhToast
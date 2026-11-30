import { FontAwesome5 } from '@expo/vector-icons'
import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { PhSafeAreaContainer, PhScrollView } from '../../phTemplates/containers'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { SettingsService } from '../../services/SettingsService'

export default function AboutScreen(props) {
    const settingsService = new SettingsService()

    const screenTitle = 'Sobre o Bluu'

    const [item, setItem] = useState()

    useEffect(() => {
        // getItem()
    }, [])

    const getItem = async () => {
        try {
            let res = await settingsService.show('about')
            setItem(res.data.value)
        } catch (error) {
            console.log({ error })
        }
    }

    return (
        <PhScrollView {...props} screenTitle={screenTitle}>
            <View style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>
                <PhText pagesubtitle style={{ marginBottom: 10 }}>{screenTitle}</PhText>

                <PhText paragraph style={{ marginBottom: measures.xSpace }}>
                    {`Aplicativo que ajuda tutores a cuidarem da saúde preventiva de seus pets.\n\nTodo o projeto foi idealizado pelo Marcelo e Marcio com ajuda de dezenas de especialistas na área.`}
                </PhText>

                <PhText paragraph style={{ marginBottom: measures.xSpace }}>
                    Feito com <FontAwesome5 name="heart" color={colors.danger} solid /> pela Phurshell
                </PhText>
            </View>

            {/* MADE BY PHURSHELL IMAGE */}
            {/* <Image source={require('')} style={{ marginHorizontal: measures.xSpace }} /> */}
        </PhScrollView>
    )
}
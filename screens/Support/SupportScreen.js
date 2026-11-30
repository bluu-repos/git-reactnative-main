import React, { useEffect, useState } from 'react'
import { Linking, View } from 'react-native'
import { PhLink } from '../../phTemplates/buttons'
import { PhSafeAreaContainer } from '../../phTemplates/containers'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { SettingsService } from '../../services/SettingsService'

export default function SupportScreen() {
    const settingsService = new SettingsService()

    const [item, setItem] = useState()

    const contactEmail = 'contato@bluu.us'

    const handleEmailCliked = () => {
        Linking.openURL(`mailto:${contactEmail}`)
    }

    useEffect(() => {
        // getItem()
    }, [])

    const getItem = async () => {
        try {
            let res = await settingsService.show('support')
            setItem(res.data.value)
        } catch (error) {
            console.log({ error })
        }
    }

    return (
        <PhSafeAreaContainer>
            <View style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>
                <PhText pagesubtitle style={{ marginBottom: 10 }}>Precisa de ajuda?</PhText>

                <PhText paragraph style={{ marginBottom: measures.ySpace }}>Caso você precisa de ajuda com o aplicativo, estaremos a disposição para te ajudar no email abaixo:</PhText>
                <PhLink onPress={handleEmailCliked}>{contactEmail}</PhLink>
            </View>
        </PhSafeAreaContainer>
    )
}
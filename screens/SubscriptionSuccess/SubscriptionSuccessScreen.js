import { CommonActions } from '@react-navigation/native'
import React, { useEffect, useLayoutEffect } from 'react'
import { Image } from 'react-native'
import { PhButton } from '../../phTemplates/buttons'
import { PhCenter, PhSafeAreaContainer } from '../../phTemplates/containers'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'

export default function SubscriptionSuccessScreen(props) {
    useLayoutEffect(() => {
        props.navigation.setOptions({ headerShown: false })
    }, [])

    useEffect(() => {
        props.navigation.addListener('beforeRemove', (e) => {
            if (e.data.type === 'POP') {
                e.preventDefault();
                return
            }
        })
    }, [props.navigation])

    const handleConclude = () => {
        // new SessionService().saveSession(session)
        props.navigation.dispatch(
            CommonActions.reset({
                index: 1,
                routes: [
                    { name: 'TabsStack' }
                ]
            })
        )
    }

    return (
        <PhSafeAreaContainer>
            <PhCenter>
                <Image source={require('../../assets/img/subscription_success.png')} style={{ marginBottom: measures.ySpace }} />
                <PhText header>Assinatura premium realizada</PhText>
                <PhText paragraph style={{ textAlign: 'center', marginBottom: measures.ySpace }}>{`Agora você tem acesso livre a\ntodos dos os benefícios da bluu,\naproveite`}</PhText>
                <PhButton gradient textStyle={{ paddingHorizontal: measures.xSpace }} onPress={handleConclude}>Concluir</PhButton>
            </PhCenter>
        </PhSafeAreaContainer>
    )
}
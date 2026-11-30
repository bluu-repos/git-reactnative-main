import { CommonActions } from '@react-navigation/native'
import React, { useLayoutEffect, useState } from 'react'
import { Image, View } from 'react-native'
import { PhButton } from '../../phTemplates/buttons'
import { PhSafeAreaContainer } from '../../phTemplates/containers'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import SessionService from '../../services/SessionService'
import UserService from '../../services/UserService'

export default function RegisterSubscriptionScreen(props) {
    const userService = new UserService()
    const sessionService = new SessionService()
    const { userRegisterValues } = props?.route?.params
    const [loadingJump, setLoadingJump] = useState(false)
    const [loadingSubscribe, setLoadingSubscribe] = useState(false)

    useLayoutEffect(() => {
        props.navigation.setOptions({ headerShown: false })
    }, [])

    const handleRegister = async (jump) => {
        try {
            let session = sessionService.getSession()
            if (!session) {
                let res = await userService.create({ type: 'user', ...userRegisterValues })
                console.log({ res })
                if (res.status) {
                    sessionService.saveAuthToken(res.access_token)
                    await userService.syncUserWithApi(res.data?.id)
                    if (jump) {
                        if (res.data.email_verified_at) {
                            goHome()
                        } else {
                            props.navigation.navigate('EmailConfirmationStack')
                        }
                    } else {
                        props.navigation.navigate('ModalStack', { screen: 'PlanSubscription' })
                    }
                }
            } else {
                goHome()
            }
        } catch (error) {
            console.log('ERRO NO HANDLE JUMP NA REGISTER SUBSCRIPTION SCREEN', error)
        } finally {
            setLoadingJump(false)
            setLoadingSubscribe(false)
        }
    }

    const goHome = () => {
        props.navigation.dispatch(
            CommonActions.reset({
                index: 1,
                routes: [
                    { name: 'TabsStack' }
                ]
            })
        )
    }

    const handleSubscribe = () => {
        setLoadingSubscribe(true)
        handleRegister(false)
    }

    const handleJump = () => {
        setLoadingJump(true)
        handleRegister(true)
    }

    return (
        <PhSafeAreaContainer mode='default'>
            <View style={{ paddingHorizontal: measures.xSpace, marginTop: measures.ySpace }}>
                <Image source={require('../../assets/img/crown_icon_large.png')} style={{ marginBottom: measures.ySpace }} />
                <PhText pagesubtitle style={{ marginBottom: measures.ySpace }}>Quer atendimento dedicado para seu pet?</PhText>
                <PhText paragraph style={{ marginBottom: measures.ySpace + 10 }}>O membro premium tem dezenas de benefícios, missões personalizadas, além de um atendimento personalizado para seu pet.</PhText>
            </View>
            <PhButton
                gradient
                noFlex
                loading={loadingSubscribe}
                onPress={handleSubscribe}
                containerStyle={{ marginBottom: measures.ySpace }}>
                Sim, quero me tornar membro
            </PhButton>
            <PhButton
                outline
                noFlex
                loading={loadingJump}
                onPress={handleJump}>
                Pular
            </PhButton>
        </PhSafeAreaContainer>
    )
}
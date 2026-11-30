import { CommonActions } from '@react-navigation/native'
import React, { useEffect, useLayoutEffect } from 'react'
import { Image, View } from 'react-native'
import { useSelector } from 'react-redux'
import environment from '../../environment'
import { PhButton } from '../../phTemplates/buttons'
import { PhCenter, PhSafeAreaContainer } from '../../phTemplates/containers'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'

export default function RegisterPetSuccessScreen(props) {
    const session = useSelector(state => state.SessionReducer)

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
                <View>
                    {
                        session?.pet?.picture ?
                            <Image source={{ uri: environment.baseImgUrl + session?.pet?.picture }} resizeMode="contain" style={{ marginBottom: measures.ySpace, width: 150, height: 150, borderRadius: 100 }} />
                            :
                            <Image source={require('../../assets/img/register_pet_picture.png')} style={{ marginBottom: measures.ySpace }} />
                    }
                    <Image source={require('../../assets/img/success_circle_icon.png')} style={{ position: 'absolute', bottom: measures.ySpace, right: 0 }} />
                </View>
                <PhText header>Seu pet foi cadastrado!</PhText>
                <PhText paragraph style={{ textAlign: 'center', marginBottom: measures.ySpace }}>{`Acompanhe o desenvolvimento\nna tela de meu pet`}</PhText>
                <PhButton gradient textStyle={{ paddingHorizontal: measures.xSpace }} onPress={handleConclude}>Fechar</PhButton>
            </PhCenter>
        </PhSafeAreaContainer>
    )
}
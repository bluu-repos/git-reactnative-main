import React from 'react'
import { Image } from 'react-native'
import { PhButton } from '../phTemplates/buttons'
import { PhCenter } from '../phTemplates/containers'
import { measures } from '../phTemplates/PhStyles'
import { PhText } from '../phTemplates/typography'
import * as RootNavigation from '../routes/RootNavigation'

export default function UserAsGuest({ screen }) {
    const Icon = () => {
        switch (screen) {
            case 'more':
                return <Image source={require('../assets/img/user_as_guest_icon_3.png')} style={{ marginBottom: measures.ySpace }} />
            case 'my_pet':
                return <Image source={require('../assets/img/user_as_guest_icon_1.png')} style={{ marginBottom: measures.ySpace }} />
            case 'attendence':
                return <Image source={require('../assets/img/user_as_guest_icon_2.png')} style={{ marginBottom: measures.ySpace }} />
        }
    }

    return (
        <PhCenter>
            <Icon />
            <PhText header>Entre ou crie uma conta agora</PhText>
            <PhText paragraph style={{ textAlign: 'center', marginBottom: measures.ySpace }}>{`Você precisa da sua conta para\nacessar esta página.`}</PhText>
            <PhButton
                gradient
                center
                onPress={() => RootNavigation.navigate('ModalStack', { screen: 'LoginOrRegister' })}>Começar</PhButton>
        </PhCenter>
    )
}
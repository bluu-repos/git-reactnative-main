import React from 'react'
import { Image, Pressable } from 'react-native'
import { PhButton } from '../phTemplates/buttons'
import { colors, measures } from '../phTemplates/PhStyles'
import { PhText } from '../phTemplates/typography'
import UserService from '../services/UserService'

export default function PremiumBanner(props) {
    const userService = new UserService()

    return (
        <Pressable
            onPress={() => userService.userNeedsSubscription()}
            style={{
                marginHorizontal: measures.xSpace,
                borderRadius: 20,
                backgroundColor: `${colors.warning}26`,
                width: measures.screenWidth - 40,
                padding: measures.xSpace,
                overflow: 'hidden',
                ...props.containerStyle
            }}>
            <PhText header style={{ marginBottom: 10 }}>{`Tenha missões personalizadas e\nmuito mais para seu pet aqui.`}</PhText>
            <PhButton noFlex onPress={() => userService.userNeedsSubscription()} containerStyle={{ marginHorizontal: 0 }} bgColor={colors.warning}>Quero novas missões</PhButton>
            <Image source={require('../assets/img/premium_crown_home_banner.png')} style={{ position: 'absolute', right: -15, bottom: -15 }} />
        </Pressable>
    )
}
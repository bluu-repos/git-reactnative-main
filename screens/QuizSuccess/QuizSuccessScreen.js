import { CommonActions } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useLayoutEffect } from 'react'
import { Image, View } from 'react-native'
import { useSelector } from 'react-redux'
import environment from '../../environment'
import { PhButton } from '../../phTemplates/buttons'
import { PhCenter, PhSafeAreaContainer } from '../../phTemplates/containers'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { HelperService } from '../../services/HelperService'

export default function QuizSuccessScreen(props) {
    const session = useSelector(state => state.SessionReducer)

    const helper = new HelperService()

    const { quiz } = props.route?.params

    var gradientConfig = helper.getPillarGradient(quiz?.pillar, true)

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
                        quiz?.pillar ?
                            <LinearGradient
                                colors={gradientConfig?.colors}
                                start={gradientConfig?.start}
                                end={gradientConfig?.end}
                                style={{ width: 150, height: 150, borderRadius: 100, justifyContent: 'center', alignItems: 'center', marginBottom: measures.ySpace, }}>
                                <Image source={helper.getPillarImage(quiz?.pillar)} style={{ width: 80, height: 80 }} />
                            </LinearGradient>
                            :
                            <Image source={{ uri: environment.baseImgUrl + quiz?.picture }} resizeMode="cover" style={{ marginBottom: measures.ySpace, width: 150, height: 150, borderRadius: 100 }} />
                    }
                    <Image source={require('../../assets/img/success_circle_icon.png')} style={{ position: 'absolute', bottom: measures.ySpace, right: 0 }} />
                </View>
                <PhText header>Questionário finalizado!</PhText>
                <PhText paragraph style={{ textAlign: 'center', marginBottom: measures.ySpace }}>{`Suas respostas serão avaliadas\npor um especialista.`}</PhText>
                <PhButton gradient textStyle={{ paddingHorizontal: measures.xSpace }} onPress={handleConclude}>Fechar</PhButton>
            </PhCenter>
        </PhSafeAreaContainer>
    )
}
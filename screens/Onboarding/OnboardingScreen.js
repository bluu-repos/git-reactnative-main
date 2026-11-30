import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useRef, useState } from 'react'
import { FlatList, Image, ScrollView, View } from 'react-native'
import { PhButton } from '../../phTemplates/buttons'
import { PhSafeAreaContainer } from '../../phTemplates/containers'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import UserInfoService from '../../services/UserInfoService'

export default function OnboardingScreen(props) {
    const flatlistRef = useRef()
    const [currentIndex, setCurrentIndex] = useState(0)
    const userInfoService = new UserInfoService()

    useEffect(() => {
        props.navigation.setOptions({ headerShown: false })
    }, [])

    const items = [
        {
            id: 1,
            firstDescription: 'Aprenda ',
            primaryDescription: 'rotinas de cuidado ',
            lastDescription: 'para o seu pet com os nossos especialistas.',
            img: require('../../assets/img/onboarding_mission.png')
        },
        {
            id: 2,
            firstDescription: '',
            primaryDescription: 'Ações do tutor ',
            lastDescription: 'que ajudam a manter um cuidado constante e eficiente.',
            img: require('../../assets/img/onboarding_task.png')
        },
        {
            id: 3,
            firstDescription: 'Nossos especialistas ',
            primaryDescription: 'trabalham para garantir ',
            lastDescription: 'o bem-estar do seu pet.',
            img: require('../../assets/img/onboarding_specialist.png')
        },
        {
            id: 4,
            firstDescription: 'Com o ',
            primaryDescription: 'nosso chat ',
            lastDescription: ', conte com o suporte da nossa equipe a qualquer hora.',
            img: require('../../assets/img/onboarding_chat.png')
        },
        {
            id: 5,
            firstDescription: 'Não perca mais tempo na sala de espera, ',
            primaryDescription: 'agende consultas ',
            lastDescription: 'de forma rápida.',
            img: require('../../assets/img/onboarding_appointment.png')
        },
        {
            id: 6,
            firstDescription: 'Saúde do pet ',
            primaryDescription: 'controlada com todas as informações ',
            lastDescription: 'guardadas no prontuário.',
            img: require('../../assets/img/onboarding_task.png')
        }
    ]

    const onViewRef = useRef(({ viewableItems, changed }) => {
        setCurrentIndex(changed[0].index)
    })

    const viewConfigRef = useRef({ viewAreaCoveragePercentThreshold: 50 })

    const handleStart = () => {
        if (currentIndex >= (items.length - 1)) {
            handleJump()
        } else {
            flatlistRef.current.scrollToIndex({ index: currentIndex + 1, animated: true })
        }
    }

    const handleJump = () => {
        userInfoService.updateInfo({ hideOnBoarding: true })
        props.navigation.navigate('WelcomeStack')
    }

    return (
        <PhSafeAreaContainer statusBarStyle={{ backgroundColor: 'transparent', barStyle: 'light-content' }} >
            <FlatList
                showsHorizontalScrollIndicator={false}
                style={{ zIndex: 3 }}
                keyExtractor={(item, index) => String(index)}
                ref={flatlistRef}
                horizontal
                pagingEnabled
                data={items}
                bounces={false}
                onViewableItemsChanged={onViewRef.current}
                viewabilityConfig={viewConfigRef.current}
                renderItem={({ item, index }) =>
                    <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
                        <LinearGradient
                            locations={[0, 1]}
                            start={{ y: 0.0297, x: 0.5 }}
                            end={{ y: 2.832, x: 0.5 }}
                            colors={['#FF007840', '#003CBE40']}
                            style={{ alignItems: 'center' }}
                        >
                            <Image source={item.img} style={{ marginTop: measures.ySpace * 3 }} />
                        </LinearGradient>
                        <View style={{ paddingTop: 30, marginHorizontal: measures.xSpace, backgroundColor: colors.WHITE }}>
                            <PhText pagesubtitle style={{ width: measures.screenWidth - 40 }}>
                                {item.firstDescription}
                                <PhText pagesubtitle style={{ color: colors.primary }}>
                                    {item.primaryDescription}
                                </PhText>
                                {item.lastDescription}
                            </PhText>
                            <PhText paragraph style={{ width: measures.screenWidth - 40 }}>{item.description}</PhText>
                        </View>
                    </ScrollView>
                }
            />

            <View style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 20,
                marginTop: 10,
                zIndex: 99
            }}>
                {
                    Array(items.length).fill('').map((elem, i) => (
                        <View key={i} style={{
                            width: currentIndex == i ? 12 : 8,
                            height: currentIndex == i ? 12 : 8,
                            borderRadius: 12,
                            backgroundColor: currentIndex == i ? colors.primary : colors.primary50,
                            marginHorizontal: 5
                        }} />
                    ))
                }
            </View>

            <View style={{ paddingBottom: measures.bottomSpace, backgroundColor: colors.WHITE }}>
                {
                    // currentIndex >= (items.length - 1) ?
                    <PhButton gradient onPress={handleStart}>Começar</PhButton>
                    // :
                    // <View style={{ flexDirection: 'row' }}>
                    // <PhButton
                    //     link
                    //     containerStyle={{ marginRight: 5 }}
                    //     style={{ flex: 1 }}
                    //     onPress={() => handleJump()}>
                    //     Pular
                    // </PhButton>
                    // <PhButton
                    //     gradient
                    //     style={{ flex: 1 }}
                    //     containerStyle={{ marginLeft: 5 }}
                    //     onPress={() => flatlistRef.current.scrollToIndex({ index: currentIndex + 1, animated: true })}>
                    //     Começar
                    // </PhButton>
                    // </View>
                }
            </View>

        </PhSafeAreaContainer>
    )
}
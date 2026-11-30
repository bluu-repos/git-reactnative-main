import React from 'react'
import { Image } from 'react-native'
import PhButton from '../../phTemplates/Buttons/PhButton'
import PhCenter from '../../phTemplates/Containers/PhCenter'
import PhSafeAreaContainer from '../../phTemplates/Containers/PhSafeAreaContainer'
import { colors, measures } from '../../phTemplates/PhStyles'
import PhText from '../../phTemplates/Typography/PhText'

export default function RegisterMyPetScreen(props) {

    const handleStartRegistration = () => {
        props.navigation.navigate('RegisterPetPicture')
    }

    return (
        <PhSafeAreaContainer>
            <PhText pagesubtitle style={{ marginHorizontal: measures.xSpace, marginVertical: measures.ySpace }}>Cadastrar meu pet</PhText>

            <PhCenter noFlex style={{ backgroundColor: colors.dark10, height: 220, marginBottom: measures.ySpace }}>
                <Image source={require('../../assets/img/register_my_pet_3.png')} />
            </PhCenter>

            <PhText paragraph style={{ marginHorizontal: measures.xSpace, marginBottom: measures.ySpace }}>
                {`Este é o primeiro passo, cadastre o seu cãozinho para iniciar a sua jornada de cuidado e aprendizado na Bluu.`}
            </PhText>

            <PhButton gradient noFlex onPress={handleStartRegistration}>Iniciar cadastro</PhButton>
        </PhSafeAreaContainer>
    )
}
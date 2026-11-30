import React, { useLayoutEffect } from 'react'
import { Image } from 'react-native'
import { useSelector } from 'react-redux'
import PDFReader from 'rn-pdf-reader-js'
import { PhLink } from '../../phTemplates/buttons'
import { PhSafeAreaContainer } from '../../phTemplates/containers'
import { measures } from '../../phTemplates/PhStyles'
import { PetsService } from '../../services/PetsService'

export default function SaveHealthTestScreen(props) {
    const session = useSelector(state => state.SessionReducer)

    const petsService = new PetsService()

    const { values } = props.route?.params

    useLayoutEffect(() => {
        props.navigation.setOptions({
            headerRight: () => <PhLink onPress={handleSaveHealthTest} containerStyle={{ paddingHorizontal: measures.xSpace }}>
                Salvar exame
            </PhLink>
        })
    }, [])

    const handleSaveHealthTest = async () => {
        try {
            let res = await petsService.saveHealthTest({ ...values, pet_id: session?.pet?.id })
            console.log({ res })
            if (res.status) {
                props.navigation.navigate('LooseScreens', { screen: 'PetHealth' })
            }
        } catch (error) {
            console.log('ERRO NO HANDLE SAVE HEALTH TEST NA SAVE HEALTH TEST SCREEN', error)
        }
    }

    return (
        <PhSafeAreaContainer>
            {
                values.file.type == 'application/pdf' ?
                    <PDFReader
                        source={{
                            uri: values?.file?.uri
                        }}
                        onError={(e) => console.log(e)}
                    />
                    :
                    <Image source={{ uri: values?.file?.uri }} style={{ flex: 1, resizeMode: 'cover' }} />
            }
        </PhSafeAreaContainer>
    )
}
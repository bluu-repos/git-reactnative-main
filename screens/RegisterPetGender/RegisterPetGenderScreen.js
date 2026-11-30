import { FontAwesome5 } from '@expo/vector-icons'
import { Formik } from 'formik'
import React, { createRef, useState } from 'react'
import { Pressable, View } from 'react-native'
import { useSelector } from 'react-redux'
import * as Yup from 'yup'
import { PhButton } from '../../phTemplates/buttons'
import { PhRow, PhScrollView } from '../../phTemplates/containers'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'

export default function RegisterPetGenderScreen(props) {
    const screenTitle = 'Qual o sexo do seu pet?'

    const [isSubmitting, setSubmitting] = useState(false)

    const session = useSelector(state => state.SessionReducer)

    const { petRegisterForm } = props.route?.params

    const validationSchema = Yup.object().shape({
        gender: Yup.string().required('Selecione o sexo do seu pet')
    })

    var formRef = createRef()

    const genders = [
        {
            key: 'male',
            value: 'Macho'
        },
        {
            key: 'female',
            value: 'Fêmea'
        }
    ]

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            let params = { petRegisterForm: { ...petRegisterForm, ...values } }
            console.log({ params })
            props.navigation.navigate('RegisterPetFur', params)
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterPetGenderScreen:', error)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Formik
            validationSchema={validationSchema}
            validateOnMount={true}
            innerRef={p => {
                if (p) {
                    formRef = p
                }
            }}
            initialValues={
                session?.pet ?
                    {
                        gender: session?.pet?.gender
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        {
                            genders.map((elem, index) => (
                                <Pressable key={index} onPress={() => formProps.setFieldValue('gender', elem.key)}>
                                    <PhRow noFlex key={index} style={{
                                        paddingVertical: measures.ySpace,
                                        marginHorizontal: measures.xSpace,
                                        borderBottomWidth: 1,
                                        borderColor: colors.BORDER_COLOR
                                    }}>
                                        <PhText paragraph>{elem.value}</PhText>
                                        {
                                            formProps.values.gender == elem.key ?
                                                <FontAwesome5 name={'check'} color={colors.primary} size={15} />
                                                : null
                                        }
                                    </PhRow>
                                </Pressable>
                            ))
                        }
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('gender')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

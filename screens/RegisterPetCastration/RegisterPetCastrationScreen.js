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

export default function RegisterPetCastrationScreen(props) {
    const screenTitle = 'Ele(a) é castrado?'

    const [isSubmitting, setSubmitting] = useState(false)

    const { petRegisterForm } = props.route?.params

    const session = useSelector(state => state.SessionReducer)

    const validationSchema = Yup.object().shape({
        castration: Yup.string().required('Informe se seu pet é castrado')
    })

    var formRef = createRef()

    const castrations = [
        {
            key: 1,
            value: 'Sim'
        },
        {
            key: 0,
            value: 'Não'
        }
    ]

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            let params = { petRegisterForm: { ...petRegisterForm, ...values } }
            console.log({ params })
            props.navigation.navigate('RegisterPetPedigree', params)
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterPetCastrationScreen:', error)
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
                        castration: session?.pet?.castration ? 1 : 0
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        {
                            castrations.map((elem, index) => (
                                <Pressable key={index} onPress={() => formProps.setFieldValue('castration', elem.key)}>
                                    <PhRow noFlex key={index} style={{
                                        paddingVertical: measures.ySpace,
                                        marginHorizontal: measures.xSpace,
                                        borderBottomWidth: 1,
                                        borderColor: colors.BORDER_COLOR
                                    }}>
                                        <PhText paragraph>{elem.value}</PhText>
                                        {
                                            formProps.values.castration == elem.key ?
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
                            onPressDisabled={() => formProps.setFieldTouched('castration')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

import { Formik } from 'formik'
import React, { createRef, useState } from 'react'
import { View } from 'react-native'
import { useSelector } from 'react-redux'
import * as Yup from 'yup'
import { PhButton } from '../../phTemplates/buttons'
import { PhScrollView } from '../../phTemplates/containers'
import { PhTextInput } from '../../phTemplates/inputs'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'

export default function RegisterPetBreedScreen(props) {
    const screenTitle = 'Qual a raça do seu pet?'

    const [isSubmitting, setSubmitting] = useState(false)

    const session = useSelector(state => state.SessionReducer)

    const { petRegisterForm } = props.route?.params

    const validationSchema = Yup.object().shape({
        breed: Yup.string().required('Preencha a raça do seu pet')
    })

    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            let params = { petRegisterForm: { ...petRegisterForm, ...values } }
            console.log({ params })
            props.navigation.navigate('RegisterPetSize', params)
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterPetBreedScreen:', error)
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
                        breed: session?.pet?.breed
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        <PhTextInput
                            required
                            blurOnSubmit={true}
                            labelTitle="Raça"
                            placeholder="Ex: Chihuahua"
                            autoCapitalize={'words'}
                            value={formProps.values.breed}
                            onChangeText={(text) => {
                                if (text.trim().length == 0) {
                                    formProps.setFieldValue('breed', '')
                                } else {
                                    formProps.setFieldValue('breed', text)
                                }
                            }}
                            onBlur={formProps.handleBlur('breed')}
                            onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                            fieldHasError={{ show: (formProps.touched.breed && formProps.errors.breed), message: formProps.errors.breed }}
                        />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('breed')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

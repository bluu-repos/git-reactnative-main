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

export default function RegisterPetNameScreen(props) {
    const screenTitle = 'Qual o nome do seu Pet?'

    const [isSubmitting, setSubmitting] = useState(false)

    const { petRegisterForm } = props.route?.params

    const session = useSelector(state => state.SessionReducer)

    const validationSchema = Yup.object().shape({
        name: Yup.string().required('Preencha o nome de seu Pet')
    })

    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            let params = { petRegisterForm: { ...petRegisterForm, ...values } }
            console.log({ params })
            props.navigation.navigate('RegisterPetBirthday', params)
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterPetNameScreen:', error)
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
                        name: session?.pet?.name
                    } :
                    {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        <PhTextInput
                            required
                            blurOnSubmit={true}
                            labelTitle="Nome do Pet"
                            placeholder="Nome"
                            autoCapitalize={'words'}
                            value={formProps.values.name}
                            onChangeText={(text) => {
                                if (text.trim().length == 0) {
                                    formProps.setFieldValue('name', '')
                                } else {
                                    formProps.setFieldValue('name', text)
                                }
                            }}
                            onBlur={formProps.handleBlur('name')}
                            onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                            fieldHasError={{ show: (formProps.touched.name && formProps.errors.name), message: formProps.errors.name }}
                        />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('name')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

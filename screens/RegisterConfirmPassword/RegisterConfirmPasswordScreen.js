import { Formik } from 'formik'
import React, { createRef, useState } from 'react'
import { View } from 'react-native'
import * as Yup from 'yup'
import { measures } from '../../phTemplates/PhStyles'
import { PhButton } from '../../phTemplates/buttons'
import { PhScrollView } from '../../phTemplates/containers'
import { PhTextInput } from '../../phTemplates/inputs'
import { PhText } from '../../phTemplates/typography'

export default function RegisterConfirmPasswordScreen(props) {
    const screenTitle = 'Confirme sua senha'

    const [isSubmitting, setSubmitting] = useState(false)

    const validationSchema = Yup.object().shape({
        confirm_password: Yup.string()
            .required('As senhas não coincidem')
            .test('test-password', 'As senhas não coincidem', (value) => userRegisterValues?.password == value)
    })

    const { userRegisterValues } = props?.route?.params

    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            console.log({ userRegisterValues: { ...userRegisterValues, ...values } })
            props.navigation.navigate('RegisterTerms', { userRegisterValues: { ...userRegisterValues, ...values } })
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterConfirmPasswordScreen:', error)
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
                __DEV__ ?
                    {
                        confirm_password: '12345678'
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        <PhTextInput
                            required
                            blurOnSubmit={true}
                            labelTitle="Repetir Senha"
                            placeholder="Insira a senha igual a anterior"
                            value={formProps.values.confirm_password}
                            autoCapitalize={'none'}
                            secureTextEntry={true}
                            onChangeText={(text) =>
                                formProps.setFieldValue('confirm_password', text)
                            }
                            onBlur={formProps.handleBlur('confirm_password')}
                            onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                            fieldHasError={{ show: (formProps.touched.confirm_password && formProps.errors.confirm_password), message: formProps.errors.confirm_password }}
                        />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('confirm_password')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

import { Formik } from 'formik'
import React, { createRef, useState } from 'react'
import { View } from 'react-native'
import * as Yup from 'yup'
import { PhButton } from '../../phTemplates/buttons'
import { PhScrollView } from '../../phTemplates/containers'
import { PhTextInput } from '../../phTemplates/inputs'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'

export default function RegisterPasswordScreen(props) {
    const screenTitle = 'Qual sua senha?'
    const [isSubmitting, setSubmitting] = useState(false)
    const validationSchema = Yup.object().shape({
        password: Yup.string().required('Insira uma senha com pelo menos 8 caracteres').min(8, 'Insira uma senha com pelo menos 8 caracteres')
    })
    const { userRegisterValues } = props?.route?.params
    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            console.log({ userRegisterValues: { ...userRegisterValues, ...values } })
            props.navigation.navigate('RegisterConfirmPassword', { userRegisterValues: { ...userRegisterValues, ...values } })
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterPasswordScreen:', error)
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
                __DEV__ ?
                    {
                        password: '12345678'
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        <PhTextInput
                            required
                            blurOnSubmit={true}
                            labelTitle="Senha"
                            placeholder="Mínimo de 8 caracteres"
                            value={formProps.values.password}
                            autoCapitalize={'none'}
                            secureTextEntry={true}
                            onChangeText={(text) =>
                                formProps.setFieldValue('password', text)
                            }
                            onBlur={formProps.handleBlur('password')}
                            onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                            fieldHasError={{ show: (formProps.touched.password && formProps.errors.password), message: formProps.errors.password }}
                        />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('password')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

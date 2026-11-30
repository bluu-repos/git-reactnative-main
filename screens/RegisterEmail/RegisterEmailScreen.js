import { Formik } from 'formik'
import React, { createRef, useState } from 'react'
import { DeviceEventEmitter, View } from 'react-native'
import * as Yup from 'yup'
import { PhButton } from '../../phTemplates/buttons'
import { PhScrollView } from '../../phTemplates/containers'
import { PhTextInput } from '../../phTemplates/inputs'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import UserService from '../../services/UserService'

export default function RegisterEmailScreen(props) {
    const screenTitle = 'Qual seu email?'
    const [isSubmitting, setSubmitting] = useState(false)
    const validationSchema = Yup.object().shape({
        email: Yup.string().required('Informe um email').email('Informe um email válido')
    })
    const { userRegisterValues } = props?.route?.params
    var formRef = createRef()
    const userService = new UserService()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            let res = await userService.verifyEmail({ email: values?.email })
            if (res.available) {
                console.log({ userRegisterValues: { ...userRegisterValues, ...values } })
                props.navigation.navigate('RegisterPhone', { userRegisterValues: { ...userRegisterValues, ...values } })
            } else {
                DeviceEventEmitter.emit('alertMessage', { title: 'Erro', message: 'Este email já está em uso' })
            }
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterEmailScreen:', error)
        } finally {
            setSubmitting(false)
        }
    }

    let random = Math.floor(Math.random() * 1000 + 1)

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
                        // email: `vinnie${userRegisterValues.name.split(' ')[1]}@phurshell.com`
                        email: `vinnie${random}@phurshell.com`
                        // email: `octhavio@gmail.com`
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        <PhTextInput
                            required
                            blurOnSubmit={true}
                            labelTitle="Email"
                            placeholder="nome@email.com"
                            value={formProps.values.email}
                            autoCapitalize={'none'}
                            keyboardType={'email-address'}
                            onChangeText={(text) =>
                                formProps.setFieldValue('email', text)
                            }
                            onBlur={formProps.handleBlur('email')}
                            onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                            fieldHasError={{ show: (formProps.touched.email && formProps.errors.email), message: formProps.errors.email }}
                        />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('email')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

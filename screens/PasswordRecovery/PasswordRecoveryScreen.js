import { Formik } from 'formik';
import React, { useState } from 'react';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import * as Yup from 'yup';
import { PhButton } from '../../phTemplates/buttons';
import { PhSafeAreaContainer } from '../../phTemplates/containers';
import { PhTextInput } from '../../phTemplates/inputs';
import { measures } from '../../phTemplates/PhStyles';
import { PhText } from '../../phTemplates/typography';
import UserService from '../../services/UserService';

export default function PasswordRecoveryScreen(props) {
    const screenTitle = 'Esqueci minha senha'
    const userService = new UserService()
    const [isSubmitting, setSubmitting] = useState(false)

    const validationSchema = Yup.object().shape({
        email: Yup.string().required('Informe um email').email('Informe um email válido')
    })

    async function handleRecovery(values) {
        try {
            setSubmitting(true)
            const res = await userService.sendRecoveryPasswordEmail(values)
            if (res.status) {
                Toast.show({
                    type: 'info',
                    visibilityTime: 5000,
                    text1: 'Email de recuperação enviado',
                    text2: 'Se usúario possui conta um link de recuperação será enviado ao email informado!'
                });
                props.navigation.goBack()
            }
            // else {
            //     console.log({ res })
            //     DeviceEventEmitter.emit('alertMessage', { title: 'Erro ao enviar email', message: res.message || 'Desculpe, não foi possível continuar' })
            // }
        } catch (error) {
            console.log('ERRO NO HANDLE PASSWORD RECOVERY:', error)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Formik validationSchema={validationSchema} validateOnMount={true} initialValues={__DEV__ ? { email: 'vabsbc@gmail.com' } : {}} >
            {
                (formProps) => (
                    <PhSafeAreaContainer>
                        <View style={{ paddingHorizontal: measures.xSpace, marginTop: measures.ySpace }}>
                            <PhText pagetitle style={{ marginBottom: 16 }} e>{screenTitle}</PhText>
                            <PhText paragraph>Para recuperar sua senha, informe seu e-mail de cadastro</PhText>
                        </View>

                        <PhTextInput
                            labelTitle="Email"
                            placeholder="Digite seu email"
                            keyboardType={'email-address'}
                            autoCapitalize={'none'}
                            value={formProps.values.email}
                            onChangeText={(text) =>
                                formProps.setFieldValue('email', text)
                            }
                            onBlur={formProps.handleBlur('email')}
                            fieldHasError={{ show: (formProps.touched.email && formProps.errors.email), message: formProps.errors.email }}
                        />

                        <PhButton
                            gradient
                            onPressDisabled={() => formProps.setFieldTouched('email')}
                            onPress={() => handleRecovery(formProps.values)}
                            containerStyle={{ marginTop: measures.ySpace + 10 }}
                            disabled={!formProps.isValid}
                            loading={isSubmitting}>
                            Recuperar
                        </PhButton>
                    </PhSafeAreaContainer>
                )}
        </Formik>
    )
}

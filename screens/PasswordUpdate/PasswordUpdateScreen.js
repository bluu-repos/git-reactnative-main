import { Formik } from 'formik';
import React, { useState } from 'react';
import { Keyboard, ScrollView } from 'react-native';
import Toast from 'react-native-toast-message';
import { useSelector } from 'react-redux';
import * as Yup from 'yup';
import { PhButton } from '../../phTemplates/buttons';
import { PhScrollView } from '../../phTemplates/containers';
import { PhTextInput } from '../../phTemplates/inputs';
import { measures } from '../../phTemplates/PhStyles';
import { PhText } from '../../phTemplates/typography';
import UserService from '../../services/UserService';

export default function PasswordUpdateScreen(props) {
    const [isSubmitting, setSubmitting] = useState(false)
    const userService = new UserService()
    const screenTitle = 'Alterar senha'
    const session = useSelector(state => state.SessionReducer)

    const validationSchema = Yup.object().shape({
        old_password: Yup.string().required('Informe a senha antiga'),
        password: Yup.string().required('Informe uma senha válida').min(8, 'A senha deve ter no mínimo 8 caracteres'),
        confirm_password: Yup.string().required('Informe uma senha válida')
            .oneOf([Yup.ref('password'), null], 'As senhas devem ser iguais')
    })

    var refs = {
        oldPasswordRef: React.createRef(),
        passwordRef: React.createRef(),
        confirmPasswordRef: React.createRef(),
    }

    async function handlePasswordUpdate(values) {
        try {
            setSubmitting(true)
            const res = await userService.update(session?.id, values)
            if (res.status) {
                Toast.show({
                    visibilityTime: 2500,
                    text1: 'Senha alterada',
                    text2: 'Sua senha foi alterada com sucesso'
                });
                props.navigation.goBack()
            }
        } catch (e) {
            console.log(e)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <PhScrollView {...props} screenTitle={screenTitle}>
            <Formik validationSchema={validationSchema} validateOnMount={true} initialValues={{}} >
                {
                    (formProps) => (
                        <>
                            <ScrollView>
                                <PhText pagesubtitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                                <PhTextInput
                                    onRef={(r) => refs.oldPasswordRef = r}
                                    onSubmitEditing={() => refs.passwordRef.focus()}
                                    blurOnSubmit={false}
                                    labelTitle="Senha atual"
                                    secureTextEntry={true}
                                    placeholder="Senha atual"
                                    autoCapitalize={'none'}
                                    onChangeText={(text) =>
                                        formProps.setFieldValue('old_password', text)
                                    }
                                    onBlur={formProps.handleBlur('old_password')}
                                    fieldHasError={{ show: (formProps.touched.old_password && formProps.errors.old_password), message: formProps.errors.old_password }}
                                />
                                <PhTextInput
                                    onRef={(r) => refs.passwordRef = r}
                                    onSubmitEditing={() => refs.confirmPasswordRef.focus()}
                                    blurOnSubmit={false}
                                    labelTitle="Nova senha"
                                    secureTextEntry={true}
                                    placeholder="Mínimo de 8 caracteres"
                                    autoCapitalize={'none'}
                                    onChangeText={(text) =>
                                        formProps.setFieldValue('password', text)
                                    }
                                    onBlur={formProps.handleBlur('password')}
                                    fieldHasError={{ show: (formProps.touched.password && formProps.errors.password), message: formProps.errors.password }}
                                />
                                <PhTextInput
                                    onRef={(r) => refs.confirmPasswordRef = r}
                                    onSubmitEditing={() => Keyboard.dismiss()}
                                    blurOnSubmit={false}
                                    labelTitle="Confirmar nova senha"
                                    secureTextEntry={true}
                                    placeholder="Repita a senha anterior"
                                    autoCapitalize={'none'}
                                    onChangeText={(text) =>
                                        formProps.setFieldValue('confirm_password', text)
                                    }
                                    onBlur={formProps.handleBlur('confirm_password')}
                                    fieldHasError={{ show: (formProps.touched.confirm_password && formProps.errors.confirm_password), message: formProps.errors.confirm_password }}
                                />
                                <PhButton
                                    gradient
                                    onPress={() => handlePasswordUpdate(formProps.values)}
                                    disabled={!formProps.isValid}
                                    loading={isSubmitting}
                                    containerStyle={{ marginBottom: 50, marginTop: 30 }}>
                                    Alterar
                                </PhButton>
                            </ScrollView>
                        </>
                    )
                }
            </Formik>
        </PhScrollView>
    )
}

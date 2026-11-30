import { Formik } from 'formik'
import React, { createRef, useState } from 'react'
import { View } from 'react-native'
import * as Yup from 'yup'
import { PhButton } from '../../phTemplates/buttons'
import { PhScrollView } from '../../phTemplates/containers'
import { PhTextInput } from '../../phTemplates/inputs'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { HelperService } from '../../services/HelperService'

export default function RegisterNameScreen(props) {
    const screenTitle = 'Qual seu nome?'
    const [isSubmitting, setSubmitting] = useState(false)
    const helper = new HelperService()
    const validationSchema = Yup.object().shape({
        name: Yup.string().required('Preencha seu nome completo').test('test-name', 'Informe um nome completo válido',
            (value) => helper.fullName(value))
    })
    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            console.log({ values })
            props.navigation.navigate('RegisterEmail', { userRegisterValues: values })
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterNameScreen:', error)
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
                        name: `Vinnie Alves`
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        <PhTextInput
                            required
                            blurOnSubmit={true}
                            labelTitle="Nome e sobrenome"
                            placeholder="Nome e sobrenome"
                            autoCapitalize={'words'}
                            value={formProps.values.name}
                            onChangeText={(text) =>
                                formProps.setFieldValue('name', text)
                            }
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

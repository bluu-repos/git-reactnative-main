import { Formik } from 'formik'
import React, { createRef, useState } from 'react'
import { View } from 'react-native'
import * as Yup from 'yup'
import { measures } from '../../phTemplates/PhStyles'
import { PhButton } from '../../phTemplates/buttons'
import { PhScrollView } from '../../phTemplates/containers'
import { PhTextInput, PhTextInputMask } from '../../phTemplates/inputs'
import { PhText } from '../../phTemplates/typography'

export default function RegisterPhoneScreen(props) {
    const screenTitle = 'Qual seu telefone?'
    const [isSubmitting, setSubmitting] = useState(false)
    const [phone, setPhone] = useState('')
    const validationSchema = Yup.object().shape({
        phone: Yup.string().required('Informe um telefone')
            .min(10, 'Informe um telefone válido')
    })
    const { userRegisterValues } = props?.route?.params
    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            console.log({ userRegisterValues: { ...userRegisterValues, ...values } })
            props.navigation.navigate('RegisterPassword', { userRegisterValues: { ...userRegisterValues, ...values } })
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterPhoneScreen:', error)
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
                        phone: `11999999999`
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        <PhTextInputMask
                            required
                            type={'cel-phone'}
                            labelTitle="Telefone"
                            placeholder="(11) 99999-9999"
                            value={phone}
                            includeRawValueInChangeText={true}
                            onChangeText={(text, extracted) => {
                                setPhone(text)
                                formProps.setFieldValue('phone', extracted)
                            }}
                            onBlur={formProps.handleBlur('phone')}
                            onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                            fieldHasError={{ show: (formProps.touched.phone && formProps.errors.phone), message: formProps.errors.phone }}
                        />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('phone')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

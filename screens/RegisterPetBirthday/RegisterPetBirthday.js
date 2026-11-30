import { Formik } from 'formik'
import moment from 'moment'
import React, { createRef, useState } from 'react'
import { View } from 'react-native'
import { useSelector } from 'react-redux'
import * as Yup from 'yup'
import { PhButton } from '../../phTemplates/buttons'
import { PhScrollView } from '../../phTemplates/containers'
import { PhTextInputMask } from '../../phTemplates/inputs'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { HelperService } from '../../services/HelperService'

export default function RegisterPetBirthdayScreen(props) {
    const screenTitle = "Qual é a idade real ou presumida do pet?"

    const session = useSelector(state => state.SessionReducer)

    const helper = new HelperService()

    const [isSubmitting, setSubmitting] = useState(false)
    const [birthdayValue, setBirthdayValue] = useState(session?.pet ? moment(session?.pet?.birthday).format('DD/MM/YYYY') : '')

    const { petRegisterForm } = props.route?.params

    const validationSchema = Yup.object().shape({
        birthday: Yup.string().required('Preencha a data de nascimento de seu Pet')
            .test('test-birthdate', 'Informe uma data de nascimento válida. ', (value) => {
                if (!value) return
                return helper.validateBirthdate(helper.formatDate(value), 0, 30) && value.split('/').join('')?.length == 8
            }),

    })

    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            let params = { petRegisterForm: { ...petRegisterForm, ...values } }
            params.petRegisterForm.birthday = helper.formatDate(values.birthday)
            console.log({ params })
            props.navigation.navigate('RegisterPetBreed', params)
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterPetBirthdayScreen:', error)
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
                        birthday: moment(session?.pet?.birthday).format('DD/MM/YYYY')
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>

                        <PhTextInputMask
                            type={'datetime'}
                            options={{
                                format: 'DD/MM/YYYY'
                            }}
                            labelTitle="Data de nascimento"
                            placeholder="01/01/2000"
                            value={birthdayValue}
                            includeRawValueInChangeText={true}
                            onChangeText={(text, extracted) => {
                                formProps.setFieldValue('birthday', text)
                                setBirthdayValue(text)
                            }}
                            onBlur={formProps.handleBlur('birthday')}
                            onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                            fieldHasError={{ show: (formProps.touched.birthday && formProps.errors.birthday), message: formProps.errors.birthday }}
                        />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('birthday')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

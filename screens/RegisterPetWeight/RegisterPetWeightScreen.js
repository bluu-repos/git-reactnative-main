import { Formik } from 'formik'
import React, { createRef, useState } from 'react'
import { View } from 'react-native'
import { useSelector } from 'react-redux'
import * as Yup from 'yup'
import { PhButton } from '../../phTemplates/buttons'
import { PhScrollView } from '../../phTemplates/containers'
import { PhTextInputMask } from '../../phTemplates/inputs'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'

export default function RegisterPetWeightScreen(props) {
    const screenTitle = 'Qual o peso do seu pet?'

    const [isSubmitting, setSubmitting] = useState(false)

    const session = useSelector(state => state.SessionReducer)

    const { petRegisterForm } = props.route?.params

    const validationSchema = Yup.object().shape({
        weight: Yup.string().required('Preencha o peso do seu pet').max(6)
    })

    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            let params = {
                petRegisterForm: {
                    ...petRegisterForm,
                    weight: typeof values.weight == 'string' ? values.weight.replace('kg', '').replace(',', '.') : values.weight
                }
            }
            console.log({ params })
            props.navigation.navigate('RegisterPetGender', params)
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterPetWeightScreen:', error)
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
                        // weight: `${String(session?.pet?.weight).replace('.', ',')}kg`
                        weight: session?.pet?.weight
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        <PhTextInputMask

                            value={formProps.values.weight}
                            type={'money'}
                            options={{
                                unit: '',
                            }}
                            maxLength={5}
                            labelTitle="Peso (kg)"
                            placeholder="Ex: 6kg"
                            keyboardType={'number-pad'}
                            onChangeText={(text) =>
                                formProps.setFieldValue('weight', text)
                            }
                            onSubmitEditing={() => Keyboard.dismiss()}
                            blurOnSubmit={false}
                            onBlur={formProps.handleBlur('weight')}
                            fieldHasError={{ show: (formProps.touched.weight && formProps.errors.weight), message: formProps.errors.weight }}
                        />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('weight')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

import { CommonActions } from '@react-navigation/native'
import { Formik } from 'formik'
import moment from 'moment'
import React, { createRef, useState } from 'react'
import { View } from 'react-native'
import { useSelector } from 'react-redux'
import * as Yup from 'yup'
import { PhButton } from '../../phTemplates/buttons'
import { PhScrollView } from '../../phTemplates/containers'
import { PhTextInput, PhTextInputMask } from '../../phTemplates/inputs'
import { measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { HelperService } from '../../services/HelperService'
import { PetsService } from '../../services/PetsService'
import UserService from '../../services/UserService'

export default function RegisterPetOwnerSinceScreen(props) {
    const screenTitle = 'Desde quando você tem seu pet?'

    const petsService = new PetsService()
    const userService = new UserService()
    const helper = new HelperService()

    const [isSubmitting, setSubmitting] = useState(false)
    const [ownerSinceValue, setOwnerSinceValue] = useState()

    const { petRegisterForm } = props.route?.params

    const session = useSelector(state => state.SessionReducer)

    const validationSchema = Yup.object().shape({
        owner_since: Yup.string().required('Informe desde quando você tem seu pet?')
    })

    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            let params = { ...petRegisterForm, ...values }
            console.log({ params })

            let res
            if (session?.pet) {
                res = await petsService.update(session?.pet?.id, params)
            } else {
                res = await petsService.create(params)
            }

            console.log({ res })

            if (res.status) {
                userService.syncUserWithApi()
                if (session?.pet) {
                    helper.showToast({
                        type: 'success',
                        text1: 'Informações do pet alteradas',
                        text2: `As informações do(a) ${petRegisterForm?.name} foram alteradas com sucesso`,
                    })
                    props.navigation.dispatch(
                        CommonActions.reset({
                            index: 1,
                            routes: [
                                { name: 'TabsStack' }
                            ]
                        })
                    )
                } else {
                    props.navigation.navigate('RegisterPetSuccess',)
                }
            }
        } catch (error) {
            console.log('ERRO NO HANDLE DA RegisterPetOwnerSinceScreen:', error)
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
                        owner_since: session?.pet?.owner_since || ''
                    } : {}
            }>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>

                        {/* <PhTextInputMask
                            type={'datetime'}
                            options={{
                                format: 'DD/MM/YYYY'
                            }}
                            placeholder="01/01/2000"
                            value={ownerSinceValue}
                            includeRawValueInChangeText={true}
                            onChangeText={(text, extracted) => {
                                formProps.setFieldValue('owner_since', moment(extracted).format('YYYY-MM-DD'))
                                setOwnerSinceValue(text)
                            }}
                            onBlur={formProps.handleBlur('owner_since')}
                            onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                            fieldHasError={{ show: (formProps.touched.owner_since && formProps.errors.owner_since), message: formProps.errors.owner_since }}
                        /> */}

                        <PhTextInput
                            required
                            blurOnSubmit={true}
                            placeholder="3 anos"
                            value={formProps.values.owner_since}
                            onChangeText={(text) => {
                                if (text.trim().length == 0) {
                                    formProps.setFieldValue('owner_since', '')
                                } else {
                                    formProps.setFieldValue('owner_since', text)
                                }
                            }}
                            onBlur={formProps.handleBlur('owner_since')}
                            onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                            fieldHasError={{ show: (formProps.touched.owner_since && formProps.errors.owner_since), message: formProps.errors.owner_since }}
                        />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('owner_since')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

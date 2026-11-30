import { FontAwesome5 } from '@expo/vector-icons'
import * as DocumentPicker from 'expo-document-picker'
import { Formik } from 'formik'
import mime from 'mime'
import moment from 'moment'
import React, { createRef, useState } from 'react'
import { Keyboard, Pressable, View } from 'react-native'
import * as Yup from 'yup'
import { PhCameraContainer, PhRow, PhScrollView } from '../../phTemplates/containers'
import { PhTextInput, PhTextInputMask } from '../../phTemplates/inputs'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { HelperService } from '../../services/HelperService'

export default function AddHealthTestScreen(props) {
    const screenTitle = 'Adicionar exames'
    const [isSubmitting, setSubmitting] = useState(false)
    const [dateValue, setDateValue] = useState('')

    const helper = new HelperService()

    const validationSchema = Yup.object().shape({
        title: Yup.string().required('Preencha o título'),
        date: Yup.string().required('Preencha a data').test('date', 'Preencha uma data válida', value => {
            if (!value) return
            console.log('Entrei', value)
            return moment(helper.formatDate(value)).isBefore() && value.split('/').join('')?.length == 8
        })
    })

    var formRef = createRef()
    var cameraRef = React.useRef()
    var dateRef

    const handleContinue = async () => {
        try {
            setSubmitting(true)
            let values = { ...formRef.values, date: helper.formatDate(formRef.values.date) }
            console.log({ values })
            props.navigation.navigate('SaveHealthTest', { values })
        } catch (error) {
            console.log('ERRO NO HANDLE DA AddHealthTestScreen:', error)
        } finally {
            setSubmitting(false)
        }
    }

    const handleAddImage = () => {
        if (formRef.isValid) {
            cameraRef.current.openSheet()
        } else {
            formRef.setFieldTouched('title')
            formRef.setFieldTouched('date')
        }
    }

    const handleAddPDF = async () => {
        if (formRef.isValid) {
            const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' })
            if (res.type == 'success') {
                let pdf = {
                    uri: res.uri,
                    name: res.name,
                    size: res.size,
                    type: mime.getType(res.uri),
                }
                formRef.setFieldValue('file', pdf)
                handleContinue()
            }
        } else {
            formRef.setFieldTouched('title')
            formRef.setFieldTouched('date')
        }
    }

    const handleFileReturned = (image) => {
        formRef.setFieldValue('file', image)
        handleContinue()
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
            initialValues={{}}>
            {
                (formProps) => (
                    <PhScrollView {...props} scrollViewProps={{ scrollEnabled: false }}>
                        <PhCameraContainer ref={cameraRef} onImageInfoReturned={(image) => handleFileReturned(image)} />
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginVertical: measures.ySpace }}>{screenTitle}</PhText>
                        <PhTextInput
                            required
                            blurOnSubmit={true}
                            labelTitle="Nome do exame"
                            placeholder="Digite o nome do exame"
                            autoCapitalize={'words'}
                            value={formProps.values.title}
                            onChangeText={(text) =>
                                formProps.setFieldValue('title', text)
                            }
                            onBlur={formProps.handleBlur('title')}
                            onSubmitEditing={() => dateRef.focus()}
                            fieldHasError={{ show: (formProps.touched.title && formProps.errors.title), message: formProps.errors.title }}
                        />
                        <PhTextInputMask
                            onRef={r => dateRef = r}
                            required
                            type={'datetime'}
                            options={{
                                format: 'DD/MM/YYYY'
                            }}
                            labelTitle="Data do exame"
                            placeholder="Digite a data do exame"
                            value={dateValue}
                            includeRawValueInChangeText={true}
                            onChangeText={(text, extracted) => {
                                formProps.setFieldValue('date', text)
                                setDateValue(text)
                            }}
                            onBlur={formProps.handleBlur('date')}
                            onSubmitEditing={() => Keyboard.dismiss()}
                            fieldHasError={{ show: (formProps.touched.date && formProps.errors.date), message: formProps.errors.date }}
                        />

                        <Pressable onPress={handleAddPDF}>
                            <PhRow style={{ marginHorizontal: measures.xSpace, paddingVertical: measures.ySpace, borderBottomWidth: 1, borderColor: colors.BORDER_COLOR }}>
                                <PhText subtitle style={{ color: colors.primary }}>Adicionar .pdf</PhText>
                                <FontAwesome5 name="chevron-right" size={15} color={colors.primary} />
                            </PhRow>
                        </Pressable>

                        <Pressable onPress={handleAddImage}>
                            <PhRow style={{ marginHorizontal: measures.xSpace, paddingVertical: measures.ySpace, borderBottomWidth: 1, borderColor: colors.BORDER_COLOR }}>
                                <PhText subtitle style={{ color: colors.primary }}>Adicionar imagem</PhText>
                                <FontAwesome5 name="chevron-right" size={15} color={colors.primary} />
                            </PhRow>
                        </Pressable>

                        <View style={{ flex: 1 }} ></View>
                        {/* <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => {
                                formProps.setFieldTouched('title')
                                formProps.setFieldTouched('date')
                            }}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Salvar exame
                        </PhButton> */}
                    </PhScrollView>
                )}
        </Formik>
    )
}

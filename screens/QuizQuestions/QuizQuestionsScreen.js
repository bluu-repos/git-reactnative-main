import { FontAwesome5 } from '@expo/vector-icons'
import { Formik } from 'formik'
import React, { createRef, useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'
import * as Yup from 'yup'
import { PhButton } from '../../phTemplates/buttons'
import { PhRow, PhScrollView } from '../../phTemplates/containers'
import { PhTextInput, PhTextInputMask } from '../../phTemplates/inputs'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { QuizzesService } from '../../services/QuizzesService'

export default function QuizQuestionsScreen(props) {
    const quizzesService = new QuizzesService()

    const { quiz, answers, currentIndex } = props.route?.params

    var question = quiz?.questions[currentIndex]

    const screenTitle = question?.title

    const [isSubmitting, setSubmitting] = useState(false)

    const validationSchema = Yup.object().shape({
        field: Yup.string().required('Preencha o campo')
    })

    var formRef = createRef()

    const handleContinue = async (values) => {
        try {
            setSubmitting(true)
            let batch = {
                quiz_id: quiz?.id,
                answers: [
                    ...answers?.answers,
                    {
                        question_id: question?.id,
                        answer: values.field
                    }
                ]
            }
            console.log({ batch })

            if (quiz?.questions.length == currentIndex + 1) {
                setSubmitting(true)
                let res = await quizzesService.batchRespond(batch)
                console.log({ res })
                if (res.status) {
                    props.navigation.push('QuizSuccess', { quiz })
                }
            } else {
                props.navigation.push('QuizQuestions', { quiz, answers: batch, currentIndex: currentIndex + 1 })
            }
        } catch (error) {
            console.log('ERRO NO HANDLE DA QuizQuestionsScreen:', error)
        } finally {
            setSubmitting(false)
        }
    }

    const Question = ({ formProps }) => {
        let selectAnswers
        if (question?.select_answers) {
            selectAnswers = question?.select_answers.split('|')
        }
        switch (question?.field_type) {
            case 'string':
                return <PhTextInput
                    required
                    multiline
                    maxLength={800}
                    blurOnSubmit={true}
                    labelTitle={question?.field_label}
                    placeholder="Preencha o campo"
                    value={formProps.values.field}
                    onChangeText={(text) =>
                        formProps.setFieldValue('field', text)
                    }
                    onBlur={formProps.handleBlur('field')}
                    onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                    fieldHasError={{ show: (formProps.touched.field && formProps.errors.field), message: formProps.errors.field }}
                />
            case 'int':
                return <PhTextInput
                    required
                    blurOnSubmit={true}
                    labelTitle={question?.field_label}
                    placeholder="Preencha o campo"
                    value={formProps.values.field}
                    keyboardType="numeric"
                    onChangeText={(text) =>
                        formProps.setFieldValue('field', text)
                    }
                    onBlur={formProps.handleBlur('field')}
                    onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                    fieldHasError={{ show: (formProps.touched.field && formProps.errors.field), message: formProps.errors.field }}
                />
            case 'date':
                return <PhTextInputMask
                    type={'datetime'}
                    options={{
                        format: 'DD/MM/YYYY'
                    }}
                    labelTitle={question?.field_label}
                    placeholder="DD/MM/AAAA"
                    value={formProps.values.field}
                    includeRawValueInChangeText={true}
                    onChangeText={(text, extracted) => {
                        // formProps.setFieldValue('field', moment(extracted).format('YYYY-MM-DD'))
                        // setAnswer(extracted)
                        formProps.setFieldValue('field', text)
                    }}
                    onBlur={formProps.handleBlur('field')}
                    onSubmitEditing={() => formProps.isValid ? handleContinue(formProps.values) : null}
                    fieldHasError={{ show: (formProps.touched.field && formProps.errors.field), message: formProps.errors.field }}
                />
            case 'select':
                return <>
                    <PhText label style={{ marginHorizontal: measures.xSpace, marginTop: 10 }}>{question?.field_label}</PhText>
                    {
                        selectAnswers.map((elem, index) => (
                            <Pressable key={index} onPress={() => formProps.setFieldValue('field', elem)}>
                                <PhRow noFlex key={index} style={{
                                    paddingVertical: measures.ySpace,
                                    marginHorizontal: measures.xSpace,
                                    borderBottomWidth: 1,
                                    borderColor: colors.BORDER_COLOR
                                }}>
                                    <PhText paragraph>{elem}</PhText>
                                    {
                                        formProps.values.field == elem ?
                                            <FontAwesome5 name={'check'} color={colors.primary} size={15} />
                                            : null
                                    }
                                </PhRow>
                            </Pressable>
                        ))
                    }
                </>
            default:
                break;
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
            initialValues={{}}>
            {
                (formProps) => (
                    <PhScrollView
                        {...props}
                        scrollViewProps={{ scrollEnabled: false }}
                    >
                        <PhText pagetitle style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>{screenTitle}</PhText>
                        <Question formProps={formProps} />
                        <View style={{ flex: 1 }} ></View>
                        <PhButton
                            gradient
                            onPress={() => handleContinue(formProps.values)}
                            disabled={!formProps.isValid}
                            onPressDisabled={() => formProps.setFieldTouched('field')}
                            loading={isSubmitting}
                            containerStyle={{ marginBottom: measures.bottomSpace }}>
                            Continuar
                        </PhButton>
                    </PhScrollView>
                )}
        </Formik>
    )
}

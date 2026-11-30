import { FontAwesome5 } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { Formik } from 'formik'
import React, { useEffect, useRef, useState } from 'react'
import { DeviceEventEmitter, Image, Keyboard, Pressable, ScrollView, View } from 'react-native'
import RBSheet from 'react-native-raw-bottom-sheet'
import { useSelector } from 'react-redux'
import * as Yup from 'yup'
import PhScrollView from '../../phTemplates/Containers/PhScrollView'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhButton } from '../../phTemplates/buttons'
import { PhDivider, PhProgressBar } from '../../phTemplates/components'
import { PhLoadingContainer, PhRow } from '../../phTemplates/containers'
import { PhTextInput, PhTextInputMask } from '../../phTemplates/inputs'
import { PhText } from '../../phTemplates/typography'
import { HelperService } from '../../services/HelperService'
import UserService from '../../services/UserService'
import { VaccinesService } from '../../services/VaccinesService'
import moment from 'moment'

export default function VaccineDetailScreen(props) {
    const screenTitle = 'Detalhes da vacina'

    const vaccinesService = new VaccinesService()
    const helper = new HelperService()
    const userService = new UserService()

    const session = useSelector(state => state.SessionReducer)

    const { vaccine } = props.route.params

    const pillar = 'vaccination'

    const [submitting, setSubmitting] = useState(false)
    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [item, setItem] = useState()
    const [options, setOptions] = useState()
    const [selectedOption, setSelectedOption] = useState()

    const gradientConfs = helper.getPillarGradient(pillar, true)

    const refRBSheet = useRef();
    var refs = {}

    useEffect(() => {
        if (session) {
            setLoading(true)
            getItem()
        } else {
            setItem(vaccine)
        }
    }, [])

    const refresh = () => {
        setRefreshing(true)
        getItem()
    }

    const getItem = async () => {
        try {
            let res = await vaccinesService.show(vaccine?.id)
            console.log(JSON.stringify(res, null, 4))
            if (res.status) {
                if (res.data.vaccine.options) {
                    setOptions(res.data.vaccine.options.split('|').map(elem => ({ value: elem, selected: elem == res.data.option })))
                }
                if (item?.application_date) {
                    formRef.setFieldValue('application_date', moment(item?.application_date).format('DD/MM/YYYY'))
                }
                if (item?.batch) {
                    formRef.setFieldValue('batch', item?.batch)
                }
                setItem(res.data)
            }
        } catch (error) {
            console.log('ERRO NO GET ITEM NA VaccineDetailScreen:', error)
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }

    const handleApplyVaccine = async () => {
        try {
            setSubmitting(true)
            Keyboard.dismiss()
            let params = {
                ...formRef.values,
                application_date: helper.formatDate(formRef.values.application_date),
                status: 'concluded'
            }
            let res = await vaccinesService.update(vaccine?.id, params)
            console.log(JSON.stringify(res, null, 4))
            getItem()
        } catch (error) {
            console.log('ERRO NO HANDLE APPLY VACCINE NA VACCINE DETAUL SCREEN', error)
        } finally {
            setSubmitting(false)
        }
    }

    const handleRemoveVaccine = async () => {
        try {
            let res = await vaccinesService.update(vaccine?.id, { status: 'canceled' })
            console.log(JSON.stringify(res, null, 4))
            refRBSheet.current.close()

            // TODO: Alterar esses textos aqui
            helper.showToast({
                type: 'success',
                text1: 'Vacina removida!',
                text2: 'A vacina foi removida com sucesso.'
            })

            props.navigation.goBack()

            // TODO: Criar isso no vaccine screen
            DeviceEventEmitter.emit('changeMissionsScreenTab', { tab: 'for_my_pet' })
        } catch (error) {
            console.log('ERRO NO HANDLE REMOVE VACCINE', error)
        }

    }

    const handleSelectOption = (item) => {
        setOptions(so => so.map(elem => ({ ...elem, selected: item == elem })))
        setSelectedOption(item.value)
        formRef.setFieldValue('option', item.value)
    }

    const handleOpenRemoveVaccineRBSheet = () => {
        if (!userService.userNeedsLogin()) {
            refRBSheet.current.open()
        }
    }

    const validationSchema = Yup.object().shape({
        application_date: Yup.string().required('Preencha a data da aplicação'),
        batch: Yup.string().required('Preencha o lote')
    })

    const validForm = () => {
        if (options) {
            return !formRef.isValid || !selectedOption
        } else {
            return !formRef.isValid
        }
    }

    return (
        <Formik
            validationSchema={validationSchema}
            validateOnMount={true}
            innerRef={r => formRef = r}
            initialValues={{}}>
            {
                (formProps) => (
                    <PhScrollView
                        {...props}
                        keyboardVerticalOffset={measures.bottomSpace + 10}
                        screenTitle={screenTitle}
                        hasAnimation={false}
                        setHeaderOptions={{
                            headerLeft: () => <Pressable
                                style={{ paddingLeft: measures.xSpace }}
                                onPress={() => props.navigation.goBack()}>
                                <Image source={require('../../assets/img/times_icon.png')} />
                            </Pressable>
                        }}
                        loading={loading}
                        refreshing={refreshing}
                        onRefresh={() => refresh()}
                        outsideComponent={
                            item?.status == 'pending' ?
                                <>
                                    <PhDivider style={{ marginBottom: measures.ySpace }} />
                                    <PhButton
                                        gradient
                                        style={{ marginBottom: measures.bottomSpace }}
                                        disabled={validForm()}
                                        onPress={handleApplyVaccine}
                                        loading={submitting}
                                    >
                                        Aplicar Vacina
                                    </PhButton>
                                </>
                                : null
                        }>
                        {
                            loading ?
                                <PhLoadingContainer />
                                :
                                <>
                                    {/* HEADER */}
                                    <LinearGradient
                                        colors={gradientConfs?.colors}
                                        start={gradientConfs?.start}
                                        end={gradientConfs?.end}
                                        style={{
                                            width: measures.screenWidth,
                                            height: (measures.screenWidth / 16) * 10,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}>
                                        <Image source={helper.getPillarImage(pillar)} style={{ zIndex: 99 }} />
                                    </LinearGradient>

                                    {/* SHORT DISCRIPTION, CREATED DATE, DUE DATE AND PROGRESS */}
                                    <View style={{ padding: measures.xSpace }}>
                                        <PhText label style={{ color: colors.TEXT_DISABLED }}>{item?.vaccine?.single_dose ? 'Dose Única' : helper.getVaccineDose(item)} </PhText>

                                        <PhText header style={{ marginBottom: measures.ySpace }}>{item?.vaccine?.title}</PhText>

                                        <PhText paragraph style={{ marginBottom: measures.ySpace }}>{item?.vaccine?.description}</PhText>
                                        <PhRow style={{ marginBottom: 15 }}>
                                            <PhText paragraph>Vencimento</PhText>
                                            <PhText subtitle>{helper.getVaccineStatusLabel(item, 2)}</PhText>
                                        </PhRow>
                                        <PhProgressBar
                                            value={helper.getVaccinePercentage(item)}
                                            max={100}
                                            style={{ marginBottom: measures.ySpace, activeColor: helper.getVaccineProgressBarColor(item) }}
                                        />
                                        <PhText paragraph style={{ color: colors.dark50 }}>{`Vacina criada ${helper.getContentDate(item?.created_at)}`}</PhText>
                                    </View>


                                    {/* PREVENTS */}
                                    {
                                        item?.vaccine?.prevents ?
                                            <>
                                                <PhDivider />
                                                <View style={{ padding: measures.xSpace }}>
                                                    <PhText header style={{ marginBottom: 10 }}>Previne</PhText>
                                                    <PhText paragraph>{item?.vaccine?.prevents}</PhText>
                                                </View>
                                            </>
                                            : null
                                    }

                                    {/* APPLICATION */}
                                    {
                                        item?.status != 'canceled' ?
                                            <>
                                                <PhDivider />
                                                <View style={{ padding: measures.xSpace, paddingBottom: options ? measures.ySpace : 0 }}>
                                                    <PhText header >Aplicação</PhText>
                                                </View>
                                                <View style={{ paddingBottom: measures.ySpace }}>
                                                    {options ?
                                                        <View style={{ marginHorizontal: measures.xSpace, marginBottom: measures.ySpace }}>
                                                            <PhText label>Tipo da vacina</PhText>
                                                            {
                                                                options.map((elem, index) => (
                                                                    <Pressable onPress={() => {
                                                                        if (item?.status == 'pending') {
                                                                            handleSelectOption(elem)
                                                                        }
                                                                    }}
                                                                        key={index}>
                                                                        <PhRow style={{ paddingVertical: measures.ySpace, borderBottomWidth: 2, borderColor: colors.BORDER_COLOR }}>
                                                                            <PhText paragraph>{elem.value}</PhText>
                                                                            {
                                                                                elem.selected ?
                                                                                    <Image source={require('../../assets/img/selected_icon.png')} />
                                                                                    :
                                                                                    <Image source={require('../../assets/img/unselected_icon.png')} />
                                                                            }
                                                                        </PhRow>
                                                                    </Pressable>
                                                                ))
                                                            }
                                                        </View>
                                                        : null
                                                    }
                                                    <PhTextInputMask
                                                        editable={item?.status == 'pending'}
                                                        required={item?.status == 'pending'}
                                                        type={'datetime'}
                                                        onRef={r => refs.applicationDate = r}
                                                        options={{
                                                            format: 'DD/MM/YYYY'
                                                        }}
                                                        labelTitle="Data da aplicação"
                                                        placeholder="DD/MM/AAAA"
                                                        value={formProps.values.application_date}
                                                        includeRawValueInChangeText={true}
                                                        onChangeText={(text, extracted) => {
                                                            formProps.setFieldValue('application_date', text)
                                                        }}
                                                        returnKeyType={'done'}
                                                        onBlur={formProps.handleBlur('application_date')}
                                                        onSubmitEditing={() => refs.batch.focus()}
                                                        fieldHasError={{ show: (formProps.touched.application_date && formProps.errors.application_date), message: formProps.errors.application_date }}
                                                    />
                                                    <PhTextInput
                                                        editable={item?.status == 'pending'}
                                                        required={item?.status == 'pending'}
                                                        value={formProps.values.batch}
                                                        onRef={r => refs.batch = r}
                                                        labelTitle={'Lote da vacina'}
                                                        placeholder="000/00"
                                                        onChangeText={(text) => formProps.setFieldValue('batch', text)}
                                                        onBlur={formProps.handleBlur('batch')}
                                                        onSubmitEditing={() => Keyboard.dismiss()}
                                                        fieldHasError={{ show: (formProps.touched.batch && formProps.errors.batch), message: formProps.errors.batch }}
                                                    />
                                                </View>

                                            </>
                                            : null
                                    }

                                    {/* REMOVE VACCINE */}
                                    {
                                        item?.status == 'pending' ?
                                            <>
                                                <PhDivider />
                                                <View style={{ padding: measures.xSpace }}>
                                                    <PhText header style={{ marginBottom: 10 }}>Não vai aplicar essa vacina?</PhText>
                                                    <PhText paragraph style={{ marginBottom: measures.ySpace }}>{`Caso você não vá aplicar esta vacina em seu pet, você poderá remove-la da sua carteira.`}</PhText>
                                                    <Pressable onPress={handleOpenRemoveVaccineRBSheet}>
                                                        <PhRow justifyStart noFlex>
                                                            <FontAwesome5 name={'trash-alt'} color={colors.danger} size={22} />
                                                            <PhText subtitle style={{ color: colors.danger, marginLeft: 5 }}>Remover vacina</PhText>
                                                        </PhRow>
                                                    </Pressable>
                                                </View>
                                            </>
                                            : null
                                    }

                                </>
                        }

                        <RBSheet
                            animationType={'fade'}
                            ref={refRBSheet}
                            height={276}
                            customStyles={{
                                container: {
                                    borderTopRightRadius: 18,
                                    borderTopLeftRadius: 18,
                                    backgroundColor: colors.WHITE,
                                    paddingTop: measures.ySpace
                                },
                                draggableIcon: {
                                    backgroundColor: colors.DARK
                                }
                            }}>
                            <ScrollView>

                                <View style={{ marginHorizontal: measures.xSpace, marginBottom: measures.ySpace }}>
                                    <PhText header style={{ marginBottom: 10 }}>
                                        {`Deseja remover esta dose da vacina?`}
                                    </PhText>

                                    <PhText paragraph style={{ color: colors.TEXT_DISABLED }}>
                                        {`Caso você remova esta dose, não poderá adicionar no futuro.`}
                                    </PhText>
                                </View>
                            </ScrollView>

                            <PhDivider />

                            <View style={{ flexDirection: 'row', marginBottom: measures.bottomSpace, marginTop: measures.xSpace }}>

                                <PhButton
                                    textColor={colors.dark}
                                    borderColor={colors.dark25}
                                    outline
                                    onPress={() => refRBSheet.current.close()}
                                    style={{ flex: 1 }}
                                    containerStyle={{ marginRight: 10 }}
                                >
                                    Cancelar
                                </PhButton>
                                <PhButton
                                    onPress={handleRemoveVaccine}
                                    style={{ flex: 1 }}
                                    containerStyle={{ marginLeft: 10 }}
                                >
                                    Sim, remover
                                </PhButton>
                            </View>
                        </RBSheet>
                    </PhScrollView >
                )
            }
        </Formik >
    )
}
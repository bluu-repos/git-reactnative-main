import React, { useEffect, useState } from 'react'
import { Image, Pressable, View } from 'react-native'
import { useSelector } from 'react-redux'
import { PhLink } from '../../phTemplates/buttons'
import { PhRow, PhScrollView } from '../../phTemplates/containers'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import UserInfoService from '../../services/UserInfoService'

export default function MissionsFiltersScreen(props) {
    const userInfo = useSelector(state => state.UserInfoReducer)
    const screenTitle = `Filtros (${userInfo?.missionsFilters?.count})`
    const userInfoService = new UserInfoService()

    const [statusOptions, setStatusOptions] = useState([
        {
            key: '',
            value: 'Todos',
            selected: true
        },
        {
            key: 'new',
            value: 'Novas',
            selected: false
        },
        {
            key: 'on_going',
            value: 'Em andamento',
            selected: false
        },
        {
            key: 'late',
            value: 'Atrasadas',
            selected: false
        },
        {
            key: 'done',
            value: 'Finalizadas',
            selected: false
        },
    ])

    const [pillarsOptions, setPillarOptions] = useState([
        {
            key: 'health',
            value: 'Saúde',
            checked: false
        },
        {
            key: 'nutrition',
            value: 'Nutrição',
            checked: false
        },
        {
            key: 'hygiene',
            value: 'Higiene',
            checked: false
        },
        {
            key: 'behavior',
            value: 'Comportamento',
            checked: false
        },
        // {
        //     key: 'vaccination',
        //     value: 'Vacinas',
        //     checked: false
        // },
    ])

    useEffect(() => {
        setStatusOptions(so => so.map(elem => ({ ...elem, selected: userInfo?.missionsFilters?.progress == elem.key })))
        setPillarOptions(po => po.map(elem => ({ ...elem, checked: userInfo?.missionsFilters?.pillars.includes(elem.key) })))
    }, [])

    const handleStatusOptionSelect = (item) => {
        setStatusOptions(so => so.map(elem => ({ ...elem, selected: item == elem })))
        userInfoService.updateMissionsStatusFilter(item)
    }

    const handlePillarOptionCheck = (item) => {
        let po = pillarsOptions
        po = po.map(elem => ({ ...elem, checked: item == elem ? !item.checked : elem.checked }))
        setPillarOptions(po)
        let fs = po.filter(e => e.checked).map(e => e.key)
        userInfoService.updateMissionsPillarsFilters(fs)
    }

    const handleClearFilters = () => {
        setStatusOptions(so => so.map(elem => ({ ...elem, selected: elem.key ? false : true })))
        setPillarOptions(po => po.map(elem => ({ ...elem, checked: false })))
        userInfoService.clearMissionsFilters()
    }

    return (
        <PhScrollView
            {...props}
            screenTitle={screenTitle}
            setHeaderOptions={{
                headerRight: () => <PhLink onPress={handleClearFilters} containerStyle={{ marginRight: measures.xSpace }}>Limpar filtros</PhLink>
            }}>
            <View style={{ marginHorizontal: measures.xSpace }}>
                <PhText pagesubtitle style={{ marginBottom: 7, marginTop: measures.xSpace }}>{screenTitle}</PhText>
                <PhText paragraph style={{ marginBottom: measures.ySpace }}>Aqui você pode escolher como deseja visualizar suas missões.</PhText>
                <View style={{ marginBottom: measures.ySpace }}>
                    <PhText header>Status</PhText>
                    {
                        statusOptions.map((elem, index) => (
                            <Pressable onPress={() => handleStatusOptionSelect(elem)} key={index}>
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

                <View style={{ marginBottom: measures.bottomSpace }}>
                    <PhText header>Pilares</PhText>
                    {
                        pillarsOptions.map((elem, index) => (
                            <Pressable onPress={() => handlePillarOptionCheck(elem)} key={index}>
                                <PhRow style={{ paddingVertical: measures.ySpace, borderBottomWidth: 2, borderColor: colors.BORDER_COLOR }}>
                                    <PhText paragraph>{elem.value}</PhText>
                                    {
                                        elem.checked ?
                                            <Image source={require('../../assets/img/checked_icon.png')} />
                                            :
                                            <Image source={require('../../assets/img/unchecked_icon.png')} />
                                    }
                                </PhRow>
                            </Pressable>
                        ))
                    }
                </View>
            </View>
        </PhScrollView>
    )
}
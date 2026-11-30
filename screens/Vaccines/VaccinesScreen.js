import { LinearGradient } from 'expo-linear-gradient'
import moment from 'moment'
import React, { useEffect, useMemo, useState } from 'react'
import { Image, Platform, Pressable, ScrollView, View } from 'react-native'
import { useSelector } from 'react-redux'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhProgressBar } from '../../phTemplates/components'
import { PhCenter, PhEmptyStateContainer, PhFlatList, PhRow, PhSafeAreaContainer } from '../../phTemplates/containers'
import { PhText } from '../../phTemplates/typography'
import { HelperService } from '../../services/HelperService'
import { VaccinesService } from '../../services/VaccinesService'
import { PhButton } from '../../phTemplates/buttons'

export default function VaccinesScreen(props) {
    const screenTitle = 'Vacinas'

    const vaccinesService = new VaccinesService()
    const helper = new HelperService()

    const session = useSelector(state => state.SessionReducer)

    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [loadingMore, setLoadingMore] = useState(false)
    const [hasMore, setHasMore] = useState(false)
    const [items, setItems] = useState([])
    const [currentTab, setCurrentTab] = useState('pending')
    const [filters, setFilters] = useState({
        pet_id: session?.pet?.id || '',
        status: 'pending',
        page: 1,
        loadMore: false,
    })

    const tabs = [
        { key: 'pending', label: 'Pendentes' },
        { key: 'concluded', label: 'Aplicadas' }
    ]

    useEffect(() => {
        const focus = props.navigation.addListener('focus', () => {
            if (session && session?.pet) {
                setLoading(true)
                getItems()
            }
        })
        return focus
    }, [props.navigation])

    useEffect(() => {
        if (session && session?.pet) {
            getItems()
        }
    }, [filters])

    function handleList(type, params) {
        switch (type) {
            case 'loadMore':
                setLoadingMore(true)
                setFilters((filters) => ({ ...filters, page: filters.page + 1, loadMore: true }))
                break;
            case 'changeTab':
                setLoading(true)
                setCurrentTab(params.status)
                setFilters((filters) => ({ ...filters, status: params.status, q: '', page: 1, loadMore: false }))
                break;
            case 'refresh':
                setRefreshing(true)
                setFilters((filters) => ({ ...filters, page: 1, loadMore: false }))
                break;
        }
    }

    async function getItems() {
        try {
            let res = await vaccinesService.list(filters)
            if (res.status) {
                setItems(items => filters.loadMore ? [...items, ...res.data] : res.data)
                setHasMore(res.next_page_url)
            }
        } catch (error) {
            console.log(`ERRO NO GET ITEMS DA VaccinesScreen:`, error)
        } finally {
            setLoading(false)
            setRefreshing(false)
            setLoadingMore(false)
        }
    }

    const EmptyState = () => (
        <PhEmptyStateContainer />
    )

    const ListItem = ({ item, index }) => {
        const styles = {
            container: {
                marginTop: index == 0 ? measures.ySpace : 0,
                marginHorizontal: measures.xSpace,
                marginBottom: measures.ySpace,
                padding: measures.xSpace,
                borderWidth: 2,
                borderColor: colors.BORDER_COLOR,
                borderRadius: 16
            }
        }

        const getSubStatusLabel = () => {
            switch (item.status) {
                case 'pending':
                    if (moment(item.recommended_date).isBefore() && item?.status == 'pending') {
                        return <PhText label style={{ color: colors.danger }}>Atrasada</PhText>
                    }
                    return <PhText label style={{ color: colors.primary }}>Pendente</PhText>
                case 'concluded':
                    return <PhText label style={{ color: colors.success }}>Aplicada</PhText>
                case 'canceled':
                    return
                    return <PhText label style={{ color: colors.danger }}>Cancelada</PhText>
                default:
                    break;
            }
        }

        const handleGoToDetails = () => {
            props.navigation.navigate('ModalStack', { screen: 'VaccineDetail', params: { vaccine: item } })
        }

        return <Pressable style={styles.container} onPress={handleGoToDetails}>
            <PhText label style={{ color: colors.TEXT_DISABLED }}>{item.vaccine.single_dose ? 'Dose Única' : helper.getVaccineDose(item)} </PhText>
            <PhText subtitle style={{ marginBottom: 10 }}>{item?.vaccine?.title}</PhText>
            <PhProgressBar
                value={helper.getVaccinePercentage(item)}
                max={100}
                style={{ marginBottom: 10, activeColor: helper.getVaccineProgressBarColor(item) }} />
            <PhRow>
                <PhRow justifyStart>
                    <Image source={require('../../assets/img/flag_icon_muted.png')} style={{ marginRight: 5 }} />
                    <PhText label style={{ color: colors.dark50 }}>{helper.getVaccineStatusLabel(item)}</PhText>
                </PhRow>
                {getSubStatusLabel()}
            </PhRow>
        </Pressable>
    }

    const Header = () => (
        <PhText label style={{ color: colors.TEXT_DISABLED, marginTop: measures.ySpace, marginHorizontal: measures.xSpace }}>
            {`Você tem ${items.length} ${items.length == 1 ? 'vacina' : 'vacinas'} ${currentTab == 'pending' ? 'pendentes' : 'aplicadas'}`}
        </PhText>
    )

    const Tabs = useMemo(() => {
        const tabStyles = {
            tab: {
                borderRadius: 37,
                paddingHorizontal: 10,
                backgroundColor: colors.dark5,
                marginRight: 10,
                height: 28,
                justifyContent: 'center',
                paddingTop: 2,
                paddingBottom: Platform.OS == 'android' ? 5 : 2,
            },
        }
        return <View style={{ marginHorizontal: measures.xSpace, flexDirection: 'row', marginBottom: measures.ySpace }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }} >
                {
                    tabs.map((elem, index) => (
                        <Pressable
                            key={index}
                            onPress={() => handleList('changeTab', { status: elem.key })}>
                            {
                                currentTab == elem.key ?
                                    <LinearGradient
                                        colors={colors.primaryGradient}
                                        start={measures.primaryGradientStart}
                                        end={measures.primaryGradientEnd}
                                        style={{ ...tabStyles.tab }}
                                    >
                                        <PhText subtitle style={{ color: colors.WHITE }}>{elem.label}</PhText>
                                    </LinearGradient>
                                    :
                                    <View style={tabStyles.tab}>
                                        <PhText subtitle style={{ color: colors.dark50 }}>{elem.label}</PhText>
                                    </View>
                            }
                        </Pressable>
                    ))
                }
            </ScrollView>
        </View>
    }, [currentTab])

    return (
        <PhSafeAreaContainer mode={'onlyHorizontal'}>
            {
                session && session?.pet ?
                    <>
                        <View style={{ borderBottomWidth: session ? 2 : 0, borderColor: colors.BORDER_COLOR, marginTop: measures.ySpace }}>
                            {Tabs}
                        </View>
                        <PhFlatList
                            {...props}
                            screenTitle={screenTitle}
                            hasAnimation={false}
                            loading={loading}
                            refreshing={refreshing}
                            onRefreshList={() => handleList('refresh')}
                            length={items?.length}
                            hasMore={hasMore}
                            loadingMore={loadingMore}
                            handleLoadMore={() => handleList('loadMore')}
                            flatListProps={{
                                data: items,
                                scrollToTop: false,
                                renderItem: ({ item, index }) => <ListItem item={item} index={index} />,
                                keyExtractor: (item, index) => String(index),
                                ListEmptyComponent: <EmptyState />,
                                ListHeaderComponent: <Header />
                            }}
                        />
                    </>
                    :
                    <PhCenter>
                        <Image source={require('../../assets/img/user_as_guest_icon_1.png')} style={{ marginBottom: measures.ySpace }} />
                        <PhText header>Cadastre um pet primeiro</PhText>
                        <PhText paragraph style={{ textAlign: 'center', marginBottom: measures.ySpace }}>{`Antes de começar, precisamos\nsaber quem é seu pet.`}</PhText>
                        <PhButton
                            gradient
                            center
                            onPress={() => props.navigation.navigate('LooseScreens', { screen: 'RegisterMyPet' })}>Cadastrar meu pet</PhButton>
                    </PhCenter>
            }
        </PhSafeAreaContainer>
    )
}

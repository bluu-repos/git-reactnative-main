import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'
import { useSelector } from 'react-redux'
import { PhButton, PhLink } from '../../phTemplates/buttons'
import { PhCenter, PhEmptyStateContainer, PhFlatList, PhRow } from '../../phTemplates/containers'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { PetsService } from '../../services/PetsService'
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons'
import environment from '../../environment'

export default function PetHealthScreen(props) {
    const session = useSelector(state => state.SessionReducer)

    const screenTitle = 'Exames e RPVAR'
    const petsService = new PetsService()

    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [loadingMore, setLoadingMore] = useState(false)
    const [hasMore, setHasMore] = useState(false)
    const [items, setItems] = useState([])
    const [filters, setFilters] = useState({
        pet_id: session?.pet?.id,
        page: 1,
        loadMore: false,
    })

    useEffect(() => {
        const focus = props.navigation.addListener('focus', () => {
            setLoading(true)
            getItems()
        })
        return focus
    }, [props.navigation])

    useEffect(() => {
        getItems()
    }, [filters])

    const handleList = (type, params) => {
        switch (type) {
            case 'loadMore':
                setLoadingMore(true)
                setFilters((filters) => ({ ...filters, page: filters.page + 1, loadMore: true }))
                break;
            case 'refresh':
                setRefreshing(true)
                setFilters((filters) => ({ ...filters, page: 1, loadMore: false }))
                break;
        }
    }

    const getItems = async () => {
        try {
            let res = await petsService.listHealthTests(filters)
            if (res.status) {
                setItems(items => filters.loadMore ? [...items, ...res.data] : res.data)
                setHasMore(res.next_page_url)
            }
        } catch (error) {
            console.log(`ERRO NO GET ITEMS DA PetHealthScreen:`, error)
        } finally {
            setLoading(false)
            setRefreshing(false)
            setLoadingMore(false)
        }
    }

    const handleAddHealthTest = () => {
        props.navigation.navigate('LooseScreens', { screen: 'AddHealthTest' })
    }

    const handleItemClicked = (item) => {
        props.navigation.navigate('LooseScreens', { screen: 'FileViewer', params: { uri: environment.baseImgUrl + item?.file, title: item?.title } })
    }

    const EmptyState = () => (
        <PhCenter>
            <PhText header>Nenhum item</PhText>
            <PhText paragraph style={{ textAlign: 'center', marginBottom: measures.ySpace }}>{`Você ainda não adicionou\nnenhum exame`}</PhText>
            <PhButton center gradient onPress={handleAddHealthTest}>Adicionar exames</PhButton>
        </PhCenter>
    )

    const ListItem = ({ item, index }) => (
        <Pressable key={index} onPress={() => handleItemClicked(item)}>
            <PhRow style={{ marginHorizontal: measures.xSpace, paddingVertical: measures.ySpace, borderBottomWidth: 2, borderColor: colors.BORDER_COLOR }}>
                <View>
                    <PhText paragraph>{item?.title}</PhText>
                    <PhText label style={{ color: colors.dark50 }}>{moment(item?.date).format('DD/MM/YYYY')}</PhText>
                </View>
                <FontAwesome5 name="chevron-right" size={15} color={colors.dark25} />
            </PhRow>
        </Pressable>
    )

    const Header = () => (
        <View style={{ marginHorizontal: measures.xSpace, marginTop: measures.ySpace }}>
            <PhText pagetitle style={{ marginBottom: 7 }}>{screenTitle}</PhText>
            <PhText paragraph>Aqui você pode adicionar todos os exames que você já realizou do seu pet</PhText>
        </View>
    )

    return (
        <PhFlatList
            {...props}
            setHeaderOptions={{
                headerRight: () => <PhLink
                    containerStyle={{ paddingHorizontal: measures.xSpace, minWidth: 163 }}
                    onPress={handleAddHealthTest}>
                    Adicionar exame
                </PhLink>
            }}
            // screenTitle={screenTitle}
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

    )
}

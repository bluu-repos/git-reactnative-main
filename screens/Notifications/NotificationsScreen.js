import { FontAwesome5 } from '@expo/vector-icons'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { Image, Pressable, View } from 'react-native'
import { PhEmptyStateContainer, PhFlatList, PhRow } from '../../phTemplates/containers'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { ChatService } from '../../services/ChatService'
import { HelperService } from '../../services/HelperService'
import { MissionsService } from '../../services/MissionsService'
import { NotificationsService } from '../../services/NotificationsService'
import PushNotificationService from '../../services/PushNotificationService'

export default function NotificationsScreen(props) {
    const screenTitle = 'Notificações'

    const notificationsService = new NotificationsService()
    const helper = new HelperService()
    const pushNotificationService = new PushNotificationService()

    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [loadingMore, setLoadingMore] = useState(false)
    const [hasMore, setHasMore] = useState(false)
    const [items, setItems] = useState([])

    const [filters, setFilters] = useState({
        type: 'push',
        page: 1,
        loadMore: false,
    })

    useEffect(() => {
        const focus = props.navigation.addListener('focus', () => {
            setLoading(true)
            getItems()
            pushNotificationService.setBadgeCount()
        })
        return focus
    }, [props.navigation])

    useEffect(() => {
        getItems()
    }, [filters])

    function handleList(type) {
        switch (type) {
            case 'loadMore':
                setLoadingMore(true)
                setFilters((filters) => ({ ...filters, page: filters.page + 1, loadMore: true }))
                break;
            case 'refresh':
                setRefreshing(true)
                setFilters((filters) => ({ ...filters, search: '', page: 1, loadMore: false }))
                break;
        }
    }

    const getItems = async () => {
        try {
            let res = await notificationsService.list(filters)
            if (res.status) {
                setItems(items => filters.loadMore ? [...items, ...res.data] : res.data)
                setHasMore(res.next_page_url)
            }
        } catch (error) {
            console.log(`ERRO NO GET ITEMS DA NotificationsScreen:`, error)
        } finally {
            setLoading(false)
            setRefreshing(false)
            setLoadingMore(false)
        }
    }

    const handleGoToNotificationsSettings = () => {
        props.navigation.navigate('LooseScreens', { screen: 'NotificationsSettings' })
    }

    const handleNotificationClicked = async (item) => {
        try {
            pushNotificationService.handleNotificationTapped(item)
        } catch (error) {
            console.log('ERRO NO HANDLE NOTIFICATION CLICKED NA NOTIFICATIONS SCREEN', error)
        }
    }

    const EmptyState = () => (
        <PhEmptyStateContainer />
    )

    const ListItem = ({ item, index }) => (
        <Pressable
            onPress={() => handleNotificationClicked(item)}
            style={{
                marginHorizontal: measures.xSpace,
                paddingVertical: measures.xSpace,
                borderBottomWidth: 1,
                borderColor: colors.BORDER_COLOR
            }}>
            <PhRow justifyStart alignStart>
                <Image source={helper.getNotificationIcon(item)} style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                    <PhText paragraph style={{ color: item.read ? colors.dark50 : colors.black }}>{item.title}</PhText>
                    <PhText label style={{ color: item.read ? colors.dark50 : colors.primary }}>{`${helper.getContentDate(item.created_at)} • ${moment(item.created_at).format('hh:mm')}`}</PhText>
                </View>
                {
                    !item.read ?
                        <FontAwesome5 name={'circle'} solid size={12} color={colors.primary} />
                        : null
                }
            </PhRow>
        </Pressable>
    )

    return (
        <PhFlatList
            {...props}
            hasAnimation={false}
            setHeaderOptions={{
                headerRight: () => <Pressable style={{ paddingHorizontal: measures.xSpace }} onPress={handleGoToNotificationsSettings}>
                    <Image source={require('../../assets/img/notifications_settings_icon.png')} />
                </Pressable>
            }}
            screenTitle={screenTitle}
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
            }}
        />

    )
}

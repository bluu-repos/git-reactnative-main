import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, FlatList, View } from 'react-native';
import { PhButton } from '../buttons';
import { PhSelectItem } from '../components';
import { PhSearchBarInput } from '../inputs';
import { colors, measures } from '../PhStyles';
import { PhText } from '../typography';
import PhEmptyStateContainer from './PhEmptyStateContainer';
import PhLoadingContainer from './PhLoadingContainer';
import PhSafeAreaContainer from './PhSafeAreaContainer';


interface PhSearchListScreenRouteParams {
    options: {
        type: string, // tipo de lista, baseado nisso faz o get
        title?: String, //titulo da tela 
        removeLast?: Boolean, // remove o ultimo objeto ( gambiarra )
        preSelectedItems?: Array, // um array com ids. Se existir, pre seleciona os itens na lista
        allowEmptySelection?: Boolean, // coloca o primeiro item da lista como opção pra nao selecionar nenhum dos itens (uma selecao vazia)
        allowMultiple?: Boolean, // se true, deixa selecionar multiplas opcoes na lista, devolvendo um array na resposta. Senao, devolve um objeto só
        showDescription?: Boolean, // se true, mostra uma linha a mais com a descricao do item (os itens a serem mostrados tem que ter uma key description)
        hasSearch?: Boolean, // se true, mostra a barrinha de pesquisa
    },
    SEARCH_LIST_RESPONSE_ID: String // key pra saber qual callback da resposta chamar (definida em cada tela, separado)
}

export default function PhSearchListScreen(props) {
    const EMPTY_OPTION_STRING_KEY = 'EMPTY_OPTION_STRING_KEY'
    const options = props.route.params.options
    const SEARCH_LIST_RESPONSE_ID = props.route.params.SEARCH_LIST_RESPONSE_ID || 'SEARCH_LIST_DEFAULT_RESPONSE_ID'
    const [isRefreshing, setRefreshing] = useState(false)
    const [loading, setLoading] = useState(false)
    const [items, setItems] = useState([])
    const [filteredItems, setFilteredItems] = useState([])
    const styles = {
        viewContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 12,
            paddingHorizontal: measures.xSpace

        },

    }

    useEffect(() => {
        props.navigation.setOptions({
            headerRight: () => filteredItems?.some(s => s.selected) ? <PhButton link containerStyle={{ paddingBottom: 0 }} textStyle={{ color: colors.secondary }} onPress={() => handleContinue()} >{'Concluir'}</PhButton> : null
        })
    }, [filteredItems])

    useEffect(() => {



        setLoading(true)
        getItems()


    }, [])


    async function getItems() {

        let items = []

        switch (options.type) {
            case 'example':

                const r = [
                    { id: 'male', name: '1' },
                    { id: 'female', name: '2' },
                    { id: 'all', name: '3' },
                ]
                items = r
                preSelectItems(options.preSelectedItems, r)
                setLoading(false)
                setRefreshing(false)
                break;

            default:
                setLoading(false)
                break;

        }
        if (options.allowEmptySelection) {
            items.unshift({
                id: EMPTY_OPTION_STRING_KEY,
                name: 'Nenhum'
            })
        }
        setItems(items)
    }


    function preSelectItems(selectedItems, array) {
        const preSelectedItems = selectedItems || []
        if (preSelectedItems.length > 0) {
            array.map(it => {
                it.selected = preSelectedItems.some(y => it.id == y)
            })
        }
        setFilteredItems(array)
    }


    function refreshItems() {
        setRefreshing(true)
        getItems(options)
    }

    function filter(string) {
        let reg = /[\u0300-\u036f]/g
        var f = filteredItems.map(r => ({
            ...r,
            hidden: !(r.name && r.name.toLowerCase().normalize('NFD').replace(reg, '').includes(string.toLowerCase().normalize('NFD').replace(reg, '')) || string == '')
        }))
        setFilteredItems(f)

    }

    function handleItemPressed(item) {
        try {
            if (options.allowMultiple) {
                setFilteredItems(filteredItems.map(it => {
                    if (options.allowEmptySelection) {
                        if (item.id == EMPTY_OPTION_STRING_KEY) {
                            return { ...it, selected: it.id == item.id }
                        } else {
                            return { ...it, selected: it.id == EMPTY_OPTION_STRING_KEY ? false : it.id == item.id ? !it.selected : it.selected }
                        }
                    } else {
                        return { ...it, selected: it.id == item.id ? !it.selected : it.selected }
                    }
                }))
            } else {
                setFilteredItems(filteredItems.map(it => {
                    return { ...it, selected: item.id == it.id }
                }))
            }
        } catch (e) {
            console.log('erro no selected', e)
            // Alert.alert(JSON.stringify(e))
        }
    }

    function handleContinue() {
        try {
            let item = filteredItems.filter(it => it.selected)

            if (item[0] && item[0].id == EMPTY_OPTION_STRING_KEY) {
                item = []
            }
            props.navigation.goBack()
            DeviceEventEmitter.emit(SEARCH_LIST_RESPONSE_ID,
                { type: options.type, item: options.allowMultiple ? item : item[0] }
            )
        } catch (e) {
            console.log('erro no continue', e)
            // Alert.alert(JSON.stringify(e))
        }
    }

    return (

        <PhSafeAreaContainer statusBarStyle={{ barStyle: 'dark-content', backgroundColor: colors.WHITE }}  >
            {
                loading ? <PhLoadingContainer /> :
                    <FlatList
                        contentContainerStyle={{ flexGrow: 1 }}
                        data={filteredItems}
                        keyExtractor={(item) => String(item.id)}
                        renderItem={({ item }) => (
                            !item.hidden ? <PhSelectItem onPress={() => handleItemPressed(item)} selected={item.selected}>

                                {
                                    options.showDescription ?
                                        <View style={{ flex: 1, paddingRight: measures.xSpace }}>
                                            <PhText action>{item.name}</PhText>
                                            <PhText paragraph style={{ color: colors.TEXT_PLACEHOLDER }} >{item.description}</PhText>
                                        </View>
                                        :
                                        <PhText paragraph>{item.name}</PhText>

                                }


                            </PhSelectItem> : null
                        )}
                        refreshing={isRefreshing}
                        onRefresh={() => refreshItems()}
                        scrollEventThrottle={16}
                        ListHeaderComponent={
                            <>
                                <PhText header style={{ paddingHorizontal: measures.ySpace }} >{options.title || 'Pesquisar'}</PhText>
                                {
                                    options.hasSearch === undefined || props.hasSearch === true ? <PhSearchBarInput onSearchChanged={(string) => filter(string)} /> : null
                                }
                            </>
                        }
                        ListEmptyComponent={<PhEmptyStateContainer />}
                    >
                    </FlatList>
            }
        </PhSafeAreaContainer>

    )


}

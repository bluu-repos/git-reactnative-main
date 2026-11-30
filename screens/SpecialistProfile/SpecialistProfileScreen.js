import { FontAwesome5 } from '@expo/vector-icons'
import React, { useEffect, useState } from 'react'
import { Image, View } from 'react-native'
import environment from '../../environment'
import { PhDivider } from '../../phTemplates/components'
import { PhRow } from '../../phTemplates/containers'
import PhScrollView from '../../phTemplates/Containers/PhScrollView'
import { colors, measures } from '../../phTemplates/PhStyles'
import { PhText } from '../../phTemplates/typography'
import { HelperService } from '../../services/HelperService'
import UserService from '../../services/UserService'

export default function SpecialistProfileScreen(props) {
    const screenTitle = ''
    const userService = new UserService()
    const helper = new HelperService()
    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const { specialistId } = props.route.params
    const [specialist, setSpecialist] = useState()

    useEffect(() => {
        setLoading(true)
        getItem()
    }, [])

    function refresh() {
        setRefreshing(true)
        getItem()
    }

    async function getItem() {
        try {
            let res = await userService.show(specialistId)
            if (res.status) {
                setSpecialist(res.data)
            }
        } catch (error) {
            console.log('ERRO NO GET ITEM NA SpecialistProfileScreen:', error)
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }

    const Content = () => {
        const styles = {
            image: {
                marginBottom: measures.ySpace,
                width: 50,
                height: 50,
                borderRadius: 25
            },
            textSpace: {
                marginBottom: 10
            },
            listItem: {
                paddingVertical: measures.ySpace,
                borderBottomWidth: 2,
                borderColor: colors.BORDER_COLOR
            }
        }
        return <View style={{ marginBottom: measures.bottomSpace }}>
            <View style={{ padding: measures.xSpace }}>
                <Image source={{ uri: environment.baseImgUrl + specialist?.specialist_info?.image }} style={styles.image} />
                <PhText header style={styles.textSpace}>{specialist?.name}</PhText>
                <PhText paragraph>{specialist?.specialist_info?.bio}</PhText>
            </View>
            <PhDivider />
            <View style={{ padding: measures.xSpace }}>
                <PhText header style={styles.textSpace}>Minha formação</PhText>
                <PhText paragraph >{specialist?.specialist_info?.education}</PhText>
            </View>
            <PhDivider />
            <View style={{ padding: measures.xSpace }}>
                <PhText header style={styles.textSpace}>Minhas especialidades</PhText>
                {
                    specialist?.specialist_info?.specialties.split('|').map((elem, index) => (
                        <PhRow key={index} style={styles.listItem}>
                            <PhText paragraph>{helper.getPillarLabel(elem)}</PhText>
                            <FontAwesome5 name={'check'} color={colors.primary} size={15} />
                        </PhRow>
                    ))
                }
            </View>
        </View>
    }

    return (
        <PhScrollView
            {...props}
            loading={loading}
            refreshing={refreshing}
            screenTitle={screenTitle}
            onRefresh={() => refresh()}
        >
            <Content />
        </PhScrollView>
    )
}
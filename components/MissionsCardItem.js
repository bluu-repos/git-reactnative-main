import moment from 'moment'
import React from 'react'
import { Image, Pressable, View } from 'react-native'
import { PhProgressBar } from '../phTemplates/components'
import { PhRow } from '../phTemplates/containers'
import { colors, measures } from '../phTemplates/PhStyles'
import { PhText } from '../phTemplates/typography'
import { HelperService } from '../services/HelperService'

export default function MissionsCardItem({ item, index, onPress, length, type }) {
    const helper = new HelperService()

    const styles = {
        container: type == 'vertical' ?
            {
                marginHorizontal: measures.xSpace,
                marginBottom: measures.ySpace,
                marginTop: index == 0 ? measures.xSpace : 0,
            }
            :
            {
                width: 300,
                marginRight: index + 1 == length ? measures.xSpace * 2 : measures.xSpace,
            }
    }

    const getSubStatusLabel = () => {
        if (moment(item.due_date).isBefore() && item?.status == 'active') {
            return <PhText label style={{ color: colors.danger }}>Atrasada!</PhText>
        }
        if (item.new && moment(item.due_date).isAfter()) {
            return <PhText label style={{ color: colors.primary }}>Novo!</PhText>
        }
    }

    return (
        <Pressable
            onPress={onPress}
            style={{
                padding: measures.xSpace,
                borderWidth: 2,
                borderColor: colors.BORDER_COLOR,
                borderRadius: 16,
                ...styles.container
            }}>
            <PhRow alignStart style={{ marginBottom: measures.ySpace }}>
                <PhRow justifyStart>
                    <Image source={helper.getPillarIcon(item.pillar)} style={{ marginRight: 10 }} />
                    <View style={{ flex: 1 }}>
                        <PhText subtitle>{helper.getPillarLabel(item.pillar)}</PhText>
                        <PhText label style={{ color: colors.dark50 }}>{item.title}</PhText>
                    </View>
                </PhRow>
                <Image source={helper.getCheckboxIcon(item.status)} />
            </PhRow>
            <PhText paragraph style={{ marginBottom: measures.ySpace }}>{item.short_description}</PhText>
            {/* <PhText label style={{ color: colors.TEXT_DISABLED, marginBottom: 10 }}>Duração: {helper.getDuration(item)}</PhText> */}
            <PhProgressBar
                value={helper.getMissionPercentage(item)}
                max={100}
                style={{ marginBottom: 10, activeColor: helper.getMissionProgressBarColor(item) }} />
            <PhRow>
                <PhRow justifyStart>
                    <Image source={require('../assets/img/flag_icon.png')} style={{ marginRight: 5 }} />
                    <PhText label style={{ color: colors.dark50 }}>{helper.getMissionStatusLabel(item)}</PhText>
                </PhRow>
                {getSubStatusLabel()}
            </PhRow>
        </Pressable>
    )
}
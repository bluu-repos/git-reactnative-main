import moment from 'moment';
import React, { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { PhRow } from '../../phTemplates/containers';
import { colors, measures } from '../../phTemplates/PhStyles';
import { PhText } from '../../phTemplates/typography';
import ImageView from "react-native-image-viewing";

const DEFAULT_MESSAGE_RADIUS = 20

/** RIGHT CHAT BUBBLE */

function RightChatBubble({ currentMessage }) {

    const styles = {
        bubble: {
            borderRadius: DEFAULT_MESSAGE_RADIUS,
            borderBottomRightRadius: 0,
            backgroundColor: colors.primary25,
            paddingVertical: 10,
            paddingHorizontal: currentMessage.image ? 10 : 15,
        },
        text: {
            color: colors.black,
        }
    }
    return (
        <View style={{ alignItems: 'flex-end' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'flex-end', maxWidth: measures.screenHeight * 0.35 }} >
                <View style={styles.bubble} >
                    {
                        currentMessage.image ? <MessageImageContainer currentMessage={currentMessage} /> : null
                    }
                    {
                        currentMessage.text ? <PhText paragraph style={styles.text} >{currentMessage.text}</PhText> : null
                    }
                </View>
                {/* <Image source={currentMessage.user.avatar} style={{ width: 30, height: 30, marginLeft: 5, borderRadius: 15 }} /> */}
            </View>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-end',
                marginVertical: 5,
                marginRight: 2
            }}>
                <PhText caption style={{ color: colors.dark50 }}>{moment(currentMessage.time).format('DD/MM/YY HH:mm')}</PhText>
                {/* {
                    <MaterialCommunityIcons name="check-all" size={16} color={currentMessage.read ? colors.lightBlue : colors.lightGray} />
                } */}
            </View>
        </View >
    )
}









/** LEFT CHAT BUBBLE */

function LeftChatBubble({ currentMessage }) {

    const styles = {
        bubble: {
            borderBottomLeftRadius: 0,
            borderRadius: DEFAULT_MESSAGE_RADIUS,
            backgroundColor: colors.dark10,
            paddingVertical: 10,
            paddingHorizontal: currentMessage.image ? 10 : 15,
        },
        text: {
            color: colors.black,
        }
    }
    return (
        <View style={{ marginRight: 10, flex: 1 }}>
            <PhRow>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', maxWidth: measures.screenHeight * 0.35 }} >
                    {/* <Image source={currentMessage.user.avatar} style={{ width: 30, height: 30, marginRight: 5, borderRadius: 15 }} /> */}
                    <View style={styles.bubble} >
                        {
                            currentMessage.image ? <MessageImageContainer currentMessage={currentMessage} /> : null
                        }
                        {
                            currentMessage.text ? <PhText paragraph style={styles.text} >{currentMessage.text}</PhText> : null
                        }
                    </View>
                </View>
            </PhRow>
            <PhRow aligntStart justifyStart style={{ marginVertical: 5 }}>
                <PhText caption style={{ paddingRight: 2, color: colors.dark50 }}>{moment(currentMessage.time).format('DD/MM/YY HH:mm')}</PhText>
            </PhRow>
        </View>
    )
}

function MessageImageContainer({ currentMessage }) {
    const [zoomVisible, setZoomVisible] = useState(false)
    const styles = {
        image: {
            height: 120,
            width: 120 / 3 * 4,
            borderRadius: DEFAULT_MESSAGE_RADIUS - 7,
        }
    }

    return (
        <Pressable onPress={() => setZoomVisible(true)}>
            <Image style={styles.image} source={{ uri: `${currentMessage.image}` }} />
            <ImageView
                images={[{ uri: `${currentMessage.image}` }]}
                imageIndex={0}
                visible={zoomVisible}
                onRequestClose={() => setZoomVisible(false)}
            />
        </Pressable>
    )
}

export { RightChatBubble, LeftChatBubble };

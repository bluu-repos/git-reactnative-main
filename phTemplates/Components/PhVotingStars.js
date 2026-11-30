import { FontAwesome5 } from '@expo/vector-icons'
import React, { useState } from 'react'
import { Pressable, View } from 'react-native'
import { colors } from '../PhStyles'

export default function PhVotingStars(props) {
    const color = props.color || colors.primary
    const size = props.size || 20
    const loop = props.loop || 5
    const [rating, setRating] = useState(props.value || 0)

    function isSolid(b) {
        return rating >= b ? color : colors.dark25
    }

    function handlePress(index) {
        if (rating == (index + 1)) {
            setRating(index)
            props.onPress(index)
        } else {
            setRating(index + 1)
            props.onPress(index + 1)
        }
    }

    return (
        <View style={{ flexDirection: 'row' }}>
            {
                Array(loop).fill().map((elem, index) => (
                    <Pressable onPress={() => handlePress(index)} key={index} disabled={props.disabled}>
                        <FontAwesome5
                            key={index}
                            style={{ marginRight: 5 }}
                            name={'star'}
                            size={size}
                            solid
                            color={isSolid(index + 1)} />
                    </Pressable>
                ))
            }
        </View>
    )
}
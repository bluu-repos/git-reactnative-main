import { LinearGradient } from 'expo-linear-gradient';
import React, { useImperativeHandle, useRef } from 'react';
import { Animated, View } from 'react-native';
import { colors, measures } from '../PhStyles';


interface PhProgressBarProps {
    activeColor?: string,
    inactiveColor?: string,
    startPercentage?: number,
    endPercentage?: number,
    barHeight?: number,
    max: number,
    style?: any,
    rightIcon?: any,
    rightIcon?: any,
    gradientColors?: Array,
}


const PhProgressBar = React.forwardRef((props: PhProgressBarProps, ref) => {
    const startPercentage = `${props.startPercentage || 0}%`
    const endPercentage = `${props.endPercentage || 100}%`
    var width = 0
    var max = props.max
    const progress = useRef(new Animated.Value(0)).current

    const BAR_HEIGHT = props.barHeight || 10

    useImperativeHandle(
        ref,
        () => ({
            setBarProgress(p) {
                setProgress(p)
            },
        }),
    )

    if (props.value) {
        setProgress(props.value)
    }

    const styles = {
        emptyBar: {
            backgroundColor: props.inactiveColor || colors.PROGRESS_BAR_EMPTY_BG,
            borderRadius: 21,
            // marginHorizontal: measures.xSpace,
            height: BAR_HEIGHT,
            overflow: 'hidden'
        },
        filledBar: {
            borderRadius: 21,
            height: BAR_HEIGHT,
            backgroundColor: props.activeColor || colors.primary,
            width: progress.interpolate({
                inputRange: [0, max],
                outputRange: [startPercentage, endPercentage],
                useNativeDriver: false
            }),
        },
        labelsContainerStyle: {
            flexDirection: 'row',
            justifyContent: 'space-between'
        },

    }

    function setProgress(p) {
        Animated.timing(progress, {
            toValue: p,
            duration: 500,
            useNativeDriver: false
        }).start();
    }


    return (
        <View style={{ ...props.style }} >
            <View style={styles.labelsContainerStyle} >
                {props.rightIcon}
                {props.leftIcon}
            </View>
            <View style={styles.emptyBar} >
                <Animated.View style={{
                    borderRadius: 21,
                    height: BAR_HEIGHT,
                    backgroundColor: props.style?.activeColor || colors.primary,
                    width: progress.interpolate({
                        inputRange: [0, max - 1],
                        outputRange: [startPercentage, endPercentage],
                        useNativeDriver: false
                    }),
                }}>
                    {!props.style?.activeColor ?
                        <LinearGradient
                            locations={[0, 1]}
                            start={{ x: 0.0297, y: 0.5 }}
                            end={{ x: 2.832, y: 0.5 }}
                            colors={colors.primaryGradient}
                            style={{
                                position: 'absolute',
                                borderRadius: props.borderRadius || 21,
                                width: '100%',
                                height: '100%',
                                opacity: props.disabled ? 0.25 : 1
                            }}
                        />
                        : null
                    }
                </Animated.View>
            </View>
        </View>
    )
})

export default PhProgressBar
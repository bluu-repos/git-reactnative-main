import { FontAwesome5 } from '@expo/vector-icons'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import { DeviceEventEmitter, PixelRatio, Pressable, TouchableOpacity, View } from 'react-native'
import { HelperService } from '../../services/HelperService'
import { PhLink } from '../buttons'
import { PhLoadingContainer, PhRow, PhCenter } from '../containers'
import { colors, measures } from '../PhStyles'
import { PhText } from '../typography'

export default function PhCalendar(props) {
    const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'))
    const [selectedMonth, setSelectedMonth] = useState(moment())
    const [weeks, setWeeks] = useState([[], [], [], [], []])
    const [loading, setLoading] = useState(false)
    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab']
    const helper = new HelperService()

    useEffect(() => {
        setLoading(true)
        setupDate(selectedMonth)
    }, [selectedMonth])

    useEffect(() => {
        if (props.days && props.days.length > 0) {
            setupDate(selectedMonth)
        }
    }, [props.days])

    useEffect(() => {
        setLoading(true)
        setupDate(selectedMonth)
    }, [])

    useEffect(() => {
        try {
            const dis = weeks.find(r => r.filter(dd => !dd.disabled).length > 0).find(r => !r.disabled)
            if (dis) {
                setSelectedDate(dis.formattedDate)
                DeviceEventEmitter.emit('calendarDateChanged', { date: dis.formattedDate })
            }
        } catch (e) {
            setSelectedDate(null)
        }
    }, [weeks])

    function setupDate(date = moment()) {
        try {
            setTimeout(() => {
                setLoading(false)
            }, 500);
            const startOfMonth = date.clone().startOf('month')
            const startOfWeek = startOfMonth.clone().startOf('week')
            const today = moment().format('YYYY-MM-DD')

            var currDay = startOfWeek
            var newWeek = [[], [], [], [], [], []]

            for (let i = 0; i < 6; i++) { // semanas
                for (let j = 0; j <= 6; j++) { // dias
                    const formattedDate = currDay.format('YYYY-MM-DD')
                    const isCurrentMonth = date.format('YYYY-MM') == currDay.format('YYYY-MM')
                    const disabled = dayIsDisabled(currDay) || !isCurrentMonth
                    newWeek[i].push({
                        date: currDay,
                        currentDate: moment(formattedDate),
                        formattedDate,
                        day: currDay.format('D'),
                        isToday: today == formattedDate,
                        isCurrentMonth,
                        disabled
                    })
                    currDay.add(1, 'days')
                }
            }
            setWeeks(newWeek)
        } catch (error) {
            console.log('ERRO NO CATCH DO SETUP DATE DO PH CALENDAR', error)
        }
    }

    function dateSelected(day) {
        // if (props.enableDaySelection) {
        if (!day.disabled) {
            console.log(day)
            setSelectedDate(day.formattedDate)
            DeviceEventEmitter.emit('calendarDateChanged', { date: day.formattedDate })
        }
        // }
    }

    function dayIsDisabled(day) {
        // true -> dia desabilitado
        // false -> dia habilitado
        if (day.isBefore(moment(), 'day')) return true // se for no passado, desabilita 
        if (props.days.length) {
            //se nao estiver no dia da semana setado pelo psi, desabilita
            return !props.days.includes(moment(day).weekday())
        }
        return false
    }

    function handleChangeMonth(plus = true) {
        let month = selectedMonth.month()
        let year = selectedMonth.year()
        if (plus) {
            if (month == 11) {
                year = year + 1
                month = 0
            } else {
                month = month + 1
            }
        } else {
            if (month == 0) {
                year = year - 1
                month = 11
            } else {
                month = month - 1
            }
        }
        let m = String(month + 1)
        let date = moment(`${year}-${m.padStart(2, '0')}`)
        setSelectedMonth(date)
        setSelectedDate(date.format('YYYY-MM-DD'))
        DeviceEventEmitter.emit('calendarDateChanged', { date: date.format('YYYY-MM-DD') })
    }

    function getColor(day) {
        if (day.formattedDate == selectedDate) {
            return { color: colors.white, backgroundColor: colors.primary }
        } else if (day.disabled) {
            return { color: colors.dark25 }
        } else if (day.isToday) {
            return { color: colors.primary, backgroundColor: colors.primary15 }
        } else {
            return { color: colors.primary }
        }
    }

    const todayPressed = () => {
        const date = moment()
        setupDate(date)
        setSelectedMonth(date)
    }

    const styles = {
        calendarContainer: {
            borderTopWidth: 1,
            borderBottomWidth: 1,
            borderColor: colors.BORDER_COLOR,
            paddingVertical: 5,
            paddingHorizontal: measures.xSpace
        }
    }

    return (
        <>
            {
                loading ?
                    <PhLoadingContainer containerStyle={{ height: 335 }} /> :
                    <>
                        <PhRow noFlex style={{ paddingBottom: measures.ySpace }}>
                            <PhRow noFlex>
                                <Pressable onPress={() => handleChangeMonth(false)} style={{ paddingLeft: measures.xSpace }}>
                                    <FontAwesome5 name="chevron-circle-left" size={24} color={colors.primary} />
                                </Pressable>

                                <PhText subtitle style={{ paddingHorizontal: 10 }}>
                                    {selectedMonth.format('MMMM [de] YYYY').capitalizeFirst()}
                                </PhText>

                                <Pressable onPress={() => handleChangeMonth(true)} style={{ paddingRight: measures.xSpace }}>
                                    <FontAwesome5 name="chevron-circle-right" size={24} color={colors.primary} />
                                </Pressable>
                            </PhRow>
                            <PhLink containerStyle={{ paddingHorizontal: measures.xSpace }} onPress={todayPressed}>Hoje</PhLink>
                        </PhRow>

                        <View style={styles.calendarContainer}>
                            <PhRow>
                                {
                                    weekDays.map((weekDay, wdIndex) => (
                                        <PhCenter noFlex key={wdIndex} style={{ width: 30, height: 40 }}>
                                            <PhText label style={{ color: colors.dark }}>
                                                {weekDay}
                                            </PhText>
                                        </PhCenter>
                                    ))
                                }
                            </PhRow>

                            {
                                weeks.map((week, wIndex) => (
                                    <PhRow key={wIndex}>
                                        {
                                            week.map((day, dIndex) => (
                                                <Pressable
                                                    key={dIndex}
                                                    onPress={() => dateSelected(day)}
                                                    disabled={day.disabled}
                                                    style={{ height: 40, }}>
                                                    <PhCenter noFlex style={{ width: 30, height: 30, borderRadius: 15, ...getColor(day) }}>
                                                        <PhText paragraph={day.disabled} subtitle={!day.disabled} style={{ ...getColor(day) }}>
                                                            {day.day}
                                                        </PhText>
                                                    </PhCenter>
                                                </Pressable>
                                            ))
                                        }
                                    </PhRow>
                                ))
                            }
                        </View>
                    </>
            }
        </>
    )
}
import { FontAwesome5 } from '@expo/vector-icons';
import Constants from 'expo-constants';
import React from 'react';
import { Dimensions, Platform, TouchableOpacity } from 'react-native';

const colorPalette = {
    primary: '#CB0D87',
    primary1: `#fffdfe`,
    primary5: `#fdf3f9`,
    primary10: `#fae7f4`,
    primary15: `#f7dbed`,
    primary25: `#f2c1e1`,
    primary50: `#e586c3`,
    primary75: `#D94AA5`,
    dark1: `#fdfdfd`,
    dark5: `#f2f2f2`,
    dark10: `#e5e5e5`,
    dark15: `#d9d9d9`,
    dark25: `#bfbfbf`,
    dark50: `#808080`,
    dark75: `#404040`,
    dark: '#000000',
    white: '#FFFFFF',
    danger: '#E13C31',
    success: '#00A550',
    warning: '#FE8F00',
    health: '#E13C31',
    nutrition: '#FF6738',
    hygiene: '#00BCF6',
    vaccine: '#00D730',
    primaryGradient: ['#FF0078', '#003CBE'],
    primaryGradientWithOpacity: ['#FF007826', '#003CBE26'],
    healthGradient: ['#E13C31', '#5E1A15'],
    healthGradientWithOpacity: ['#E13C3126', '#5E1A1526'],
    nutritionGradient: ['#FF6738', '#D12020'],
    nutritionGradientWithOpacity: ['#FF673826', '#D1202026'],
    hygieneGradient: ['#00BCF6', '#0060F4'],
    hygieneGradientWithOpacity: ['#00BCF626', '#0060F426'],
    vaccineGradient: ['#00D730', '#00C8D5'],
    vaccineGradientWithOpacity: ['#00D73026', '#00C8D526'],
}

const THEME_COLORS = {
    PRIMARY_TEXT: colorPalette.dark,
    BACK_BUTTON_COLOR: colorPalette.dark25,
    SUCCESS_ALERT_BG: colorPalette.success,
    ERROR_ALERT_BG: colorPalette.danger,
    MESSAGE_ALERT_BG: '#343434',
    TEXT_DISABLED: colorPalette.dark50,
    BUTTON_BG_DISABLED: colorPalette.primary25,
    SWITCH_DISABLED_COLOR: colorPalette.dark15,
    SWITCH_TRACK_COLOR: colorPalette.dark15,
    SWITCH_PRIMARY_COLOR: colorPalette.primary,
    ERROR_MESSAGE_COLOR: colorPalette.danger,
    DARK: colorPalette.dark,
    WHITE: colorPalette.white,
    TEXT_PLACEHOLDER: colorPalette.dark50,
    BORDER_COLOR: colorPalette.dark5,
    LOADING_INDICATOR_COLOR: colorPalette.dark25,
    CHECKBOX_SELECTED: colorPalette.primary,
    CHECKBOX_NOT_SELECTED: colorPalette.dark15,
    SELECT_INPUT_DETAIL: colorPalette.dark25,
    PROGRESS_BAR_EMPTY_BG: colorPalette.dark10
}


const colors = {
    ...colorPalette,
    ...THEME_COLORS
}

const noSpace = {
    marginBottom: 0,
    marginTop: 0,
    marginLeft: 0,
    marginRight: 0,
    paddingBottom: 0,
    paddingTop: 0,
    paddingLeft: 0,
    paddingRight: 0,
}

const navOptions = {
    title: '',
    headerStyle: {
        backgroundColor: colors.WHITE,
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 0,
        height: Constants.statusBarHeight + 44,
    },
    headerTitleStyle: {
        fontFamily: 'BostonBold700',
        fontSize: 16,
        color: colorPalette.dark
    },
    headerTitleAlign: 'center',
    headerLeft: ((options) => {
        return (
            <TouchableOpacity
                activeOpacity={0.8}
                style={{ paddingLeft: measures.xSpace }}
                onPress={options.onPress}>
                <FontAwesome5 name="chevron-circle-left" size={24} color={colors.BACK_BUTTON_COLOR} />
            </TouchableOpacity>
        )
    }),
    headerTintColor: colors.primary,
}

const measures = {
    xSpace: 20,
    ySpace: 20,
    backButtonSize: 26,
    bottomSpace: Constants.statusBarHeight,
    statusBarHeight: Platform.OS == 'ios' ? Constants.statusBarHeight : Dimensions.get('screen').height - Dimensions.get('window').height,
    screenHeight: Dimensions.get('screen').height,
    screenWidth: Dimensions.get('screen').width,
    delayDuration: 130,
    tabBarHeight: Constants.statusBarHeight > 40 ? 80 : 60,
    cardHeightFix: Constants.statusBarHeight >= 44 ? 145 : 125,
    buttonRadius: 16,

    primaryGradientStart: { x: 0.0297, y: 0.5 },
    primaryGradientEnd: { x: 2.832, y: 0.5 },

    hygieneGradientStart: { x: 0.5, y: 0.5 },
    hygieneGradientEnd: { x: 1.585, y: 0.5 },

    nutritionGradientStart: { x: 0.5, y: 0.5 },
    nutritionGradientEnd: { x: 1.285, y: 0.5 },

    healthGradientStart: { x: 0.5, y: 0.5 },
    healthGradientEnd: { x: 1.697, y: 0.5 },

    vaccineGradientStart: { x: 0.0, y: 0.5 },
    vaccineGradientEnd: { x: 1.198, y: 0.5 },
}

export { colors, noSpace, measures, navOptions };


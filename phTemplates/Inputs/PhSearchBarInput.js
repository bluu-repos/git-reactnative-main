import { FontAwesome5 } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Keyboard, TextInput, View } from 'react-native';
import { PhButton } from '../buttons';
import { colors, measures } from '../PhStyles';
const PhSearchBarInput = (props) => {
    const [editing, setEditing] = useState(false)
    const [searchString, setSearchString] = useState('')
    function cancelEditing() {
        setEditing(false)
        Keyboard.dismiss()
        setSearchString('')
        props.onSearchSubmit && props.onSearchSubmit('')
    }


    const styles = {
        mainContainerStyle: {
            flexDirection: 'row',
            marginVertical: measures.ySpace,
            marginLeft: measures.xSpace,
            marginRight: measures.xSpace,
            height: 37
        },
        inputStyle: {
            fontSize: 16,
            flex: 1,
            color: colors.primary,
        },
        inputContainerStyle: {
            flex: 1,
            paddingHorizontal: 10,
            backgroundColor: colors.SEARCH_BAR_BG,
            flexDirection: 'row',
            alignItems: 'center',
            borderRadius: 10,
        },
        iconStyle: {
            paddingRight: 7
        },
        cancelBtn: {
            marginRight: 0,
            marginBottom: 0,
            paddingTop: 8,
            paddingBottom: 8,
        }
    }

    return (
        <>
            <View style={{ ...styles.mainContainerStyle, ...props.mainContainerStyle }}>
                <View style={{ ...styles.inputContainerStyle, ...props.inputContainerStyle }} >
                    <View style={styles.iconStyle} >
                        <FontAwesome5 name="search" size={14} color={colors.primary} />
                    </View>
                    <TextInput
                        keyboardAppearance={'dark'}
                        returnKeyType={'done'}
                        onFocus={() => setEditing(true)}
                        onBlur={() => cancelEditing()}
                        placeholder={`Pesquisar...`}
                        placeholderTextColor={colors.primary}
                        style={styles.inputStyle}
                        onChangeText={(txt) => {
                            if (props.onSearchChanged) {
                                props.onSearchChanged(txt)
                            }
                            setSearchString(txt)
                        }}
                        onSubmitEditing={() => {
                            cancelEditing();
                            Keyboard.dismiss()
                            props.onSearchSubmit && props.onSearchSubmit(searchString)
                        }}>
                    </TextInput>
                </View>
                {
                    editing && <PhButton link onPress={() => cancelEditing()} textStyle={{ ...props.cancelTextStyle }} containerStyle={styles.cancelBtn} > Cancelar </PhButton>
                }
            </View>
        </>
    )
}

export default PhSearchBarInput

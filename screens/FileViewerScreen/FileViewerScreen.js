import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import React from 'react';
import { Image } from 'react-native';
import PDFReader from 'rn-pdf-reader-js';
import { PhLink } from '../../phTemplates/buttons';
import { PhScrollView } from '../../phTemplates/containers';
import { measures } from '../../phTemplates/PhStyles';

export default function FileViewerScreen(props) {
    async function handleExport() {
        try {
            const random = Math.floor(Math.random() * 1000 + 1)
            const fileName = `${FileSystem.documentDirectory}bluu${random}${props?.route?.params?.uri.includes('.pdf') ? '.pdf' : '.jpg'}`
            const { uri } = await FileSystem.downloadAsync(props?.route?.params?.uri, fileName)
            if (uri) {
                console.log('Finished downloading to ', uri);
                await Sharing.shareAsync(uri);
            }
        } catch (error) {
            console.log('ERRO NO HANDLE EXPORT NA FILE VIEWER SCREEN', error)
        }
    }

    return (
        <PhScrollView
            {...props}
            scrollViewProps={{ scrollEnabled: false }}
            setHeaderOptions={{
                headerRight: () => <PhLink containerStyle={{ marginHorizontal: measures.xSpace }} onPress={() => handleExport(false)} >Exportar</PhLink>
            }}
            // screenTitle={props?.route?.params?.title}
            hasAnimation={false}
        >
            {
                props?.route?.params?.uri.includes('.pdf') ?
                    <PDFReader
                        source={{
                            uri: props?.route?.params?.uri
                        }}
                        onError={(e) => console.log(e)}
                    />
                    :
                    <Image source={{ uri: props?.route?.params?.uri }} style={{ flex: 1, resizeMode: 'contain' }} />
            }
        </PhScrollView>
    )
}
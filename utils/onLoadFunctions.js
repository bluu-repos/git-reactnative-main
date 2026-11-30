const { AppState, Linking, Alert, Platform } = require("react-native");
import { setJSExceptionHandler, setNativeExceptionHandler } from 'react-native-exception-handler';
import checkVersion from 'react-native-store-version';
import environment from '../environment';
import * as RootNavigation from '../routes/RootNavigation';
import SessionService from '../services/SessionService';
import UserService from '../services/UserService';

var pkg = require('../app.json')

const userService = new UserService()
const sessionService = new SessionService()

function checkAppVersion() {
    const appName = 'Bluu'
    checkStoreVersion()
    const check = AppState.addEventListener('change', nextAppState => {
        if (nextAppState === 'active') {
            checkStoreVersion()
        }
    });
    async function checkStoreVersion() {
        const storeUrls = {
            ios: 'https://apps.apple.com/br/app/bluu/id1523299503',
            android: 'https://play.google.com/store/apps/details?id=us.bluu.androidapp',
        }
        try {
            const check = await checkVersion({
                version: pkg.expo.version, // app local version
                // version: '1.0.0', // app local version
                iosStoreURL: storeUrls.ios,
                androidStoreURL: storeUrls.android,
            });

            if (check.result === 'new') {
                Alert.alert(
                    'Nova atualização disponível',
                    `Há uma nova atualização disponível do ${appName} nas lojas`,
                    [
                        {
                            text: 'Cancelar',
                            onPress: () => { }
                        },
                        {
                            text: 'Atualizar', onPress: () => {
                                let link = Platform.select({
                                    ios: storeUrls.ios,
                                    android: storeUrls.android,
                                })
                                Linking.openURL(link)
                            }
                        },
                    ]
                )
            }
        } catch (e) {
            console.log(e);
        }
    };
}

if (!__DEV__) {
    checkAppVersion()
}

setJSExceptionHandler((error, isFatal) => {
    if (!__DEV__) {
        userService.reportCrash(error.toString(), 'JsException').then((r) => console.log(r)).catch(e => console.log(e))
    }
}, true);

setNativeExceptionHandler(errorString => {
    if (!__DEV__) {
        userService.reportCrash(errorString, 'NativeException').then((r) => console.log(r)).catch(e => console.log(e))
    }
})

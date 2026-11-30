import { createStackNavigator } from '@react-navigation/stack';
import { navOptions } from '../phTemplates/PhStyles';
import PasswordRecoveryScreen from '../screens/PasswordRecovery/PasswordRecoveryScreen';
import LoginScreen from '../screens/Login/LoginScreen';
import RegisterNameScreen from '../screens/RegisterName/RegisterNameScreen';
import WelcomeScreen from '../screens/Welcome/WelcomeScreen';
import RegisterEmailScreen from '../screens/RegisterEmail/RegisterEmailScreen';
import RegisterPasswordScreen from '../screens/RegisterPassword/RegisterPasswordScreen';
import RegisterConfirmPasswordScreen from '../screens/RegisterConfirmPassword/RegisterConfirmPasswordScreen';
import NotificationPermissionScreen from '../screens/NotificationPermission/NotificationPermissionScreen';


const Stack = createStackNavigator()

export default function WelcomeStack() {
    return (
        <Stack.Navigator screenOptions={navOptions}>
            {/* WelcomeFlow */}
            <Stack.Screen name="Welcome" component={WelcomeScreen} />

            {/* LoginFlow */}
            {/* <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="PasswordRecovery" component={PasswordRecoveryScreen} /> */}

            {/* RegisterFlow */}
            {/* <Stack.Screen name="RegisterName" component={RegisterNameScreen} />
            <Stack.Screen name="RegisterEmail" component={RegisterEmailScreen} />
            <Stack.Screen name="RegisterPassword" component={RegisterPasswordScreen} />
            <Stack.Screen name="RegisterConfirmPassword" component={RegisterConfirmPasswordScreen} />
            <Stack.Screen name="NotificationPermission" component={NotificationPermissionScreen} /> */}

        </Stack.Navigator>
    )
}

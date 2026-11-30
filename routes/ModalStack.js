import { createStackNavigator } from '@react-navigation/stack';
import { Platform } from 'react-native';
import { navOptions } from '../phTemplates/PhStyles';
import CancelSubscriptionScreen from '../screens/CancelSubscription/CancelSubscriptionScreen';
import LoginOrRegisterScreen from '../screens/LoginOrRegister/LoginOrRegisterScreen';
import PlanSubscriptionScreen from '../screens/PlanSubscription/PlanSubscriptionScreen';
import VaccineDetailScreen from '../screens/VaccineDetail/VaccineDetailScreen';

const Stack = createStackNavigator()

export default function ModalStack() {
    const options = {
        ...navOptions,
        headerStyle: {
            ...navOptions.headerStyle,
            height: Platform.OS == 'ios' ? 64 : navOptions.headerStyle.height
        }
    }

    return (
        <Stack.Navigator screenOptions={options}>
            <Stack.Screen name="LoginOrRegister" component={LoginOrRegisterScreen} />
            <Stack.Screen name="CancelSubscription" component={CancelSubscriptionScreen} />
            <Stack.Screen name="PlanSubscription" component={PlanSubscriptionScreen} />
            <Stack.Screen name="VaccineDetail" component={VaccineDetailScreen} />
        </Stack.Navigator>
    )
}

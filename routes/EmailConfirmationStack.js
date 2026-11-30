import { createStackNavigator } from '@react-navigation/stack';
import { navOptions } from '../phTemplates/PhStyles';
import EmailConfirmationScreen from '../screens/EmailConfirmation/EmailConfirmationScreen';

const Stack = createStackNavigator()

export default function EmailConfirmationStack() {
    return (
        <Stack.Navigator screenOptions={navOptions}>
            <Stack.Screen name="EmailConfirmation" component={EmailConfirmationScreen} />
        </Stack.Navigator>
    )
}

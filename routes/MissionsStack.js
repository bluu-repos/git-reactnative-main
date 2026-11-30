import { createStackNavigator } from '@react-navigation/stack';
import { navOptions } from '../phTemplates/PhStyles';
import MissionsScreen from '../screens/Missions/MissionsScreen';

const Stack = createStackNavigator()

export default function MissionsStack() {
    return (
        <Stack.Navigator screenOptions={navOptions}>
            <Stack.Screen name="Missions" component={MissionsScreen} />
        </Stack.Navigator>
    )
}

import { createStackNavigator } from '@react-navigation/stack';
import { navOptions } from '../phTemplates/PhStyles';
import MyPetScreen from '../screens/MyPet/MyPetScreen';
import MyPetDetailScreen from '../screens/MyPetDetail/MyPetDetailScreen';
import VaccinesScreen from '../screens/Vaccines/VaccinesScreen';

const Stack = createStackNavigator()

export default function MyPetStack() {
    return (
        <Stack.Navigator screenOptions={navOptions}>
            <Stack.Screen name="MyPet" component={MyPetScreen} />
            <Stack.Screen name="MyPetDetail" component={MyPetDetailScreen} />
            <Stack.Screen name="Vaccines" component={VaccinesScreen} />
        </Stack.Navigator>
    )
}

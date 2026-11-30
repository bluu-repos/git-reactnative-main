import { createStackNavigator } from '@react-navigation/stack';
import { navOptions } from '../phTemplates/PhStyles';
import AppointmentDetailScreen from '../screens/AppointmentDetail/AppointmentDetailScreen';
import AttendenceScreen from '../screens/Attendence/AttendenceScreen';

const Stack = createStackNavigator()

export default function AttendenceStack() {
    return (
        <Stack.Navigator screenOptions={navOptions}>
            <Stack.Screen name="Attendence" component={AttendenceScreen} />
            <Stack.Screen name="AppointmentDetail" component={AppointmentDetailScreen} />
        </Stack.Navigator>
    )
}

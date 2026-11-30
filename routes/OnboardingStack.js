
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import { navOptions } from '../phTemplates/PhStyles';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';

const Stack = createStackNavigator()

export default function OnboardingStack() {
    return (
        <Stack.Navigator screenOptions={navOptions}>
            <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        </Stack.Navigator>
    )
}

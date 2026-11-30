import { createStackNavigator } from "@react-navigation/stack";
import { navOptions } from "../phTemplates/PhStyles";
import AboutScreen from "../screens/About/AboutScreen";
import SupportScreen from "../screens/Support/SupportScreen";
import MoreScreen from "../screens/More/MoreScreen";
import SubscriptionDetailScreen from "../screens/SubscriptionDetail/SubscriptionDetailScreen";
import InviteFriendsScreen from "../screens/InviteFriends/InviteFriendsScreen";

const Stack = createStackNavigator();

export default function MoreStack() {
  return (
    <Stack.Navigator screenOptions={navOptions}>
      <Stack.Screen name="More" component={MoreScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen
        name="SubscriptionDetail"
        component={SubscriptionDetailScreen}
      />
      <Stack.Screen name="InviteFriends" component={InviteFriendsScreen} />
    </Stack.Navigator>
  );
}

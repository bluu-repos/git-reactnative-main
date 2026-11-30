import { createStackNavigator } from "@react-navigation/stack";
import { navOptions } from "../phTemplates/PhStyles";
import ArticleDetailScreen from "../screens/ArticleDetail/ArticleDetailScreen";
import ArticlesScreen from "../screens/Articles/ArticlesScreen";
import HomeScreen from "../screens/Home/HomeScreen";
import NotificationsScreen from "../screens/Notifications/NotificationsScreen";

const Stack = createStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator screenOptions={navOptions}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Articles" component={ArticlesScreen} />
      <Stack.Screen name="ArticleDetail" component={ArticleDetailScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

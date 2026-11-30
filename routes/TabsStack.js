import {
  BottomTabBar,
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";
import { Image, View } from "react-native";
import { useSelector } from "react-redux";
import { colors, measures } from "../phTemplates/PhStyles";
import AttendenceStack from "./AttendenceStack";
import HomeStack from "./HomeStack";
import MissionsStack from "./MissionsStack";
import MoreStack from "./MoreStack";
import MyPetStack from "./MyPetStack";

export default function TabsStack() {
  const Tab = createBottomTabNavigator();
  const userInfo = useSelector((state) => state.UserInfoReducer);
  const session = useSelector((state) => state.SessionReducer);

  const TabBadge = () => (
    <View
      style={{
        backgroundColor: colors.danger,
        width: 10,
        height: 10,
        borderRadius: 5,
        position: "absolute",
        top: -2.5,
        right: 22.5,
        borderWidth: 1,
        borderColor: colors.white,
        zIndex: 1,
      }}
    />
  );

  const tabOptions = {
    HomeTab: {
      tabBarLabel: "Home",
      tabBarIcon: ({ color, size, focused }) => {
        return focused ? (
          <Image
            style={{ resizeMode: "contain" }}
            source={require("../assets/tabBarIcons/home_tab_icon_active.png")}
          ></Image>
        ) : (
          <Image
            style={{ resizeMode: "contain" }}
            source={require("../assets/tabBarIcons/home_tab_icon_inactive.png")}
          ></Image>
        );
      },
    },
    MissionsTab: {
      tabBarLabel: "Missões",
      tabBarIcon: ({ color, size, focused }) => {
        return focused ? (
          <>
            {userInfo?.hasMissionNotification ? <TabBadge /> : null}
            <Image
              style={{ resizeMode: "contain" }}
              source={require("../assets/tabBarIcons/missions_tab_icon_active.png")}
            ></Image>
          </>
        ) : (
          <>
            {userInfo?.hasMissionNotification ? <TabBadge /> : null}
            <Image
              style={{ resizeMode: "contain" }}
              source={require("../assets/tabBarIcons/missions_tab_icon_inactive.png")}
            ></Image>
          </>
        );
      },
    },
    AttendanceTab: {
      tabBarLabel: "Atendimento",
      tabBarIcon: ({ color, size, focused }) => {
        return focused ? (
          <>
            {userInfo?.hasChatNotification ? <TabBadge /> : null}
            <Image
              style={{ resizeMode: "contain" }}
              source={require("../assets/tabBarIcons/attendence_tab_icon_active.png")}
            ></Image>
          </>
        ) : (
          <>
            {userInfo?.hasChatNotification ? <TabBadge /> : null}
            <Image
              style={{ resizeMode: "contain" }}
              source={require("../assets/tabBarIcons/attendence_tab_icon_inactive.png")}
            ></Image>
          </>
        );
      },
    },
    MyPetTab: {
      tabBarLabel: "Meu Pet",
      tabBarIcon: ({ color, size, focused }) => {
        return focused ? (
          <Image
            style={{ resizeMode: "contain" }}
            source={require("../assets/tabBarIcons/my_pet_tab_icon_active.png")}
          ></Image>
        ) : (
          <Image
            style={{ resizeMode: "contain" }}
            source={require("../assets/tabBarIcons/my_pet_tab_icon_inactive.png")}
          ></Image>
        );
      },
    },
    MoreTab: {
      tabBarLabel: "Mais",
      tabBarIcon: ({ color, size, focused }) => {
        return focused ? (
          <Image
            style={{ resizeMode: "contain" }}
            source={require("../assets/tabBarIcons/more_tab_icon_active.png")}
          ></Image>
        ) : (
          <Image
            style={{ resizeMode: "contain" }}
            source={require("../assets/tabBarIcons/more_tab_icon_inactive.png")}
          ></Image>
        );
      },
    },
  };

  const tabBarListeners = ({ navigation, route }) => ({
    tabPress: () => {
      navigation.navigate(route.name);
    },
  });

  return (
    <Tab.Navigator
      tabBar={(props) => (
        <>
          {/* 
                    se quiser colocar alguma coisa fixa na tela, acima da tab, vai aqui
                 */}
          <BottomTabBar {...props} />
        </>
      )}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.DARK,
        tabBarInactiveTintColor: colors.dark50,
        tabBarLabelStyle: {
          fontSize: 10,
          fontFamily: "BostonBold700",
          lineHeight: 13,
        },
        tabBarIconStyle: {
          marginBottom: 4,
        },
        tabBarStyle: {
          height: measures.tabBarHeight,
          borderTopWidth: 1,
          borderTopColor: colors.BORDER_COLOR,
        },
        tabBarItemStyle: {
          paddingVertical: 12,
          height: 60,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        options={tabOptions.HomeTab}
        component={HomeStack}
        listeners={tabBarListeners}
      />
      <Tab.Screen
        name="MissionsTab"
        options={tabOptions.MissionsTab}
        component={MissionsStack}
        listeners={tabBarListeners}
      />
      <Tab.Screen
        name="AttendanceTab"
        options={tabOptions.AttendanceTab}
        component={AttendenceStack}
        listeners={tabBarListeners}
      />
      <Tab.Screen
        name="MyPetTab"
        options={tabOptions.MyPetTab}
        component={MyPetStack}
        listeners={tabBarListeners}
      />
      <Tab.Screen
        name="MoreTab"
        options={tabOptions.MoreTab}
        component={MoreStack}
        listeners={tabBarListeners}
      />
    </Tab.Navigator>
  );
}

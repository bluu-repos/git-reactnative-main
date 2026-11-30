import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useMemo, useState } from "react";
import {
  DeviceEventEmitter,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import MissionsCardItem from "../../components/MissionsCardItem";
import PendingTaskItem from "../../components/PendingTaskItem";
import PremiumBanner from "../../components/PremiumBanner";
import { PhButton, PhLink } from "../../phTemplates/buttons";
import {
  PhCenter,
  PhFlatList,
  PhRow,
  PhSafeAreaContainer,
} from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { HelperService } from "../../services/HelperService";
import { MissionsService } from "../../services/MissionsService";
import { TasksService } from "../../services/TasksService";
import UserService from "../../services/UserService";

export default function MissionsScreen(props) {
  const screenTitle = "Missões";

  const missionsService = new MissionsService();
  const userService = new UserService();
  const tasksService = new TasksService();
  const helperService = new HelperService();
  // const pushNotificationService = new PushNotificationService()

  const session = useSelector((state) => state.SessionReducer);
  const userInfo = useSelector((state) => state.UserInfoReducer);

  const isPremiumAccount = session?.isPremiumAccount;

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [items, setItems] = useState([]);
  const [currentTab, setCurrentTab] = useState("for_me");
  const [filters, setFilters] = useState({
    // status: '',
    page: 1,
    loadMore: false,
  });

  const tabs = [
    { key: "for_me", label: "Para mim", disabled: false },
    {
      key: "for_my_pet",
      label: "Para meu pet",
      disabled: session?.subsType !== "full",
    },
  ];

  // useEffect(() => {
  //     const focus = props.navigation.addListener('focus', () => {
  //         pushNotificationService.setBadgeCount()
  //     })
  //     return focus
  // }, [props.navigation])

  useEffect(() => {
    setLoading(true);
    if (session) {
      getItems();
    } else {
      getFreeItems();
    }
  }, []);

  useEffect(() => {
    if (session) {
      getItems();
    } else {
      getFreeItems();
    }
  }, [filters, session]);

  useEffect(() => {
    let listener = DeviceEventEmitter.addListener(
      "changeMissionsScreenTab",
      (tab) => {
        handleList("changeTab", tab);
      }
    );
    return () => listener.remove();
  });

  useEffect(() => {
    handleList("filters");
  }, [userInfo]);

  function handleList(type, params) {
    switch (type) {
      case "loadMore":
        setLoadingMore(true);
        setFilters((filters) => ({
          ...filters,
          page: filters.page + 1,
          loadMore: true,
        }));
        break;
      case "changeTab":
        setLoading(true);
        setCurrentTab(params.tab);
        setFilters((filters) => ({ ...filters, page: 1, loadMore: false }));
        break;
      case "refresh":
        setRefreshing(true);
        setFilters((filters) => ({ ...filters, page: 1, loadMore: false }));
        break;
      case "filters":
        setLoading(true);
        setFilters((filters) => ({
          ...filters,
          progress: userInfo?.missionsFilters?.progress,
          pillar: userInfo?.missionsFilters?.pillars.join("|"),
          page: 1,
          loadMore: false,
        }));
        break;
    }
  }

  const getFreeItems = async () => {
    try {
      let res;
      if (currentTab == "for_my_pet") {
        res = await missionsService.listFree();
        let data = res.data.filter((elem) => {
          if (userInfo?.missionsFilters?.pillars.length) {
            if (userInfo?.missionsFilters?.pillars.includes(elem.pillar)) {
              return elem;
            }
          } else if (userInfo?.missionsFilters?.progress) {
            if (userInfo?.missionsFilters?.progress == "in_progress") {
              return elem;
            }
          } else {
            return elem;
          }
        });
        setItems(data);
      } else {
        res = await tasksService.listGuest(filters);
        setItems(res.data);
      }
    } catch (error) {
      console.log(`ERRO NO GET FREE ITEMS DA MissionsScreen:`, error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getItems = async () => {
    try {
      let res;
      if (currentTab == "for_my_pet") {
        let params = {
          ...filters,
          pet_id: session?.pet?.id,
          pillar: userInfo?.missionsFilters?.pillars.join("|"),
          progress: userInfo?.missionsFilters?.progress,
        };
        console.log(params);
        res = await missionsService.list(params);
      } else {
        res = await tasksService.list({ ...filters, status: "pending" });
      }
      setItems((items) =>
        filters.loadMore ? [...items, ...res.data] : res.data
      );
      setHasMore(res.next_page_url);
    } catch (error) {
      console.log(`ERRO NO GET ITEMS DA MissionsScreen:`, error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const missionClicked = (item) => {
    props.navigation.navigate("LooseScreens", {
      screen: "MissionDetail",
      params: { mission: item },
    });
  };

  const handleItemClicked = (item) => {
    if (item?.type == "standard" || item?.type == "premium") {
      if (!userService.userNeedsSubscription()) {
        missionClicked(item);
      }
    } else {
      missionClicked(item);
    }
  };

  const handleGoToFilters = () => {
    props.navigation.navigate("LooseScreens", { screen: "MissionsFilters" });
  };

  const handleTaskClicked = (item) => {
    if (item.type == "premium") {
      if (!userService.userNeedsSubscription()) {
        handleTask(item);
      }
    } else {
      if (!userService.userNeedsLogin()) {
        handleTask(item);
      }
    }
  };

  const handleTask = (item) => {
    console.log(JSON.stringify(item, null, 3));
    switch (item.target) {
      case "health_test":
      case "first_health_test":
        props.navigation.navigate("LooseScreens", { screen: "PetHealth" });
        break;
      case "quiz":
        props.navigation.navigate("LooseScreens", {
          screen: "Quiz",
          params: { quizId: item.target_id },
        });
        break;
      case "appointment":
        if (item?.pillar) {
          props.navigation.navigate("LooseScreens", {
            screen: "CreateAppointmentSpecialist",
            params: { appointmentForm: { pillar: item.pillar } },
          });
        } else {
          props.navigation.navigate("LooseScreens", {
            screen: "CreateAppointmentPillar",
          });
        }
        break;
      case "first_appointment":
        props.navigation.navigate("LooseScreens", {
          screen: "CreateAppointmentPillar",
        });
        break;
      case "pet_register":
        props.navigation.navigate("LooseScreens", { screen: "RegisterMyPet" });
        break;
      default:
        break;
    }
  };

  const EmptyState = () => {
    if (session) {
      return (
        <PhCenter>
          <PhText header>Quer mais missões?</PhText>
          <PhText
            paragraph
            style={{ textAlign: "center", marginBottom: measures.ySpace }}
          >
            {`Na conta premium você tem\nacesso a dezenas de missões`}
          </PhText>
          {!isPremiumAccount ? (
            <PhButton
              gradient
              onPress={() => userService.userNeedsSubscription()}
              textStyle={{ paddingHorizontal: measures.xSpace }}
            >
              Quero mais missões
            </PhButton>
          ) : null}
        </PhCenter>
      );
    } else {
      return (
        <PhCenter>
          <PhText header>Nenhuma missão</PhText>
          <PhText
            paragraph
            style={{ textAlign: "center", marginBottom: measures.ySpace }}
          >
            {`Você não possui\nnenhuma missão`}
          </PhText>
        </PhCenter>
      );
    }
  };

  const Header = () => (
    <PhRow
      noFlex
      style={{
        paddingHorizontal: measures.xSpace,
        marginBottom: measures.ySpace,
      }}
    >
      <PhText pagetitle>{screenTitle}</PhText>
      {currentTab == "for_my_pet" ? (
        <PhLink onPress={handleGoToFilters}>
          {userInfo?.missionsFilters?.count
            ? `Filtros (${userInfo?.missionsFilters?.count})`
            : "Filtros"}
        </PhLink>
      ) : null}
    </PhRow>
  );

  const ListHeader = () => (
    <>
      {currentTab == "for_my_pet" ? (
        <>
          {!isPremiumAccount ? (
            <PremiumBanner containerStyle={{ marginTop: measures.ySpace }} />
          ) : null}
          {userInfo?.missionsFilters?.pillars.length ? (
            <PhText
              label
              style={{
                color: colors.TEXT_DISABLED,
                marginTop: measures.ySpace,
                marginHorizontal: measures.xSpace,
              }}
            >
              {`Filtrando para: ${userInfo?.missionsFilters?.pillars
                .map((elem) => helperService.getPillarLabel(elem))
                .join(", ")}`}
            </PhText>
          ) : null}
        </>
      ) : null}
    </>
  );

  const Tabs = useMemo(() => {
    const tabStyles = {
      tab: {
        borderRadius: 37,
        paddingHorizontal: 10,
        backgroundColor: colors.dark5,
        marginRight: 10,
        height: 28,
        justifyContent: "center",
        paddingTop: 2,
        paddingBottom: Platform.OS == "android" ? 5 : 2,
      },
    };
    return (
      <View
        style={{
          marginHorizontal: measures.xSpace,
          flexDirection: "row",
          marginBottom: measures.ySpace,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {tabs.map((elem, index) => (
            <Pressable
              key={index}
              disabled={elem.disabled}
              onPress={() => handleList("changeTab", { tab: elem.key })}
            >
              {currentTab == elem.key ? (
                <LinearGradient
                  colors={colors.primaryGradient}
                  start={measures.primaryGradientStart}
                  end={measures.primaryGradientEnd}
                  style={{ ...tabStyles.tab }}
                >
                  <PhText subtitle style={{ color: colors.WHITE }}>
                    {elem.label}
                  </PhText>
                </LinearGradient>
              ) : (
                <View style={tabStyles.tab}>
                  <PhText subtitle style={{ color: colors.dark50 }}>
                    {elem.label}
                  </PhText>
                </View>
              )}
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  }, [currentTab]);

  return (
    <PhSafeAreaContainer mode={"noBottom"}>
      <View
        style={{
          borderBottomWidth: 2,
          borderColor: colors.BORDER_COLOR,
          marginTop: measures.ySpace,
        }}
      >
        <Header />
        {Tabs}
      </View>
      <PhFlatList
        {...props}
        setHeaderOptions={{ headerShown: false }}
        loading={loading}
        refreshing={refreshing}
        onRefreshList={() => handleList("refresh")}
        length={items?.length}
        hasMore={hasMore}
        loadingMore={loadingMore}
        handleLoadMore={() => handleList("loadMore")}
        flatListProps={{
          data: items,
          scrollToTop: false,
          renderItem: ({ item, index }) => {
            if (currentTab == "for_my_pet") {
              return (
                <MissionsCardItem
                  item={item}
                  index={index}
                  type={"vertical"}
                  onPress={() => handleItemClicked(item)}
                />
              );
            } else {
              return (
                <PendingTaskItem
                  item={item}
                  index={index}
                  onPress={() => handleTaskClicked(item)}
                />
              );
            }
          },
          keyExtractor: (item, index) => String(index),
          ListEmptyComponent: <EmptyState />,
          ListHeaderComponent: <ListHeader />,
        }}
      />
    </PhSafeAreaContainer>
  );
}

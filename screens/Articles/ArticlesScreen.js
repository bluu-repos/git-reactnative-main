import moment from "moment";
import React, { useEffect, useState } from "react";
import { Image, Pressable, View } from "react-native";
import environment from "../../environment";
import PhGradientText from "../../phTemplates/Components/PhGradientText";
import {
  PhEmptyStateContainer,
  PhFlatList,
  PhRow,
} from "../../phTemplates/containers";
import { colors, measures } from "../../phTemplates/PhStyles";
import { PhText } from "../../phTemplates/typography";
import { ArticlesService } from "../../services/ArticlesService";
import { HelperService } from "../../services/HelperService";

export default function ArticlesScreen(props) {
  const screenTitle = "Conteúdos pra você";

  const articlesService = new ArticlesService();
  const helper = new HelperService();

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({
    type: "",
    search: "",
    page: 1,
    loadMore: false,
  });

  useEffect(() => {
    const focus = props.navigation.addListener("focus", () => {
      setLoading(true);
      getItems();
    });
    return focus;
  }, [props.navigation]);

  useEffect(() => {
    getItems();
  }, [filters]);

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
      case "refresh":
        setRefreshing(true);
        setFilters((filters) => ({ ...filters, page: 1, loadMore: false }));
        break;
      case "clearSearch":
        setLoading(true);
        setFilters((filters) => ({
          ...filters,
          q: "",
          page: 1,
          loadMore: false,
        }));
        break;
    }
  }

  const getItems = async () => {
    try {
      let res = await articlesService.list(filters);
      if (res.status) {
        setItems((items) =>
          filters.loadMore ? [...items, ...res.data] : res.data
        );
        setHasMore(res.next_page_url);
      }
    } catch (error) {
      console.log(`ERRO NO GET ITEMS DA ArticlesScreen:`, error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const handleItemClicked = (item) => {
    props.navigation.navigate("ArticleDetail", { itemId: item?.id });
  };

  const EmptyState = () => <PhEmptyStateContainer />;

  const ListItem = ({ item, onPress }) => (
    <Pressable onPress={onPress}>
      <PhRow
        alignStart
        style={{
          marginHorizontal: measures.xSpace,
          paddingVertical: measures.ySpace,
          borderBottomWidth: 1,
          borderColor: colors.BORDER_COLOR,
        }}
      >
        <View style={{ flex: 1, marginRight: measures.xSpace }}>
          <PhGradientText confs={helper.getPillarGradient(item.pillar)}>
            <PhText subtitle style={{ marginBottom: 10 }}>
              {helper.getPillarLabel(item.pillar)}
            </PhText>
          </PhGradientText>
          <PhText paragraph style={{ marginBottom: 10 }}>
            {item.title}
          </PhText>
          <PhText
            label
            style={{ color: colors.dark50 }}
          >{`Publicado ${helper.getContentDate(
            item?.publication_date ? item?.publication_date : item.created_at
          )}`}</PhText>
        </View>
        {item.image ? (
          <Image
            source={{ uri: environment.baseImgUrl + item.image }}
            style={{ width: 101, height: 72, borderRadius: 6 }}
          />
        ) : (
          <Image
            source={require("../../assets/img/content_placeholder.png")}
            style={{ width: 101, height: 72, borderRadius: 6 }}
          />
        )}
      </PhRow>
    </Pressable>
  );

  return (
    <PhFlatList
      {...props}
      screenTitle={screenTitle}
      hasAnimation={false}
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
        renderItem: ({ item, index }) => (
          <ListItem
            item={item}
            index={index}
            onPress={() => handleItemClicked(item)}
          />
        ),
        keyExtractor: (item, index) => String(index),
        ListEmptyComponent: <EmptyState />,
      }}
    />
  );
}

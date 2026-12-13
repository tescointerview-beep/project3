import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  CompositeNavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  COLORS,
  PRODUCT_CATEGORIES,
  Product,
  ProductSortOption,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../domain';
import {
  CategoryChip,
  EmptyStateView,
  ErrorBanner,
  LoadingView,
  ProductCard,
  SearchBar,
} from '../components';
import {useCart, useDebounce, useProducts} from '../hooks';
import {MainTabParamList, RootStackParamList} from '../navigation/types';

type CatalogNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'CatalogTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type CatalogRouteProp = RouteProp<MainTabParamList, 'CatalogTab'>;

const SORT_OPTIONS: readonly {id: ProductSortOption; label: string}[] = [
  {id: 'featured', label: 'Featured'},
  {id: 'price_asc', label: 'Price: Low'},
  {id: 'price_desc', label: 'Price: High'},
  {id: 'rating_desc', label: 'Top Rated'},
  {id: 'name_asc', label: 'A–Z'},
];

export const ProductListingScreen: React.FC = () => {
  const navigation = useNavigation<CatalogNavProp>();
  const route = useRoute<CatalogRouteProp>();

  const {
    items,
    totalMatching,
    filters,
    hasMore,
    loadingList,
    loadingMore,
    error,
    loadProducts,
    loadNextPage,
    selectCategory,
    updateSearch,
    updateSort,
    toggleOrganic,
    clearFilters,
    dismissError,
  } = useProducts();

  const {
    mutatingProductId,
    getItemQuantity,
    addItem,
    incrementItem,
    decrementItem,
  } = useCart();

  const [searchText, setSearchText] = useState(filters.search);
  const debouncedSearch = useDebounce(searchText, 250);

  // Sync incoming navigation params (e.g. tapping a category on HomeScreen)
  useEffect(() => {
    if (route.params?.category !== undefined) {
      selectCategory(route.params.category);
    }
    if (route.params?.initialSearch !== undefined) {
      setSearchText(route.params.initialSearch);
      updateSearch(route.params.initialSearch);
    }
  }, [route.params, selectCategory, updateSearch]);

  // Keep Redux search state synced with debounced input
  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      updateSearch(debouncedSearch);
    }
  }, [debouncedSearch, filters.search, updateSearch]);

  // Fetch page 1 whenever filters change
  useEffect(() => {
    loadProducts({
      category: filters.category,
      search: filters.search,
      sortBy: filters.sortBy,
      organicOnly: filters.organicOnly,
      page: 1,
      pageSize: 24,
    });
  }, [
    filters.category,
    filters.search,
    filters.sortBy,
    filters.organicOnly,
    loadProducts,
  ]);

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetails', {productId: product.id});
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header + Search */}
      <View style={styles.topBar}>
        <View style={styles.titleRow}>
          <Text style={styles.screenTitle}>Grocery Aisles</Text>
          <Text style={styles.countBadge}>{totalMatching} items</Text>
        </View>
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search products, brands, SKUs..."
        />
      </View>

      {/* Category Filter Pills */}
      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}>
          <CategoryChip
            label="All Aisles"
            selected={filters.category === 'all'}
            onPress={() => selectCategory('all')}
          />
          {PRODUCT_CATEGORIES.map(category => (
            <CategoryChip
              key={category.id}
              label={category.label}
              icon={category.icon}
              selected={filters.category === category.id}
              onPress={() => selectCategory(category.id)}
            />
          ))}
        </ScrollView>

        {/* Sort & Organic Toggle */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortScroll}>
          <TouchableOpacity
            onPress={toggleOrganic}
            style={[
              styles.sortChip,
              filters.organicOnly && styles.organicChipActive,
            ]}>
            <Text
              style={[
                styles.sortChipText,
                filters.organicOnly && styles.sortChipTextActive,
              ]}>
              🌱 Organic Only
            </Text>
          </TouchableOpacity>

          {SORT_OPTIONS.map(option => {
            const active = filters.sortBy === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                onPress={() => updateSort(option.id)}
                style={[styles.sortChip, active && styles.sortChipActive]}>
                <Text
                  style={[
                    styles.sortChipText,
                    active && styles.sortChipTextActive,
                  ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {error ? <ErrorBanner message={error} onDismiss={dismissError} /> : null}

      {loadingList && items.length === 0 ? (
        <LoadingView message="Filtering catalog..." />
      ) : items.length === 0 ? (
        <EmptyStateView
          icon="🧺"
          title="No matching groceries"
          subtitle="Try clearing your search or switching aisle filters."
          actionTitle="Reset Filters"
          onAction={() => {
            setSearchText('');
            clearFilters();
          }}
        />
      ) : (
        <FlatList
          data={items}
          numColumns={2}
          keyExtractor={item => item.id}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.gridContent}
          onEndReached={() => {
            if (hasMore) {
              loadNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          renderItem={({item}) => (
            <ProductCard
              product={item}
              cartQuantity={getItemQuantity(item.id)}
              isMutating={mutatingProductId === item.id}
              onPress={handleProductPress}
              onAdd={id => addItem(id, 1)}
              onIncrement={incrementItem}
              onDecrement={decrementItem}
              style={styles.gridCard}
            />
          )}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.footerLoaderText}>Loading more items...</Text>
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  screenTitle: {
    ...TYPOGRAPHY.h1,
    color: COLORS.textPrimary,
  },
  countBadge: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryDark,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
    fontWeight: '700',
  },
  filterSection: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.sm,
  },
  filterScroll: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
  },
  sortScroll: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
  },
  sortChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surfaceMuted,
    marginRight: SPACING.sm,
  },
  sortChipActive: {
    backgroundColor: COLORS.textPrimary,
  },
  organicChipActive: {
    backgroundColor: COLORS.primary,
  },
  sortChipText: {
    ...TYPOGRAPHY.small,
    color: COLORS.textSecondary,
  },
  sortChipTextActive: {
    color: COLORS.white,
  },
  gridContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  gridCard: {
    width: '48.5%',
  },
  footerLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
  },
  footerLoaderText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
});

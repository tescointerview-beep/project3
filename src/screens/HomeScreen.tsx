import React, {useEffect, useState} from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {CompositeNavigationProp, useNavigation} from '@react-navigation/native';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  COLORS,
  PRICING_RULES,
  Product,
  ProductCategory,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../domain';
import {
  CategoryChip,
  ErrorBanner,
  LoadingView,
  ProductCard,
  SearchBar,
} from '../components';
import {useCart, useProducts} from '../hooks';
import {MainTabParamList, RootStackParamList} from '../navigation/types';

type HomeNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'HomeTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeNavProp>();
  const [quickSearch, setQuickSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const {
    categories,
    featured,
    catalogCount,
    loadingInitial,
    error,
    loadInitialCatalog,
    selectCategory,
    updateSearch,
    dismissError,
  } = useProducts();

  const {
    summary,
    mutatingProductId,
    getItemQuantity,
    addItem,
    incrementItem,
    decrementItem,
    refreshCart,
  } = useCart();

  useEffect(() => {
    loadInitialCatalog();
    refreshCart();
  }, [loadInitialCatalog, refreshCart]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadInitialCatalog(), refreshCart()]);
    setRefreshing(false);
  };

  const handleCategoryPress = (category: ProductCategory) => {
    selectCategory(category.id);
    navigation.navigate('CatalogTab', {category: category.id});
  };

  const handleSearchSubmit = () => {
    const trimmed = quickSearch.trim();
    updateSearch(trimmed);
    selectCategory('all');
    navigation.navigate('CatalogTab', {
      category: 'all',
      initialSearch: trimmed,
    });
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetails', {productId: product.id});
  };

  if (loadingInitial && categories.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingView message="Setting up SmartGrocer aisles..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
        contentContainerStyle={styles.scrollContent}>
        {/* Brand Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Delivering to San Francisco, 94107</Text>
            <Text style={styles.brandTitle}>SmartGrocer</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('CartTab')}
            style={styles.cartPill}>
            <Text style={styles.cartPillIcon}>🛒</Text>
            <Text style={styles.cartPillText}>
              {summary.itemCount} · ${summary.total.toFixed(2)}
            </Text>
          </TouchableOpacity>
        </View>

        {error ? <ErrorBanner message={error} onDismiss={dismissError} /> : null}

        {/* Search */}
        <View style={styles.sectionPadded}>
          <SearchBar
            value={quickSearch}
            onChangeText={setQuickSearch}
            onSubmitEditing={handleSearchSubmit}
            placeholder={`Search ${catalogCount || 300} fresh grocery items...`}
          />
        </View>

        {/* Promo Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroCopy}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>EXPRESS DELIVERY</Text>
            </View>
            <Text style={styles.heroTitle}>Fresh Market to Door in 30 Mins</Text>
            <Text style={styles.heroSubtitle}>
              Free delivery over ${PRICING_RULES.FREE_DELIVERY_THRESHOLD.toFixed(0)}. Use code{' '}
              <Text style={styles.promoCode}>FRESH10</Text> for 10% off.
            </Text>
            <TouchableOpacity
              onPress={() => {
                selectCategory('all');
                navigation.navigate('CatalogTab', {category: 'all'});
              }}
              style={styles.heroCta}>
              <Text style={styles.heroCtaText}>Browse All {catalogCount || 300} Items →</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.heroEmoji}>🧺</Text>
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop by Aisle</Text>
          <TouchableOpacity
            onPress={() => {
              selectCategory('all');
              navigation.navigate('CatalogTab', {category: 'all'});
            }}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.horizontalList}
          renderItem={({item}) => (
            <CategoryChip
              variant="tile"
              label={item.label}
              icon={item.icon}
              accentColor={item.accentColor}
              onPress={() => handleCategoryPress(item)}
            />
          )}
        />

        {/* Featured Products */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Picks</Text>
          <TouchableOpacity
            onPress={() => {
              selectCategory('all');
              navigation.navigate('CatalogTab', {category: 'all'});
            }}>
            <Text style={styles.seeAll}>Explore catalog</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={featured}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.horizontalList}
          renderItem={({item}) => (
            <ProductCard
              product={item}
              cartQuantity={getItemQuantity(item.id)}
              isMutating={mutatingProductId === item.id}
              onPress={handleProductPress}
              onAdd={id => addItem(id, 1)}
              onIncrement={incrementItem}
              onDecrement={decrementItem}
              style={styles.featuredCard}
            />
          )}
        />

        {/* Quick Catalog Highlights */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{catalogCount || 300}</Text>
            <Text style={styles.statLabel}>Curated SKUs</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{categories.length || 10}</Text>
            <Text style={styles.statLabel}>Fresh Aisles</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>30m</Text>
            <Text style={styles.statLabel}>Express Slot</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  greeting: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  brandTitle: {
    ...TYPOGRAPHY.h1,
    color: COLORS.primaryDark,
  },
  cartPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
  },
  cartPillIcon: {
    fontSize: 14,
    marginRight: SPACING.xs,
  },
  cartPillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.white,
    fontWeight: '700',
  },
  sectionPadded: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  heroCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    borderRadius: RADII.xl,
    backgroundColor: COLORS.primaryDark,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroCopy: {
    flex: 1,
    marginRight: SPACING.md,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    marginBottom: SPACING.sm,
  },
  heroBadgeText: {
    ...TYPOGRAPHY.small,
    color: COLORS.white,
    fontSize: 10,
  },
  heroTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  heroSubtitle: {
    ...TYPOGRAPHY.caption,
    color: '#D5E9DE',
    marginBottom: SPACING.md,
  },
  promoCode: {
    fontWeight: '800',
    color: COLORS.white,
  },
  heroCta: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
  },
  heroCtaText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  heroEmoji: {
    fontSize: 54,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    color: COLORS.textPrimary,
  },
  seeAll: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.primary,
  },
  horizontalList: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  featuredCard: {
    width: 172,
    marginRight: SPACING.md,
  },
  statsCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.border,
  },
});

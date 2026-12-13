import React, {useEffect} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {
  COLORS,
  PRODUCT_CATEGORIES,
  RADII,
  SPACING,
  TYPOGRAPHY,
} from '../domain';
import {
  ErrorBanner,
  LoadingView,
  PrimaryButton,
  QuantityStepper,
} from '../components';
import {useCart, useProducts} from '../hooks';
import {RootStackParamList} from '../navigation/types';

type DetailsRouteProp = RouteProp<RootStackParamList, 'ProductDetails'>;
type DetailsNavProp = NativeStackNavigationProp<
  RootStackParamList,
  'ProductDetails'
>;

export const ProductDetailsScreen: React.FC = () => {
  const route = useRoute<DetailsRouteProp>();
  const navigation = useNavigation<DetailsNavProp>();
  const {productId} = route.params;

  const {
    selectedProduct,
    loadingDetail,
    error,
    loadProductDetails,
    dismissError,
  } = useProducts();

  const {
    mutatingProductId,
    getItemQuantity,
    addItem,
    incrementItem,
    decrementItem,
    summary,
  } = useCart();

  useEffect(() => {
    loadProductDetails(productId);
  }, [productId, loadProductDetails]);

  if (loadingDetail && selectedProduct?.id !== productId) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingView message="Loading product details..." />
      </SafeAreaView>
    );
  }

  if (!selectedProduct) {
    return (
      <SafeAreaView style={styles.safeArea}>
        {error ? <ErrorBanner message={error} onDismiss={dismissError} /> : null}
        <LoadingView message="Fetching product information..." />
      </SafeAreaView>
    );
  }

  const cartQuantity = getItemQuantity(selectedProduct.id);
  const categoryInfo = PRODUCT_CATEGORIES.find(
    c => c.id === selectedProduct.category,
  );
  const isMutating = mutatingProductId === selectedProduct.id;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {error ? <ErrorBanner message={error} onDismiss={dismissError} /> : null}

        {/* Hero Artwork */}
        <View
          style={[
            styles.heroArtwork,
            {backgroundColor: selectedProduct.imageColor},
          ]}>
          <Text style={styles.heroEmoji}>{selectedProduct.icon}</Text>
          <View style={styles.badgeRow}>
            {selectedProduct.isOrganic ? (
              <View style={styles.organicPill}>
                <Text style={styles.organicPillText}>ORGANIC</Text>
              </View>
            ) : null}
            {selectedProduct.originalPrice ? (
              <View style={styles.discountPill}>
                <Text style={styles.discountPillText}>
                  SAVE $
                  {(selectedProduct.originalPrice - selectedProduct.price).toFixed(2)}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.brandRow}>
            <Text style={styles.brandText}>{selectedProduct.brand}</Text>
            <Text style={styles.categoryLabel}>
              {categoryInfo?.label ?? selectedProduct.category}
            </Text>
          </View>

          <Text style={styles.title}>{selectedProduct.name}</Text>

          <View style={styles.ratingRow}>
            <Text style={styles.ratingText}>
              ★ {selectedProduct.rating.toFixed(1)} ({selectedProduct.reviewCount}{' '}
              reviews)
            </Text>
            <Text style={styles.stockText}>
              {selectedProduct.stock > 0
                ? `${selectedProduct.stock} in stock`
                : 'Out of stock'}
            </Text>
          </View>

          <View style={styles.priceBox}>
            <Text style={styles.price}>${selectedProduct.price.toFixed(2)}</Text>
            {selectedProduct.originalPrice ? (
              <Text style={styles.originalPrice}>
                ${selectedProduct.originalPrice.toFixed(2)}
              </Text>
            ) : null}
            <Text style={styles.unitBadge}>{selectedProduct.unit}</Text>
          </View>

          <Text style={styles.sectionHeading}>About this product</Text>
          <Text style={styles.description}>{selectedProduct.description}</Text>

          {/* Details & Origin */}
          <View style={styles.infoGrid}>
            <View style={styles.infoCell}>
              <Text style={styles.infoLabel}>SKU</Text>
              <Text style={styles.infoValue}>{selectedProduct.sku}</Text>
            </View>
            <View style={styles.infoCell}>
              <Text style={styles.infoLabel}>Origin</Text>
              <Text style={styles.infoValue}>{selectedProduct.origin}</Text>
            </View>
          </View>

          {/* Nutrition */}
          <Text style={styles.sectionHeading}>Nutrition per serving</Text>
          <View style={styles.nutritionRow}>
            <View style={styles.nutritionCard}>
              <Text style={styles.nutritionValue}>
                {selectedProduct.nutrition.calories}
              </Text>
              <Text style={styles.nutritionLabel}>kcal</Text>
            </View>
            <View style={styles.nutritionCard}>
              <Text style={styles.nutritionValue}>
                {selectedProduct.nutrition.proteinGrams}g
              </Text>
              <Text style={styles.nutritionLabel}>Protein</Text>
            </View>
            <View style={styles.nutritionCard}>
              <Text style={styles.nutritionValue}>
                {selectedProduct.nutrition.carbsGrams}g
              </Text>
              <Text style={styles.nutritionLabel}>Carbs</Text>
            </View>
            <View style={styles.nutritionCard}>
              <Text style={styles.nutritionValue}>
                {selectedProduct.nutrition.fatGrams}g
              </Text>
              <Text style={styles.nutritionLabel}>Fat</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        {cartQuantity > 0 ? (
          <View style={styles.activeCartBar}>
            <QuantityStepper
              quantity={cartQuantity}
              maxStock={selectedProduct.stock}
              loading={isMutating}
              onIncrement={() => incrementItem(selectedProduct.id)}
              onDecrement={() => decrementItem(selectedProduct.id)}
            />
            <PrimaryButton
              title={`View Cart (${summary.itemCount}) · $${summary.total.toFixed(2)}`}
              onPress={() =>
                navigation.navigate('MainTabs', {screen: 'CartTab'})
              }
              style={styles.viewCartBtn}
            />
          </View>
        ) : (
          <PrimaryButton
            title={
              selectedProduct.stock === 0
                ? 'Out of Stock'
                : `Add to Cart · $${selectedProduct.price.toFixed(2)}`
            }
            disabled={selectedProduct.stock === 0}
            loading={isMutating}
            onPress={() => addItem(selectedProduct.id, 1)}
          />
        )}
      </View>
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
  heroArtwork: {
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroEmoji: {
    fontSize: 96,
  },
  badgeRow: {
    position: 'absolute',
    bottom: SPACING.md,
    left: SPACING.lg,
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  organicPill: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
  },
  organicPillText: {
    ...TYPOGRAPHY.small,
    color: COLORS.white,
  },
  discountPill: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
  },
  discountPillText: {
    ...TYPOGRAPHY.small,
    color: COLORS.white,
  },
  body: {
    padding: SPACING.lg,
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  brandText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  categoryLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  ratingText: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.secondary,
  },
  stockText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  price: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginRight: SPACING.sm,
  },
  originalPrice: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
    marginRight: SPACING.sm,
  },
  unitBadge: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginLeft: 'auto',
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.sm,
  },
  sectionHeading: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  infoCell: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  infoLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  infoValue: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.textPrimary,
  },
  nutritionRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  nutritionCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  nutritionValue: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primaryDark,
  },
  nutritionLabel: {
    ...TYPOGRAPHY.small,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  bottomBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.lg,
  },
  activeCartBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  viewCartBtn: {
    flex: 1,
  },
});

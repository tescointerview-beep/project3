import React, {useEffect} from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {CompositeNavigationProp, useNavigation} from '@react-navigation/native';
import {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {COLORS, RADII, SPACING, TYPOGRAPHY} from '../domain';
import {
  CartItemRow,
  EmptyStateView,
  ErrorBanner,
  LoadingView,
  PrimaryButton,
} from '../components';
import {useCart} from '../hooks';
import {MainTabParamList, RootStackParamList} from '../navigation/types';

type CartNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'CartTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const CartScreen: React.FC = () => {
  const navigation = useNavigation<CartNavProp>();
  const {
    items,
    summary,
    loading,
    mutatingProductId,
    error,
    refreshCart,
    incrementItem,
    decrementItem,
    removeItem,
    emptyCart,
    dismissError,
  } = useCart();

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const handleClearCart = () => {
    Alert.alert('Clear Cart', 'Remove all items from your grocery basket?', [
      {text: 'Keep Items', style: 'cancel'},
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: () => {
          emptyCart();
        },
      },
    ]);
  };

  if (loading && items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingView message="Loading your basket..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Your Basket</Text>
          <Text style={styles.subtitle}>
            {summary.itemCount} item(s) · {summary.uniqueItemCount} unique
          </Text>
        </View>
        {items.length > 0 ? (
          <TouchableOpacity onPress={handleClearCart}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {error ? <ErrorBanner message={error} onDismiss={dismissError} /> : null}

      {items.length === 0 ? (
        <EmptyStateView
          icon="🛒"
          title="Your basket is empty"
          subtitle="Explore 300+ fresh groceries across produce, dairy, bakery, and pantry aisles."
          actionTitle="Browse Groceries"
          onAction={() => navigation.navigate('CatalogTab')}
        />
      ) : (
        <>
          {/* Free Delivery Progress */}
          <View style={styles.deliveryBanner}>
            <Text style={styles.deliveryBannerText}>
              {summary.amountToFreeDelivery === 0
                ? '🎉 You unlocked FREE standard delivery!'
                : `Add $${summary.amountToFreeDelivery.toFixed(2)} more for FREE delivery`}
            </Text>
          </View>

          <FlatList
            data={items}
            keyExtractor={item => item.productId}
            contentContainerStyle={styles.listContent}
            renderItem={({item}) => (
              <CartItemRow
                item={item}
                isMutating={mutatingProductId === item.productId}
                onPressProduct={productId =>
                  navigation.navigate('ProductDetails', {productId})
                }
                onIncrement={incrementItem}
                onDecrement={decrementItem}
                onRemove={removeItem}
              />
            )}
          />

          {/* Summary Footer */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>
                ${summary.subtotal.toFixed(2)}
              </Text>
            </View>
            {summary.discount > 0 ? (
              <View style={styles.summaryRow}>
                <Text style={styles.savingsLabel}>Catalog Savings</Text>
                <Text style={styles.savingsValue}>
                  −${summary.discount.toFixed(2)}
                </Text>
              </View>
            ) : null}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>
                {summary.deliveryFee === 0
                  ? 'FREE'
                  : `$${summary.deliveryFee.toFixed(2)}`}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Estimated Tax (6%)</Text>
              <Text style={styles.summaryValue}>${summary.tax.toFixed(2)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${summary.total.toFixed(2)}</Text>
            </View>

            <PrimaryButton
              title={`Proceed to Checkout · $${summary.total.toFixed(2)}`}
              onPress={() => navigation.navigate('Checkout')}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
    color: COLORS.textPrimary,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  clearText: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.danger,
  },
  deliveryBanner: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  deliveryBannerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryDark,
    fontWeight: '700',
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: SPACING.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  summaryLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.textPrimary,
  },
  savingsLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
  },
  savingsValue: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.primary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  totalLabel: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
  },
  totalValue: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primaryDark,
  },
});

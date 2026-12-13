import React, {useEffect, useState} from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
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
  EmptyStateView,
  ErrorBanner,
  LoadingView,
  OrderCard,
} from '../components';
import {useOrders} from '../hooks';
import {MainTabParamList, RootStackParamList} from '../navigation/types';

type OrdersNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'OrdersTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const OrdersScreen: React.FC = () => {
  const navigation = useNavigation<OrdersNavProp>();
  const [refreshing, setRefreshing] = useState(false);

  const {
    orders,
    lastPlacedOrder,
    loading,
    cancellingOrderId,
    error,
    loadOrders,
    cancelExistingOrder,
    dismissLastOrder,
    dismissError,
  } = useOrders();

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const handleCancelOrder = (orderId: string) => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        {text: 'Keep Order', style: 'cancel'},
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            cancelExistingOrder(orderId);
          },
        },
      ],
    );
  };

  if (loading && orders.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingView message="Loading your order history..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Order History</Text>
        <Text style={styles.subtitle}>{orders.length} order(s)</Text>
      </View>

      {error ? <ErrorBanner message={error} onDismiss={dismissError} /> : null}

      {lastPlacedOrder ? (
        <View style={styles.confirmationBanner}>
          <View style={styles.confirmationTextWrap}>
            <Text style={styles.confirmationTitle}>
              Order {lastPlacedOrder.orderNumber} Confirmed!
            </Text>
            <Text style={styles.confirmationSubtitle}>
              Your fresh groceries are being prepared.
            </Text>
          </View>
          <TouchableOpacity onPress={dismissLastOrder}>
            <Text style={styles.dismissBtn}>✕</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {orders.length === 0 ? (
        <EmptyStateView
          icon="📦"
          title="No orders yet"
          subtitle="Once you place a grocery order, you can track and manage it here."
          actionTitle="Start Shopping"
          onAction={() => navigation.navigate('CatalogTab')}
        />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.primary}
            />
          }
          renderItem={({item}) => (
            <OrderCard
              order={item}
              cancelling={cancellingOrderId === item.id}
              onCancelOrder={handleCancelOrder}
              onReorderItem={productId =>
                navigation.navigate('ProductDetails', {productId})
              }
            />
          )}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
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
  },
  confirmationBanner: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.primary,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  confirmationTextWrap: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  confirmationTitle: {
    ...TYPOGRAPHY.bodyBold,
    color: COLORS.primaryDark,
  },
  confirmationSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryDark,
    marginTop: 2,
  },
  dismissBtn: {
    fontSize: 16,
    color: COLORS.primaryDark,
    fontWeight: '700',
    paddingHorizontal: SPACING.xs,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
});

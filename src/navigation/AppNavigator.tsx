import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {COLORS, TYPOGRAPHY} from '../domain';
import {useAppSelector} from '../hooks';
import {selectCartItemCount} from '../store';
import {
  CartScreen,
  CheckoutScreen,
  HomeScreen,
  OrdersScreen,
  ProductDetailsScreen,
  ProductListingScreen,
} from '../screens';
import {MainTabParamList, RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TabIcon: React.FC<{symbol: string; focused: boolean}> = ({
  symbol,
  focused,
}) => (
  <Text style={[styles.tabIcon, focused ? styles.tabFocused : styles.tabBlur]}>
    {symbol}
  </Text>
);

const createTabBarIcon =
  (symbol: string) =>
  ({focused}: {focused: boolean}) =>
    <TabIcon symbol={symbol} focused={focused} />;

const HOME_TAB_ICON = createTabBarIcon('🏠');
const CATALOG_TAB_ICON = createTabBarIcon('🥬');
const CART_TAB_ICON = createTabBarIcon('🛒');
const ORDERS_TAB_ICON = createTabBarIcon('📦');

const MainTabsNavigator: React.FC = () => {
  const cartCount = useAppSelector(selectCartItemCount);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: {
          ...TYPOGRAPHY.small,
          marginBottom: 2,
        },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 60,
          paddingTop: 6,
        },
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: HOME_TAB_ICON,
        }}
      />
      <Tab.Screen
        name="CatalogTab"
        component={ProductListingScreen}
        options={{
          title: 'Browse',
          tabBarIcon: CATALOG_TAB_ICON,
        }}
      />
      <Tab.Screen
        name="CartTab"
        component={CartScreen}
        options={{
          title: 'Cart',
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.secondary,
            color: COLORS.white,
          },
          tabBarIcon: CART_TAB_ICON,
        }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrdersScreen}
        options={{
          title: 'Orders',
          tabBarIcon: ORDERS_TAB_ICON,
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {backgroundColor: COLORS.surface},
          headerTintColor: COLORS.textPrimary,
          headerTitleStyle: {...TYPOGRAPHY.h3},
          headerShadowVisible: false,
        }}>
        <Stack.Screen
          name="MainTabs"
          component={MainTabsNavigator}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="ProductDetails"
          component={ProductDetailsScreen}
          options={{title: 'Product Details'}}
        />
        <Stack.Screen
          name="Checkout"
          component={CheckoutScreen}
          options={{title: 'Checkout'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 18,
  },
  tabFocused: {
    opacity: 1,
  },
  tabBlur: {
    opacity: 0.6,
  },
});

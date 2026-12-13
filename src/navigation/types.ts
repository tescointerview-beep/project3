import {NavigatorScreenParams} from '@react-navigation/native';
import {ProductCategoryId} from '../domain';

export type MainTabParamList = {
  HomeTab: undefined;
  CatalogTab: {category?: ProductCategoryId | 'all'; initialSearch?: string} | undefined;
  CartTab: undefined;
  OrdersTab: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  ProductDetails: {productId: string};
  Checkout: undefined;
};

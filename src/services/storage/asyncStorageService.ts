import AsyncStorage from '@react-native-async-storage/async-storage';
import {AppError} from '../../domain';

export const STORAGE_KEYS = {
  CART: '@smartgrocer/cart_v1',
  ORDERS: '@smartgrocer/orders_v1',
  ORDERS_SEEDED: '@smartgrocer/orders_seeded_v1',
} as const;

export const asyncStorageService = {
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      if (raw === null) {
        return null;
      }
      return JSON.parse(raw) as T;
    } catch (error) {
      throw new AppError(
        `Failed to read storage key "${key}": ${error instanceof Error ? error.message : 'Unknown error'}`,
        'STORAGE_ERROR',
        500,
      );
    }
  },

  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      throw new AppError(
        `Failed to persist storage key "${key}": ${error instanceof Error ? error.message : 'Unknown error'}`,
        'STORAGE_ERROR',
        500,
      );
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      throw new AppError(
        `Failed to remove storage key "${key}": ${error instanceof Error ? error.message : 'Unknown error'}`,
        'STORAGE_ERROR',
        500,
      );
    }
  },
};

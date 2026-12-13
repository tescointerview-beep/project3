import {createSelector} from '@reduxjs/toolkit';
import {RootState} from './store';

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartSummary = (state: RootState) => state.cart.summary;
export const selectCartItemCount = (state: RootState) => state.cart.summary.itemCount;

export const selectCartQuantityMap = createSelector(
  [selectCartItems],
  items => {
    const map: Record<string, number> = {};
    for (const item of items) {
      map[item.productId] = item.quantity;
    }
    return map;
  },
);

export const selectProductQuantityInCart = (
  state: RootState,
  productId: string,
): number => {
  const found = state.cart.items.find(item => item.productId === productId);
  return found ? found.quantity : 0;
};

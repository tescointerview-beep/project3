import {useCallback} from 'react';
import {
  addToCart,
  clearCart,
  clearCartError,
  fetchCart,
  removeFromCart,
  selectCartQuantityMap,
  updateCartItemQuantity,
} from '../store';
import {useAppDispatch, useAppSelector} from './useRedux';

export function useCart() {
  const dispatch = useAppDispatch();
  const cartState = useAppSelector(state => state.cart);
  const quantityMap = useAppSelector(selectCartQuantityMap);

  const refreshCart = useCallback(() => {
    return dispatch(fetchCart());
  }, [dispatch]);

  const addItem = useCallback(
    (productId: string, quantity = 1) => {
      return dispatch(addToCart({productId, quantity}));
    },
    [dispatch],
  );

  const setItemQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        return dispatch(removeFromCart(productId));
      }
      return dispatch(updateCartItemQuantity({productId, quantity}));
    },
    [dispatch],
  );

  const incrementItem = useCallback(
    (productId: string) => {
      const current = quantityMap[productId] ?? 0;
      if (current === 0) {
        return dispatch(addToCart({productId, quantity: 1}));
      }
      return dispatch(updateCartItemQuantity({productId, quantity: current + 1}));
    },
    [dispatch, quantityMap],
  );

  const decrementItem = useCallback(
    (productId: string) => {
      const current = quantityMap[productId] ?? 0;
      if (current <= 1) {
        return dispatch(removeFromCart(productId));
      }
      return dispatch(updateCartItemQuantity({productId, quantity: current - 1}));
    },
    [dispatch, quantityMap],
  );

  const removeItem = useCallback(
    (productId: string) => {
      return dispatch(removeFromCart(productId));
    },
    [dispatch],
  );

  const emptyCart = useCallback(() => {
    return dispatch(clearCart());
  }, [dispatch]);

  const dismissError = useCallback(() => {
    dispatch(clearCartError());
  }, [dispatch]);

  const getItemQuantity = useCallback(
    (productId: string): number => quantityMap[productId] ?? 0,
    [quantityMap],
  );

  return {
    ...cartState,
    quantityMap,
    getItemQuantity,
    refreshCart,
    addItem,
    setItemQuantity,
    incrementItem,
    decrementItem,
    removeItem,
    emptyCart,
    dismissError,
  };
}

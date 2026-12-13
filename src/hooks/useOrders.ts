import {useCallback} from 'react';
import {CreateOrderRequest} from '../domain';
import {
  cancelOrder,
  clearLastPlacedOrder,
  clearOrdersError,
  fetchOrders,
  placeOrder,
} from '../store';
import {useAppDispatch, useAppSelector} from './useRedux';

export function useOrders() {
  const dispatch = useAppDispatch();
  const ordersState = useAppSelector(state => state.orders);

  const loadOrders = useCallback(() => {
    return dispatch(fetchOrders());
  }, [dispatch]);

  const submitOrder = useCallback(
    (request: CreateOrderRequest) => {
      return dispatch(placeOrder(request));
    },
    [dispatch],
  );

  const cancelExistingOrder = useCallback(
    (orderId: string) => {
      return dispatch(cancelOrder(orderId));
    },
    [dispatch],
  );

  const dismissLastOrder = useCallback(() => {
    dispatch(clearLastPlacedOrder());
  }, [dispatch]);

  const dismissError = useCallback(() => {
    dispatch(clearOrdersError());
  }, [dispatch]);

  return {
    ...ordersState,
    loadOrders,
    submitOrder,
    cancelExistingOrder,
    dismissLastOrder,
    dismissError,
  };
}

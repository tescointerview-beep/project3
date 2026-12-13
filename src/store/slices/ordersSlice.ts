import {Draft, createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {AppError, CreateOrderRequest, Order} from '../../domain';
import {orderRepository} from '../../repository';

export interface OrdersSliceState {
  orders: readonly Order[];
  lastPlacedOrder: Order | null;
  loading: boolean;
  submitting: boolean;
  cancellingOrderId: string | null;
  error: string | null;
}

const initialState: OrdersSliceState = {
  orders: [],
  lastPlacedOrder: null,
  loading: false,
  submitting: false,
  cancellingOrderId: null,
  error: null,
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AppError || error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export const fetchOrders = createAsyncThunk<
  readonly Order[],
  void,
  {rejectValue: string}
>('orders/fetchOrders', async (_, {rejectWithValue}) => {
  try {
    return await orderRepository.getOrders();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to load orders'));
  }
});

export const placeOrder = createAsyncThunk<
  Order,
  CreateOrderRequest,
  {rejectValue: string}
>('orders/placeOrder', async (request, {rejectWithValue}) => {
  try {
    return await orderRepository.createOrder(request);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to place order'));
  }
});

export const cancelOrder = createAsyncThunk<
  Order,
  string,
  {rejectValue: string}
>('orders/cancelOrder', async (orderId, {rejectWithValue}) => {
  try {
    return await orderRepository.cancelOrder(orderId);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to cancel order'));
  }
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearLastPlacedOrder(state) {
      state.lastPlacedOrder = null;
    },
    clearOrdersError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchOrders.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload as Draft<readonly Order[]>;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to load orders';
      })
      .addCase(placeOrder.pending, state => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.submitting = false;
        const order = action.payload as Draft<Order>;
        state.lastPlacedOrder = order;
        state.orders = [order, ...state.orders];
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload ?? 'Failed to place order';
      })
      .addCase(cancelOrder.pending, (state, action) => {
        state.cancellingOrderId = action.meta.arg;
        state.error = null;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.cancellingOrderId = null;
        const updatedOrder = action.payload as Draft<Order>;
        state.orders = state.orders.map(order =>
          order.id === updatedOrder.id ? updatedOrder : order,
        );
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.cancellingOrderId = null;
        state.error = action.payload ?? 'Failed to cancel order';
      });
  },
});

export const {clearLastPlacedOrder, clearOrdersError} = ordersSlice.actions;

export default ordersSlice.reducer;

import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {
  AddToCartRequest,
  AppError,
  CartItem,
  CartStatePayload,
  CartSummary,
  PRICING_RULES,
  UpdateCartItemRequest,
} from '../../domain';
import {cartRepository} from '../../repository';
import {placeOrder} from './ordersSlice';

const EMPTY_SUMMARY: CartSummary = {
  itemCount: 0,
  uniqueItemCount: 0,
  subtotal: 0,
  discount: 0,
  deliveryFee: 0,
  tax: 0,
  total: 0,
  freeDeliveryThreshold: PRICING_RULES.FREE_DELIVERY_THRESHOLD,
  amountToFreeDelivery: PRICING_RULES.FREE_DELIVERY_THRESHOLD,
};

export interface CartSliceState {
  items: readonly CartItem[];
  summary: CartSummary;
  updatedAt: string | null;
  loading: boolean;
  mutatingProductId: string | null;
  error: string | null;
}

const initialState: CartSliceState = {
  items: [],
  summary: EMPTY_SUMMARY,
  updatedAt: null,
  loading: false,
  mutatingProductId: null,
  error: null,
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AppError || error instanceof Error) {
    return error.message;
  }
  return fallback;
}

function applyCartPayload(state: CartSliceState, payload: CartStatePayload) {
  state.items = payload.items;
  state.summary = payload.summary;
  state.updatedAt = payload.updatedAt;
}

export const fetchCart = createAsyncThunk<
  CartStatePayload,
  void,
  {rejectValue: string}
>('cart/fetchCart', async (_, {rejectWithValue}) => {
  try {
    return await cartRepository.getCart();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to load cart'));
  }
});

export const addToCart = createAsyncThunk<
  CartStatePayload,
  AddToCartRequest,
  {rejectValue: string}
>('cart/addToCart', async (request, {rejectWithValue}) => {
  try {
    return await cartRepository.addItem(request);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to add item to cart'));
  }
});

export const updateCartItemQuantity = createAsyncThunk<
  CartStatePayload,
  UpdateCartItemRequest,
  {rejectValue: string}
>('cart/updateCartItemQuantity', async (request, {rejectWithValue}) => {
  try {
    return await cartRepository.updateItemQuantity(request);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to update item quantity'));
  }
});

export const removeFromCart = createAsyncThunk<
  CartStatePayload,
  string,
  {rejectValue: string}
>('cart/removeFromCart', async (productId, {rejectWithValue}) => {
  try {
    return await cartRepository.removeItem(productId);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to remove item from cart'));
  }
});

export const clearCart = createAsyncThunk<
  CartStatePayload,
  void,
  {rejectValue: string}
>('cart/clearCart', async (_, {rejectWithValue}) => {
  try {
    return await cartRepository.clearCart();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to clear cart'));
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCartError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchCart.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        applyCartPayload(state, action.payload);
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to load cart';
      })
      .addCase(addToCart.pending, (state, action) => {
        state.mutatingProductId = action.meta.arg.productId;
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.mutatingProductId = null;
        applyCartPayload(state, action.payload);
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.mutatingProductId = null;
        state.error = action.payload ?? 'Failed to add item to cart';
      })
      .addCase(updateCartItemQuantity.pending, (state, action) => {
        state.mutatingProductId = action.meta.arg.productId;
        state.error = null;
      })
      .addCase(updateCartItemQuantity.fulfilled, (state, action) => {
        state.mutatingProductId = null;
        applyCartPayload(state, action.payload);
      })
      .addCase(updateCartItemQuantity.rejected, (state, action) => {
        state.mutatingProductId = null;
        state.error = action.payload ?? 'Failed to update quantity';
      })
      .addCase(removeFromCart.pending, (state, action) => {
        state.mutatingProductId = action.meta.arg;
        state.error = null;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.mutatingProductId = null;
        applyCartPayload(state, action.payload);
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.mutatingProductId = null;
        state.error = action.payload ?? 'Failed to remove item';
      })
      .addCase(clearCart.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(clearCart.fulfilled, (state, action) => {
        state.loading = false;
        applyCartPayload(state, action.payload);
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to clear cart';
      })
      .addCase(placeOrder.fulfilled, state => {
        state.items = [];
        state.summary = EMPTY_SUMMARY;
        state.updatedAt = new Date().toISOString();
      });
  },
});

export const {clearCartError} = cartSlice.actions;

export default cartSlice.reducer;

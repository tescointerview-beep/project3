import AsyncStorage from '@react-native-async-storage/async-storage';
import {MOCK_PRODUCTS} from '../src/services';
import {
  addToCart,
  createAppStore,
  fetchCart,
  fetchOrders,
  fetchProductsPage,
  placeOrder,
  removeFromCart,
  updateCartItemQuantity,
} from '../src/store';

describe('SmartGrocer Core Architecture', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('catalog contains exactly 300 unique grocery products across 10 categories', () => {
    expect(MOCK_PRODUCTS).toHaveLength(300);

    const uniqueIds = new Set(MOCK_PRODUCTS.map(p => p.id));
    const uniqueSkus = new Set(MOCK_PRODUCTS.map(p => p.sku));
    const categories = new Set(MOCK_PRODUCTS.map(p => p.category));

    expect(uniqueIds.size).toBe(300);
    expect(uniqueSkus.size).toBe(300);
    expect(categories.size).toBe(10);
  });

  test('products pagination & filtering works via Axios mock API and Redux Toolkit', async () => {
    const store = createAppStore();

    await store.dispatch(
      fetchProductsPage({
        params: {category: 'fruits_veg', page: 1, pageSize: 10},
      }),
    );

    const state = store.getState().products;
    expect(state.totalMatching).toBe(30);
    expect(state.items).toHaveLength(10);
    expect(state.hasMore).toBe(true);
    expect(state.items.every(item => item.category === 'fruits_veg')).toBe(true);
  });

  test('cart mutations persist to AsyncStorage and checkout creates order & clears cart', async () => {
    const store = createAppStore();
    const product = MOCK_PRODUCTS[0];

    await store.dispatch(fetchCart());
    expect(store.getState().cart.items).toHaveLength(0);

    await store.dispatch(addToCart({productId: product.id, quantity: 2}));
    expect(store.getState().cart.summary.itemCount).toBe(2);

    await store.dispatch(
      updateCartItemQuantity({productId: product.id, quantity: 3}),
    );
    expect(store.getState().cart.summary.itemCount).toBe(3);

    const secondProduct = MOCK_PRODUCTS[30];
    await store.dispatch(addToCart({productId: secondProduct.id, quantity: 1}));
    expect(store.getState().cart.summary.uniqueItemCount).toBe(2);

    await store.dispatch(removeFromCart(secondProduct.id));
    expect(store.getState().cart.summary.uniqueItemCount).toBe(1);

    const orderAction = await store.dispatch(
      placeOrder({
        shippingAddress: {
          fullName: 'Alex Morgan',
          phone: '555-0100',
          street: '742 Evergreen Terrace',
          city: 'San Francisco',
          postalCode: '94107',
        },
        deliverySlot: 'express_30m',
        paymentMethod: 'card',
        promoCode: 'FRESH10',
      }),
    );

    expect(orderAction.meta.requestStatus).toBe('fulfilled');
    expect(store.getState().cart.items).toHaveLength(0);
    expect(store.getState().orders.lastPlacedOrder?.promoCode).toBe('FRESH10');

    await store.dispatch(fetchOrders());
    expect(store.getState().orders.orders.length).toBeGreaterThanOrEqual(1);
  });
});

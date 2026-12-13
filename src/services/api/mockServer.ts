import {AxiosError, AxiosHeaders, AxiosResponse, InternalAxiosRequestConfig} from 'axios';
import {
  AddToCartRequest,
  ApiResponse,
  AppErrorCode,
  CartItem,
  CartStatePayload,
  CreateOrderRequest,
  Order,
  OrderItem,
  PRODUCT_CATEGORIES,
  PaginatedProductsResponse,
  Product,
  ProductCategoryId,
  ProductFilterParams,
  ProductSortOption,
  UpdateCartItemRequest,
} from '../../domain';
import {MOCK_PRODUCTS} from '../mock/productCatalog';
import {STORAGE_KEYS, asyncStorageService} from '../storage/asyncStorageService';
import {calculateCartSummary, calculateOrderPricing, roundCurrency} from './pricingCalculator';

const SIMULATED_LATENCY_MS = 120;

interface MockHttpErrorPayload {
  message: string;
  code: AppErrorCode;
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function wrapApiResponse<T>(data: T): ApiResponse<T> {
  return {
    data,
    meta: {
      requestId: `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
    },
  };
}

function buildAxiosResponse<T>(
  config: InternalAxiosRequestConfig,
  status: number,
  body: T,
): AxiosResponse<T> {
  return {
    data: body,
    status,
    statusText: status >= 200 && status < 300 ? 'OK' : 'ERROR',
    headers: new AxiosHeaders({'content-type': 'application/json'}),
    config,
  };
}

function createAxiosHttpError(
  config: InternalAxiosRequestConfig,
  status: number,
  message: string,
  code: AppErrorCode,
): AxiosError<MockHttpErrorPayload> {
  const response = buildAxiosResponse<MockHttpErrorPayload>(config, status, {
    message,
    code,
  });
  return new AxiosError<MockHttpErrorPayload>(
    message,
    code,
    config,
    undefined,
    response,
  );
}

function parseBody<T>(rawData: unknown): T {
  if (typeof rawData === 'string') {
    return JSON.parse(rawData) as T;
  }
  return (rawData ?? {}) as T;
}

function filterAndSortProducts(params: ProductFilterParams): PaginatedProductsResponse {
  const category = params.category ?? 'all';
  const search = (params.search ?? '').trim().toLowerCase();
  const sortBy: ProductSortOption = params.sortBy ?? 'featured';
  const organicOnly = Boolean(params.organicOnly);
  const inStockOnly = Boolean(params.inStockOnly);
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.max(1, Math.min(100, params.pageSize ?? 24));

  let filtered = MOCK_PRODUCTS.filter(product => {
    if (category !== 'all' && product.category !== category) {
      return false;
    }
    if (organicOnly && !product.isOrganic) {
      return false;
    }
    if (inStockOnly && product.stock <= 0) {
      return false;
    }
    if (search.length > 0) {
      const haystack = `${product.name} ${product.brand} ${product.sku} ${product.category}`.toLowerCase();
      if (!haystack.includes(search)) {
        return false;
      }
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'price_asc':
        return a.price - b.price;
      case 'price_desc':
        return b.price - a.price;
      case 'rating_desc':
        return b.rating - a.rating;
      case 'name_asc':
        return a.name.localeCompare(b.name);
      case 'featured':
      default:
        if (a.isFeatured !== b.isFeatured) {
          return a.isFeatured ? -1 : 1;
        }
        return b.rating - a.rating;
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    hasMore: safePage < totalPages,
  };
}

async function readStoredCartItems(): Promise<CartItem[]> {
  const stored = await asyncStorageService.getItem<CartItem[]>(STORAGE_KEYS.CART);
  return Array.isArray(stored) ? stored : [];
}

async function persistCartItems(items: CartItem[]): Promise<CartStatePayload> {
  await asyncStorageService.setItem(STORAGE_KEYS.CART, items);
  return {
    items,
    summary: calculateCartSummary(items),
    updatedAt: new Date().toISOString(),
  };
}

function buildSeedOrders(): Order[] {
  const sampleProducts = [MOCK_PRODUCTS[0], MOCK_PRODUCTS[30], MOCK_PRODUCTS[60]];
  const now = Date.now();
  const order1Date = new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString();
  const order2Date = new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString();

  const items1: OrderItem[] = [
    {
      productId: sampleProducts[0].id,
      name: sampleProducts[0].name,
      brand: sampleProducts[0].brand,
      category: sampleProducts[0].category,
      unit: sampleProducts[0].unit,
      icon: sampleProducts[0].icon,
      unitPrice: sampleProducts[0].price,
      quantity: 2,
      lineTotal: roundCurrency(sampleProducts[0].price * 2),
    },
    {
      productId: sampleProducts[1].id,
      name: sampleProducts[1].name,
      brand: sampleProducts[1].brand,
      category: sampleProducts[1].category,
      unit: sampleProducts[1].unit,
      icon: sampleProducts[1].icon,
      unitPrice: sampleProducts[1].price,
      quantity: 1,
      lineTotal: sampleProducts[1].price,
    },
  ];

  const items2: OrderItem[] = [
    {
      productId: sampleProducts[2].id,
      name: sampleProducts[2].name,
      brand: sampleProducts[2].brand,
      category: sampleProducts[2].category,
      unit: sampleProducts[2].unit,
      icon: sampleProducts[2].icon,
      unitPrice: sampleProducts[2].price,
      quantity: 3,
      lineTotal: roundCurrency(sampleProducts[2].price * 3),
    },
  ];

  const sub1 = roundCurrency(items1.reduce((acc, i) => acc + i.lineTotal, 0));
  const sub2 = roundCurrency(items2.reduce((acc, i) => acc + i.lineTotal, 0));

  return [
    {
      id: 'ord-seed-1002',
      orderNumber: 'SG-1002',
      createdAt: order1Date,
      estimatedDeliveryAt: order1Date,
      status: 'delivered',
      items: items1,
      totalItems: 3,
      pricing: {
        subtotal: sub1,
        discount: 0,
        deliveryFee: 4.99,
        tax: roundCurrency(sub1 * 0.06),
        total: roundCurrency(sub1 + 4.99 + sub1 * 0.06),
      },
      shippingAddress: {
        fullName: 'Alex Morgan',
        phone: '+1 (555) 234-8910',
        street: '742 Evergreen Terrace',
        apartment: 'Apt 4B',
        city: 'San Francisco',
        postalCode: '94107',
      },
      deliverySlot: 'morning_8_11',
      paymentMethod: 'card',
      promoCode: null,
    },
    {
      id: 'ord-seed-1001',
      orderNumber: 'SG-1001',
      createdAt: order2Date,
      estimatedDeliveryAt: order2Date,
      status: 'delivered',
      items: items2,
      totalItems: 3,
      pricing: {
        subtotal: sub2,
        discount: 0,
        deliveryFee: 4.99,
        tax: roundCurrency(sub2 * 0.06),
        total: roundCurrency(sub2 + 4.99 + sub2 * 0.06),
      },
      shippingAddress: {
        fullName: 'Alex Morgan',
        phone: '+1 (555) 234-8910',
        street: '742 Evergreen Terrace',
        apartment: 'Apt 4B',
        city: 'San Francisco',
        postalCode: '94107',
      },
      deliverySlot: 'evening_5_8',
      paymentMethod: 'apple_pay',
      promoCode: null,
    },
  ];
}

async function readStoredOrders(): Promise<Order[]> {
  const seeded = await asyncStorageService.getItem<boolean>(STORAGE_KEYS.ORDERS_SEEDED);
  const stored = await asyncStorageService.getItem<Order[]>(STORAGE_KEYS.ORDERS);

  if (!seeded && (!stored || stored.length === 0)) {
    const initialOrders = buildSeedOrders();
    await asyncStorageService.setItem(STORAGE_KEYS.ORDERS, initialOrders);
    await asyncStorageService.setItem(STORAGE_KEYS.ORDERS_SEEDED, true);
    return initialOrders;
  }

  return Array.isArray(stored) ? stored : [];
}

function findProductOrThrow(
  config: InternalAxiosRequestConfig,
  productId: string,
): Product {
  const product = MOCK_PRODUCTS.find(item => item.id === productId);
  if (!product) {
    throw createAxiosHttpError(config, 404, `Product "${productId}" not found`, 'NOT_FOUND');
  }
  return product;
}

export async function mockHttpAdapter(
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> {
  await delay(SIMULATED_LATENCY_MS);

  const method = (config.method ?? 'GET').toUpperCase();
  const rawUrl = config.url ?? '/';
  const cleanPath = rawUrl.replace(/^https?:\/\/[^/]+/, '').split('?')[0] || '/';

  // GET /products/featured
  if (method === 'GET' && cleanPath === '/products/featured') {
    const limit = Number((config.params as {limit?: number} | undefined)?.limit ?? 12);
    const featured = MOCK_PRODUCTS.filter(p => p.isFeatured).slice(0, limit);
    return buildAxiosResponse(config, 200, wrapApiResponse(featured));
  }

  // GET /products/count
  if (method === 'GET' && cleanPath === '/products/count') {
    return buildAxiosResponse(config, 200, wrapApiResponse(MOCK_PRODUCTS.length));
  }

  // GET /products/:id
  if (method === 'GET' && /^\/products\/[^/]+$/.test(cleanPath)) {
    const productId = cleanPath.split('/')[2];
    const product = findProductOrThrow(config, productId);
    return buildAxiosResponse(config, 200, wrapApiResponse(product));
  }

  // GET /products
  if (method === 'GET' && cleanPath === '/products') {
    const params = (config.params ?? {}) as ProductFilterParams & {
      category?: ProductCategoryId | 'all';
    };
    const result = filterAndSortProducts(params);
    return buildAxiosResponse(config, 200, wrapApiResponse(result));
  }

  // GET /categories
  if (method === 'GET' && cleanPath === '/categories') {
    return buildAxiosResponse(config, 200, wrapApiResponse(PRODUCT_CATEGORIES));
  }

  // GET /cart
  if (method === 'GET' && cleanPath === '/cart') {
    const items = await readStoredCartItems();
    const payload: CartStatePayload = {
      items,
      summary: calculateCartSummary(items),
      updatedAt: new Date().toISOString(),
    };
    return buildAxiosResponse(config, 200, wrapApiResponse(payload));
  }

  // POST /cart/items
  if (method === 'POST' && cleanPath === '/cart/items') {
    const body = parseBody<AddToCartRequest>(config.data);
    if (!body.productId || !Number.isInteger(body.quantity) || body.quantity <= 0) {
      throw createAxiosHttpError(
        config,
        400,
        'A valid productId and positive integer quantity are required',
        'VALIDATION_ERROR',
      );
    }

    const product = findProductOrThrow(config, body.productId);
    const items = await readStoredCartItems();
    const existingIndex = items.findIndex(item => item.productId === body.productId);
    const currentQty = existingIndex >= 0 ? items[existingIndex].quantity : 0;
    const nextQty = currentQty + body.quantity;

    if (nextQty > product.stock) {
      throw createAxiosHttpError(
        config,
        409,
        `Only ${product.stock} units of "${product.name}" available in stock`,
        'OUT_OF_STOCK',
      );
    }

    const updatedItems = [...items];
    if (existingIndex >= 0) {
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        product,
        quantity: nextQty,
      };
    } else {
      updatedItems.push({
        productId: product.id,
        product,
        quantity: body.quantity,
        addedAt: new Date().toISOString(),
      });
    }

    const payload = await persistCartItems(updatedItems);
    return buildAxiosResponse(config, 200, wrapApiResponse(payload));
  }

  // PATCH /cart/items/:productId
  if (method === 'PATCH' && /^\/cart\/items\/[^/]+$/.test(cleanPath)) {
    const productId = cleanPath.split('/')[3];
    const body = parseBody<UpdateCartItemRequest>(config.data);
    const product = findProductOrThrow(config, productId);
    const items = await readStoredCartItems();

    if (!Number.isInteger(body.quantity) || body.quantity < 0) {
      throw createAxiosHttpError(
        config,
        400,
        'Quantity must be a non-negative integer',
        'VALIDATION_ERROR',
      );
    }

    if (body.quantity === 0) {
      const filtered = items.filter(item => item.productId !== productId);
      const payload = await persistCartItems(filtered);
      return buildAxiosResponse(config, 200, wrapApiResponse(payload));
    }

    if (body.quantity > product.stock) {
      throw createAxiosHttpError(
        config,
        409,
        `Only ${product.stock} units of "${product.name}" available in stock`,
        'OUT_OF_STOCK',
      );
    }

    const existingIndex = items.findIndex(item => item.productId === productId);
    if (existingIndex === -1) {
      throw createAxiosHttpError(
        config,
        404,
        `Product "${productId}" is not in the cart`,
        'NOT_FOUND',
      );
    }

    const updatedItems = [...items];
    updatedItems[existingIndex] = {
      ...updatedItems[existingIndex],
      product,
      quantity: body.quantity,
    };

    const payload = await persistCartItems(updatedItems);
    return buildAxiosResponse(config, 200, wrapApiResponse(payload));
  }

  // DELETE /cart/items/:productId
  if (method === 'DELETE' && /^\/cart\/items\/[^/]+$/.test(cleanPath)) {
    const productId = cleanPath.split('/')[3];
    const items = await readStoredCartItems();
    const filtered = items.filter(item => item.productId !== productId);
    const payload = await persistCartItems(filtered);
    return buildAxiosResponse(config, 200, wrapApiResponse(payload));
  }

  // DELETE /cart
  if (method === 'DELETE' && cleanPath === '/cart') {
    const payload = await persistCartItems([]);
    return buildAxiosResponse(config, 200, wrapApiResponse(payload));
  }

  // GET /orders
  if (method === 'GET' && cleanPath === '/orders') {
    const orders = await readStoredOrders();
    const sorted = [...orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return buildAxiosResponse(config, 200, wrapApiResponse(sorted));
  }

  // GET /orders/:id
  if (method === 'GET' && /^\/orders\/[^/]+$/.test(cleanPath)) {
    const orderId = cleanPath.split('/')[2];
    const orders = await readStoredOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) {
      throw createAxiosHttpError(config, 404, `Order "${orderId}" not found`, 'NOT_FOUND');
    }
    return buildAxiosResponse(config, 200, wrapApiResponse(order));
  }

  // POST /orders
  if (method === 'POST' && cleanPath === '/orders') {
    const body = parseBody<CreateOrderRequest>(config.data);
    const cartItems = await readStoredCartItems();

    if (cartItems.length === 0) {
      throw createAxiosHttpError(
        config,
        400,
        'Cannot place an order with an empty cart',
        'VALIDATION_ERROR',
      );
    }

    const {shippingAddress, deliverySlot, paymentMethod, promoCode} = body;
    if (
      !shippingAddress?.fullName?.trim() ||
      !shippingAddress?.phone?.trim() ||
      !shippingAddress?.street?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.postalCode?.trim()
    ) {
      throw createAxiosHttpError(
        config,
        400,
        'Complete shipping address is required',
        'VALIDATION_ERROR',
      );
    }

    const orderItems: OrderItem[] = cartItems.map(item => ({
      productId: item.productId,
      name: item.product.name,
      brand: item.product.brand,
      category: item.product.category,
      unit: item.product.unit,
      icon: item.product.icon,
      unitPrice: item.product.price,
      quantity: item.quantity,
      lineTotal: roundCurrency(item.product.price * item.quantity),
    }));

    const {pricing, normalizedPromo} = calculateOrderPricing(
      cartItems,
      deliverySlot,
      promoCode,
    );

    const existingOrders = await readStoredOrders();
    const nextOrderNumber = 1001 + existingOrders.length;
    const now = new Date();
    const etaMinutes = deliverySlot === 'express_30m' ? 30 : 180;
    const estimatedDeliveryAt = new Date(now.getTime() + etaMinutes * 60 * 1000);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `SG-${nextOrderNumber}`,
      createdAt: now.toISOString(),
      estimatedDeliveryAt: estimatedDeliveryAt.toISOString(),
      status: 'confirmed',
      items: orderItems,
      totalItems: orderItems.reduce((acc, item) => acc + item.quantity, 0),
      pricing,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        street: shippingAddress.street.trim(),
        apartment: shippingAddress.apartment?.trim() || undefined,
        city: shippingAddress.city.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        instructions: shippingAddress.instructions?.trim() || undefined,
      },
      deliverySlot,
      paymentMethod,
      promoCode: normalizedPromo,
    };

    const nextOrders = [newOrder, ...existingOrders];
    await asyncStorageService.setItem(STORAGE_KEYS.ORDERS, nextOrders);
    await asyncStorageService.setItem(STORAGE_KEYS.ORDERS_SEEDED, true);
    await persistCartItems([]);

    return buildAxiosResponse(config, 201, wrapApiResponse(newOrder));
  }

  // POST /orders/:id/cancel
  if (method === 'POST' && /^\/orders\/[^/]+\/cancel$/.test(cleanPath)) {
    const orderId = cleanPath.split('/')[2];
    const orders = await readStoredOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index === -1) {
      throw createAxiosHttpError(config, 404, `Order "${orderId}" not found`, 'NOT_FOUND');
    }

    const current = orders[index];
    if (current.status === 'delivered' || current.status === 'cancelled') {
      throw createAxiosHttpError(
        config,
        400,
        `Order ${current.orderNumber} cannot be cancelled in "${current.status}" status`,
        'VALIDATION_ERROR',
      );
    }

    const updatedOrder: Order = {
      ...current,
      status: 'cancelled',
    };
    const nextOrders = [...orders];
    nextOrders[index] = updatedOrder;
    await asyncStorageService.setItem(STORAGE_KEYS.ORDERS, nextOrders);

    return buildAxiosResponse(config, 200, wrapApiResponse(updatedOrder));
  }

  throw createAxiosHttpError(
    config,
    404,
    `No mock endpoint registered for ${method} ${cleanPath}`,
    'NOT_FOUND',
  );
}

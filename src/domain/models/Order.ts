import {ProductCategoryId} from './Product';

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'card' | 'upi' | 'apple_pay' | 'cash_on_delivery';

export type DeliverySlot =
  | 'express_30m'
  | 'morning_8_11'
  | 'afternoon_12_3'
  | 'evening_5_8';

export interface ShippingAddress {
  readonly fullName: string;
  readonly phone: string;
  readonly street: string;
  readonly apartment?: string;
  readonly city: string;
  readonly postalCode: string;
  readonly instructions?: string;
}

export interface OrderItem {
  readonly productId: string;
  readonly name: string;
  readonly brand: string;
  readonly category: ProductCategoryId;
  readonly unit: string;
  readonly icon: string;
  readonly unitPrice: number;
  readonly quantity: number;
  readonly lineTotal: number;
}

export interface OrderPricing {
  readonly subtotal: number;
  readonly discount: number;
  readonly deliveryFee: number;
  readonly tax: number;
  readonly total: number;
}

export interface Order {
  readonly id: string;
  readonly orderNumber: string;
  readonly createdAt: string;
  readonly estimatedDeliveryAt: string;
  readonly status: OrderStatus;
  readonly items: readonly OrderItem[];
  readonly totalItems: number;
  readonly pricing: OrderPricing;
  readonly shippingAddress: ShippingAddress;
  readonly deliverySlot: DeliverySlot;
  readonly paymentMethod: PaymentMethod;
  readonly promoCode: string | null;
}

export interface CreateOrderRequest {
  readonly shippingAddress: ShippingAddress;
  readonly deliverySlot: DeliverySlot;
  readonly paymentMethod: PaymentMethod;
  readonly promoCode?: string;
}

import {Product} from './Product';

export interface CartItem {
  readonly productId: string;
  readonly product: Product;
  readonly quantity: number;
  readonly addedAt: string;
}

export interface CartSummary {
  readonly itemCount: number;
  readonly uniqueItemCount: number;
  readonly subtotal: number;
  readonly discount: number;
  readonly deliveryFee: number;
  readonly tax: number;
  readonly total: number;
  readonly freeDeliveryThreshold: number;
  readonly amountToFreeDelivery: number;
}

export interface CartStatePayload {
  readonly items: readonly CartItem[];
  readonly summary: CartSummary;
  readonly updatedAt: string;
}

export interface AddToCartRequest {
  readonly productId: string;
  readonly quantity: number;
}

export interface UpdateCartItemRequest {
  readonly productId: string;
  readonly quantity: number;
}

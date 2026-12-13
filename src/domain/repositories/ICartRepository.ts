import {
  AddToCartRequest,
  CartStatePayload,
  UpdateCartItemRequest,
} from '../models/Cart';

export interface ICartRepository {
  getCart(): Promise<CartStatePayload>;
  addItem(request: AddToCartRequest): Promise<CartStatePayload>;
  updateItemQuantity(request: UpdateCartItemRequest): Promise<CartStatePayload>;
  removeItem(productId: string): Promise<CartStatePayload>;
  clearCart(): Promise<CartStatePayload>;
}

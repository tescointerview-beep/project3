import {
  AddToCartRequest,
  CartStatePayload,
  ICartRepository,
  UpdateCartItemRequest,
} from '../domain';
import {cartApi} from '../services';

export class CartRepository implements ICartRepository {
  public async getCart(): Promise<CartStatePayload> {
    return cartApi.fetchCart();
  }

  public async addItem(request: AddToCartRequest): Promise<CartStatePayload> {
    return cartApi.addCartItem(request);
  }

  public async updateItemQuantity(
    request: UpdateCartItemRequest,
  ): Promise<CartStatePayload> {
    return cartApi.updateCartItemQuantity(request);
  }

  public async removeItem(productId: string): Promise<CartStatePayload> {
    return cartApi.removeCartItem(productId);
  }

  public async clearCart(): Promise<CartStatePayload> {
    return cartApi.clearCart();
  }
}

export const cartRepository: ICartRepository = new CartRepository();

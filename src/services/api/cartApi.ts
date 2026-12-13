import {
  AddToCartRequest,
  ApiResponse,
  CartStatePayload,
  UpdateCartItemRequest,
} from '../../domain';
import {httpClient} from './httpClient';

export const cartApi = {
  async fetchCart(): Promise<CartStatePayload> {
    const response = await httpClient.get<ApiResponse<CartStatePayload>>('/cart');
    return response.data.data;
  },

  async addCartItem(request: AddToCartRequest): Promise<CartStatePayload> {
    const response = await httpClient.post<ApiResponse<CartStatePayload>>(
      '/cart/items',
      request,
    );
    return response.data.data;
  },

  async updateCartItemQuantity(
    request: UpdateCartItemRequest,
  ): Promise<CartStatePayload> {
    const response = await httpClient.patch<ApiResponse<CartStatePayload>>(
      `/cart/items/${request.productId}`,
      request,
    );
    return response.data.data;
  },

  async removeCartItem(productId: string): Promise<CartStatePayload> {
    const response = await httpClient.delete<ApiResponse<CartStatePayload>>(
      `/cart/items/${productId}`,
    );
    return response.data.data;
  },

  async clearCart(): Promise<CartStatePayload> {
    const response = await httpClient.delete<ApiResponse<CartStatePayload>>('/cart');
    return response.data.data;
  },
};

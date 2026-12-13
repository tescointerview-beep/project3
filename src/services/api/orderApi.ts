import {ApiResponse, CreateOrderRequest, Order} from '../../domain';
import {httpClient} from './httpClient';

export const orderApi = {
  async fetchOrders(): Promise<readonly Order[]> {
    const response = await httpClient.get<ApiResponse<readonly Order[]>>('/orders');
    return response.data.data;
  },

  async fetchOrderById(orderId: string): Promise<Order> {
    const response = await httpClient.get<ApiResponse<Order>>(`/orders/${orderId}`);
    return response.data.data;
  },

  async createOrder(request: CreateOrderRequest): Promise<Order> {
    const response = await httpClient.post<ApiResponse<Order>>('/orders', request);
    return response.data.data;
  },

  async cancelOrder(orderId: string): Promise<Order> {
    const response = await httpClient.post<ApiResponse<Order>>(
      `/orders/${orderId}/cancel`,
    );
    return response.data.data;
  },
};

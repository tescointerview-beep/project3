import {CreateOrderRequest, Order} from '../models/Order';

export interface IOrderRepository {
  getOrders(): Promise<readonly Order[]>;
  getOrderById(orderId: string): Promise<Order>;
  createOrder(request: CreateOrderRequest): Promise<Order>;
  cancelOrder(orderId: string): Promise<Order>;
}

import {CreateOrderRequest, IOrderRepository, Order} from '../domain';
import {orderApi} from '../services';

export class OrderRepository implements IOrderRepository {
  public async getOrders(): Promise<readonly Order[]> {
    return orderApi.fetchOrders();
  }

  public async getOrderById(orderId: string): Promise<Order> {
    return orderApi.fetchOrderById(orderId);
  }

  public async createOrder(request: CreateOrderRequest): Promise<Order> {
    return orderApi.createOrder(request);
  }

  public async cancelOrder(orderId: string): Promise<Order> {
    return orderApi.cancelOrder(orderId);
  }
}

export const orderRepository: IOrderRepository = new OrderRepository();

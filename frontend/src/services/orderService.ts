
import api from "./api";
import type { Order, OrderStatus } from "../types/order";

interface OrdersResponse {
  count: number;
  orders: Order[];
}

interface UpdateOrderResponse {
  message: string;
  order: Order;
}

interface CreateOrderResponse {
  message: string;
  order: Order;
}

export type CreateOrderData = Omit<
  Order,
  "customer_user_id" | "status" | "delivery_attempts"
> & {
  status?: "PENDING";
  delivery_attempts?: 0;
};

export async function getOrders(): Promise<Order[]> {
  const response = await api.get<OrdersResponse>("/api/orders");

  return Array.isArray(response.data.orders)
    ? response.data.orders
    : [];
}

export async function getOrder(orderId: string): Promise<Order> {
  const response = await api.get<Order>(
    `/api/orders/${encodeURIComponent(orderId)}`
  );

  return response.data;
}

export async function createOrder(
  orderData: CreateOrderData
): Promise<Order> {
  const response = await api.post<CreateOrderResponse>(
    "/api/orders",
    orderData
  );

  return response.data.order;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<Order> {
  const response = await api.patch<UpdateOrderResponse>(
    `/api/orders/${encodeURIComponent(orderId)}`,
    { status }
  );

  return response.data.order;
}

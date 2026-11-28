
export type Priority = "LOW" | "NORMAL" | "HIGH" | "CRITICAL";

export type OrderStatus =
  | "PENDING"
  | "ASSIGNED"
  | "DISPATCHED"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "CANCELLED";

export interface Order {
  order_id: string;
  location_id: string;

  customer_name: string;
  customer_user_id?: string | null;

  address: string;
  city_or_district: string;
  state: string;
  pincode: string;

  latitude: number;
  longitude: number;

  weight_kg: number;
  priority: Priority;

  time_window_start: string;
  time_window_end: string;

  service_time_min: number;
  special_handling: string;

  order_date: string;
  status: OrderStatus | string;

  delivery_attempts: number;
}

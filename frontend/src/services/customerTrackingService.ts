
import api from "./api";
import type { Order } from "../types/order";

export interface CustomerTrackingStop {
  order_id: string;
  latitude: number;
  longitude: number;
  sequence: number;
  arrival_time?: string | null;
  service_start_time?: string | null;
  departure_time?: string | null;
  status?: string;
}

export interface CustomerTrackingRoute {
  route_id: string;
  status: string;
  total_stops?: number | null;
  total_distance_km?: number | null;
  stops: CustomerTrackingStop[];
  target_stop?: {
    sequence?: number | null;
    arrival_time?: string | null;
    service_start_time?: string | null;
    departure_time?: string | null;
    distance_from_previous_km?: number | null;
    travel_time_min?: number | null;
  } | null;
}

export interface CustomerTrackingVehicle {
  vehicle_id: string;
  vehicle_number?: string | null;
  vehicle_type?: string | null;
  current_latitude?: number | null;
  current_longitude?: number | null;
  location_available: boolean;
  location_label: string;
}

export interface CustomerTrackingResponse {
  order: Order;
  route: CustomerTrackingRoute | null;
  vehicle: CustomerTrackingVehicle | null;
  destination: {
    latitude: number;
    longitude: number;
    address: string;
    city_or_district: string;
    state: string;
    pincode: string;
  };
  tracking_metrics: {
    estimated_arrival: string | null;
    distance_remaining_km: number | null;
    time_remaining_min: number | null;
    route_progress_percent: number | null;
  };
}

export async function getCustomerTracking(
  orderId: string
): Promise<CustomerTrackingResponse> {
  const response = await api.get<CustomerTrackingResponse>(
    `/api/customer-tracking/${encodeURIComponent(orderId)}`
  );

  return response.data;
}

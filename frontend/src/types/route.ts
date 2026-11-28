import type { Priority } from "./order";

export type RouteStatus =
  | "PLANNED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "PAUSED";

export interface RouteOptimizationRequest {
  vehicle_ids?: string[];
  order_ids?: string[];
  date?: string;
}

export interface RouteStop {
  order_id: string;
  latitude: number;
  longitude: number;
  sequence: number;
  arrival_time?: string | null;
  departure_time?: string | null;
  distance_from_previous_km: number;
  travel_time_min: number;
  priority?: Priority;
}

export interface Route {
  route_id: string;
  vehicle_id: string;
  vehicle_number?: string;

  stops: RouteStop[];

  total_stops?: number;

  total_distance_km: number;
  total_duration_min: number;
  total_load_kg: number;
  estimated_cost: number;

  unassigned_order_ids?: string[];

  status: RouteStatus | string;
}

export interface DashboardOrderSummary {
  total: number;
  pending: number;
  assigned: number;
  in_transit: number;
  delivered: number;
  failed: number;
  cancelled: number;
}

export interface DashboardVehicleSummary {
  total: number;
  available: number;
  in_use: number;
  maintenance: number;
  inactive: number;
}

export interface DashboardRouteSummary {
  total: number;
  planned: number;
  in_progress: number;
  completed: number;
  cancelled: number;
}

export interface RouteStatistics {
  total_distance_km: number;
  total_duration_min: number;
  total_load_kg: number;
  total_estimated_cost: number;
}

export interface UnassignedOrdersSummary {
  count: number;
  order_ids: string[];
}

export interface DashboardSummary {
  orders: DashboardOrderSummary;
  vehicles: DashboardVehicleSummary;
  routes: DashboardRouteSummary;
  route_statistics: RouteStatistics;
  unassigned_orders: UnassignedOrdersSummary;
}
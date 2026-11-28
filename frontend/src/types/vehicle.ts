export type VehicleStatus =
  | "AVAILABLE"
  | "IN_USE"
  | "MAINTENANCE"
  | "INACTIVE";

export interface Vehicle {
  vehicle_id: string;

  vehicle_number: string;

  vehicle_type: string;

  capacity_kg: number;

  current_latitude: number;

  current_longitude: number;

  status: VehicleStatus;

  driver_id: string;

  max_route_hours: number;

  cost_per_km: number;
}
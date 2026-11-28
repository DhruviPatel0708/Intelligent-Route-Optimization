import api from "./api";
import type { Vehicle } from "../types/vehicle";

export interface DriverAccount {
  user_id: string;
  full_name: string;
  email: string;
}

interface VehiclesResponse {
  success: boolean;
  count: number;
  data: Vehicle[];
}

interface DriversResponse {
  success: boolean;
  count: number;
  data: DriverAccount[];
}

interface VehicleResponse {
  success: boolean;
  message?: string;
  data: Vehicle;
}

/**
 * Fetch all vehicles.
 * Supports both a plain array and the backend's wrapped response.
 */
export async function getVehicles(): Promise<Vehicle[]> {
  const response = await api.get<
    Vehicle[] | VehiclesResponse
  >("/api/vehicles");

  const result = response.data;

  return Array.isArray(result) ? result : result.data;
}

/**
 * Fetch one vehicle by ID.
 */
export async function getVehicle(
  vehicleId: string,
): Promise<Vehicle> {
  const response = await api.get<
    Vehicle | VehicleResponse
  >(`/api/vehicles/${encodeURIComponent(vehicleId)}`);

  const result = response.data;

  return "data" in result ? result.data : result;
}

/**
 * Fetch driver accounts for the admin assignment page.
 */
export async function getDrivers(): Promise<DriverAccount[]> {
  const response = await api.get<DriversResponse>(
    "/api/auth/drivers",
  );

  return response.data.data;
}

/**
 * Assign a vehicle to an existing driver.
 */
export async function assignVehicleToDriver(
  vehicleId: string,
  driverId: string,
): Promise<Vehicle> {
  const response = await api.patch<VehicleResponse>(
    `/api/vehicles/${encodeURIComponent(vehicleId)}`,
    { driver_id: driverId },
  );

  return response.data.data;
}

/**
 * Update the GPS location of the logged-in driver's assigned vehicle.
 *
 * Backend endpoint:
 * PATCH /api/vehicles/{vehicle_id}/location
 */
export async function updateDriverVehicleLocation(
  vehicleId: string,
  latitude: number,
  longitude: number,
): Promise<Vehicle> {
  const response = await api.patch<VehicleResponse>(
    `/api/vehicles/${encodeURIComponent(vehicleId)}/location`,
    {
      current_latitude: latitude,
      current_longitude: longitude,
    },
  );

  return response.data.data;
}
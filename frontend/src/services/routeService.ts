
import api from "./api";

import type {
  DashboardSummary,
  Route,
  RouteOptimizationRequest,
  RouteStatus,
} from "../types/route";

interface RoutesResponse {
  success: boolean;
  count?: number;
  data: Route[];
}

interface RouteResponse {
  success: boolean;
  message?: string;
  data: Route;
}

interface DashboardSummaryResponse {
  success: boolean;
  data: DashboardSummary;
}

function extractRoutes(
  result: Route[] | RoutesResponse,
): Route[] {
  return Array.isArray(result) ? result : result.data;
}

// Get all routes (Admin)
export async function getRoutes(): Promise<Route[]> {
  const response = await api.get<Route[] | RoutesResponse>(
    "/api/routes",
  );

  return extractRoutes(response.data);
}

// Get routes assigned to the logged-in Driver
export async function getMyRoutes(): Promise<Route[]> {
  const response = await api.get<Route[] | RoutesResponse>(
    "/api/routes/my",
  );

  return extractRoutes(response.data);
}

// Get a single route
export async function getRoute(
  routeId: string,
): Promise<Route> {
  const response = await api.get<Route | RouteResponse>(
    `/api/routes/${encodeURIComponent(routeId)}`,
  );

  const result = response.data;

  return "data" in result ? result.data : result;
}

// Get Admin dashboard summary
export async function getDashboardSummary(): Promise<DashboardSummary> {
  const response = await api.get<DashboardSummaryResponse>(
    "/api/dashboard/summary",
  );

  return response.data.data;
}

// Optimize routes (Admin)
export async function optimizeRoutes(
  request: RouteOptimizationRequest = {},
): Promise<Route[]> {
  const response = await api.post<Route[] | RoutesResponse>(
    "/api/routes/optimize",
    request,
  );

  return extractRoutes(response.data);
}

// Update route status (Admin)
export async function updateRouteStatus(
  routeId: string,
  status: RouteStatus,
): Promise<Route> {
  const response = await api.patch<Route | RouteResponse>(
    `/api/routes/${encodeURIComponent(routeId)}/status`,
    { status },
  );

  const result = response.data;

  return "data" in result ? result.data : result;
}

// Update route status (Driver)
export async function updateDriverRouteStatus(
  routeId: string,
  status: "IN_PROGRESS" | "COMPLETED",
): Promise<Route> {
  const response = await api.patch<RouteResponse>(
    `/api/routes/${encodeURIComponent(routeId)}/driver-status`,
    { status },
  );

  return response.data.data;
}

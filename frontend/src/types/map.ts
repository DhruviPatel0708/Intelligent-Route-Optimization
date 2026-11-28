
export interface MapPoint {
  id: string;
  latitude: number;
  longitude: number;
  label?: string;
  title?: string;
  type?: "ORDER" | "VEHICLE" | "STOP" | "CURRENT";
  status?: string;
  priority?: string;
  sequence?: number;
}

export interface RoadRoute {
  coordinates: [number, number][];
  distance_km: number;
  duration_min: number;
}

export interface MapRouteRequest {
  coordinates: [number, number][];
}

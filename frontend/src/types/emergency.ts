
export type EmergencyType =
  | "ACCIDENT"
  | "VEHICLE_BREAKDOWN"
  | "ROUTE_BLOCKAGE"
  | "MEDICAL_EMERGENCY"
  | "OTHER";

export type EmergencySeverity =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type EmergencyStatus =
  | "REPORTED"
  | "ACKNOWLEDGED"
  | "INVESTIGATING"
  | "RESOLVED";

export interface EmergencyReport {
  emergency_id: string;
  driver_id: string;
  driver_name: string;
  driver_email: string;
  emergency_type: EmergencyType;
  severity: EmergencySeverity;
  description: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  status: EmergencyStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface EmergencyReportUpdate {
  status: EmergencyStatus;
  admin_note?: string | null;
}

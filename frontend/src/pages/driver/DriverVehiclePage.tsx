
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Truck,
  Wallet,
  Wrench,
  XCircle,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import DashboardLayout from "../../components/DashboardLayout";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";

import useAuth from "../../hooks/useAuth";

import { getVehicles } from "../../services/vehicleService";

import type {
  Vehicle,
  VehicleStatus,
} from "../../types/vehicle";

import "../../styles/driver-dashboard.css";
import "../../styles/driver-vehicle.css";

const statusDetails: Record<
  VehicleStatus,
  {
    label: string;
    description: string;
    className: string;
    icon: ReactNode;
  }
> = {
  AVAILABLE: {
    label: "Available",
    description: "Vehicle is marked as available",
    className: "available",
    icon: <CheckCircle2 size={17} />,
  },
  IN_USE: {
    label: "In Use",
    description: "Vehicle is currently in use",
    className: "in-use",
    icon: <Truck size={17} />,
  },
  MAINTENANCE: {
    label: "Maintenance",
    description: "Vehicle is marked for maintenance",
    className: "maintenance",
    icon: <Wrench size={17} />,
  },
  INACTIVE: {
    label: "Inactive",
    description: "Vehicle is currently inactive",
    className: "inactive",
    icon: <XCircle size={17} />,
  },
};

export default function DriverVehiclePage() {
  const { user } = useAuth();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadVehicle = useCallback(async () => {
    if (!user?.user_id) {
      setVehicle(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const vehicles = await getVehicles();

      const assignedVehicle = vehicles.find(
        (item) => item.driver_id === user.user_id
      );

      setVehicle(assignedVehicle ?? null);
    } catch (err) {
      console.error("Vehicle loading error:", err);
      setError(
        "Unable to load your vehicle details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [user?.user_id]);

  useEffect(() => {
    void loadVehicle();
  }, [loadVehicle]);

  return (
    <DashboardLayout>
      <div className="driver-dashboard-page driver-vehicle-page">
        <section className="dashboard-page-header">
          <div>
            <span className="dashboard-eyebrow">DRIVER</span>
            <h1>My Vehicle</h1>
            <p>
              View your assigned vehicle, operating details and current
              location.
            </p>
          </div>

          <button
            type="button"
            className="vehicle-refresh-button"
            onClick={() => void loadVehicle()}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "vehicle-spin" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </section>

        {loading ? (
          <div className="vehicle-state-container">
            <LoadingState message="Loading your vehicle details..." />
          </div>
        ) : error ? (
          <div className="vehicle-state-container">
            <ErrorState
              message={error}
              onRetry={() => void loadVehicle()}
            />
          </div>
        ) : !vehicle ? (
          <div className="vehicle-state-container">
            <EmptyState
              icon={<Truck size={25} />}
              title="No vehicle assigned"
              message="There is currently no vehicle assigned to your driver account. Please contact your administrator."
            />
          </div>
        ) : (
          <VehicleContent
            vehicle={vehicle}
            driverId={user?.user_id ?? ""}
          />
        )}
      </div>
    </DashboardLayout>
  );
}

function VehicleContent({
  vehicle,
  driverId,
}: {
  vehicle: Vehicle;
  driverId: string;
}) {
  const status = statusDetails[vehicle.status];

  const hasValidCoordinates =
    Number.isFinite(vehicle.current_latitude) &&
    Number.isFinite(vehicle.current_longitude) &&
    vehicle.current_latitude >= -90 &&
    vehicle.current_latitude <= 90 &&
    vehicle.current_longitude >= -180 &&
    vehicle.current_longitude <= 180;

  const mapUrl = hasValidCoordinates
    ? `https://www.google.com/maps?q=${vehicle.current_latitude},${vehicle.current_longitude}`
    : null;

  return (
    <>
      {/* VEHICLE OVERVIEW */}
      <section className="vehicle-overview-card">
        <div className="vehicle-overview-main">
          <div className="vehicle-overview-icon">
            <Truck size={43} strokeWidth={1.7} />
          </div>

          <div className="vehicle-overview-copy">
            <span className="vehicle-section-label">
              YOUR ASSIGNED VEHICLE
            </span>

            <h2>{vehicle.vehicle_number}</h2>

            <p>{vehicle.vehicle_type}</p>

            <div className={`vehicle-status-pill ${status.className}`}>
              {status.icon}
              <span>{status.label}</span>
            </div>
          </div>
        </div>

        <div className="vehicle-overview-side">
          <span>VEHICLE IDENTIFICATION</span>
          <strong>{vehicle.vehicle_id}</strong>
          <small>{status.description}</small>
        </div>
      </section>

      {/* VEHICLE STATISTICS */}
      <section className="vehicle-stat-grid">
        <VehicleStat
          icon={<PackageCheck size={21} />}
          label="Load Capacity"
          value={`${formatNumber(vehicle.capacity_kg)} kg`}
          description="Maximum vehicle capacity"
          color="blue"
        />

        <VehicleStat
          icon={<Clock3 size={21} />}
          label="Route Duration"
          value={`${formatNumber(vehicle.max_route_hours)} hrs`}
          description="Maximum route hours"
          color="purple"
        />

        <VehicleStat
          icon={<Wallet size={21} />}
          label="Operating Cost"
          value={`₹${formatNumber(vehicle.cost_per_km)}`}
          description="Cost per kilometre"
          color="green"
        />
      </section>

      {/* INFORMATION PANELS */}
      <section className="vehicle-information-grid">
        <div className="vehicle-information-card">
          <div className="vehicle-card-heading">
            <div className="vehicle-heading-icon blue">
              <Truck size={19} />
            </div>

            <div>
              <span>VEHICLE DETAILS</span>
              <h3>Vehicle information</h3>
            </div>
          </div>

          <div className="vehicle-information-list">
            <VehicleInformation
              label="Vehicle number"
              value={vehicle.vehicle_number}
            />

            <VehicleInformation
              label="Vehicle type"
              value={vehicle.vehicle_type}
            />

            <VehicleInformation
              label="Vehicle ID"
              value={vehicle.vehicle_id}
            />

            <VehicleInformation
              label="Assigned driver ID"
              value={driverId}
            />

            <VehicleInformation
              label="Current status"
              value={status.label}
              statusClass={status.className}
            />
          </div>
        </div>

        <div className="vehicle-information-card">
          <div className="vehicle-card-heading">
            <div className="vehicle-heading-icon green">
              <MapPin size={19} />
            </div>

            <div>
              <span>LOCATION INFORMATION</span>
              <h3>Current vehicle location</h3>
            </div>
          </div>

          <div className="vehicle-location-display">
            <div className="vehicle-location-icon">
              <MapPin size={25} />
            </div>

            <div>
              <strong>
                {hasValidCoordinates
                  ? "Vehicle coordinates"
                  : "Location unavailable"}
              </strong>

              <p>
                {hasValidCoordinates
                  ? "Location recorded in your vehicle data"
                  : "The stored coordinates are missing or invalid."}
              </p>
            </div>
          </div>

          <div className="vehicle-information-list">
            <VehicleInformation
              label="Latitude"
              value={formatCoordinate(vehicle.current_latitude)}
            />

            <VehicleInformation
              label="Longitude"
              value={formatCoordinate(vehicle.current_longitude)}
            />
          </div>

          {mapUrl && (
            <a
              className="vehicle-map-link"
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin size={16} />
              View location on Google Maps
              <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </section>

      {/* VEHICLE STATUS NOTE */}
      <section className={`vehicle-status-note ${status.className}`}>
        <div className="vehicle-status-note-icon">
          {vehicle.status === "MAINTENANCE" ||
          vehicle.status === "INACTIVE" ? (
            <AlertTriangle size={19} />
          ) : (
            <ShieldCheck size={19} />
          )}
        </div>

        <div>
          <strong>Vehicle status: {status.label}</strong>

          <p>
            {vehicle.status === "AVAILABLE" &&
              "Your vehicle is marked as available in the system."}

            {vehicle.status === "IN_USE" &&
              "Your vehicle is marked as currently in use."}

            {vehicle.status === "MAINTENANCE" &&
              "Your vehicle is marked for maintenance. Contact your administrator if you need assistance."}

            {vehicle.status === "INACTIVE" &&
              "Your vehicle is marked as inactive. Contact your administrator for further information."}
          </p>
        </div>
      </section>
    </>
  );
}

function VehicleStat({
  icon,
  label,
  value,
  description,
  color,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  description: string;
  color: string;
}) {
  return (
    <article className="vehicle-stat-card">
      <div className={`vehicle-stat-icon ${color}`}>
        {icon}
      </div>

      <span>{label}</span>
      <strong>{value}</strong>
      <small>{description}</small>
    </article>
  );
}

function VehicleInformation({
  label,
  value,
  statusClass,
}: {
  label: string;
  value: string;
  statusClass?: string;
}) {
  return (
    <div className="vehicle-information-row">
      <span>{label}</span>

      {statusClass ? (
        <strong className={`vehicle-inline-status ${statusClass}`}>
          {value}
        </strong>
      ) : (
        <strong>{value}</strong>
      )}
    </div>
  );
}

function formatNumber(value: number): string {
  return Number.isFinite(value)
    ? new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 2,
      }).format(value)
    : "—";
}

function formatCoordinate(value: number): string {
  return Number.isFinite(value)
    ? value.toFixed(6)
    : "—";
}

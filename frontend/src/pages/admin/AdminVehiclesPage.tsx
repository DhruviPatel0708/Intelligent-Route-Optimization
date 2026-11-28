
import {
  Activity,
  CheckCircle2,
  Gauge,
  RefreshCw,
  Search,
  Truck,
  Wrench,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import DashboardLayout from "../../components/DashboardLayout";
import VehicleCard from "../../components/VehicleCard";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";

import { getVehicles } from "../../services/vehicleService";

import type {
  Vehicle,
  VehicleStatus,
} from "../../types/vehicle";

import "./AdminVehiclesPage.css";

type StatusFilter = "ALL" | VehicleStatus;

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadVehicles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getVehicles();

      setVehicles(data);
    } catch (err) {
      console.error("Admin vehicles error:", err);
      setError("Unable to load vehicles. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVehicles();
  }, [loadVehicles]);

  const summary = useMemo(() => {
    return {
      total: vehicles.length,
      available: vehicles.filter(
        (vehicle) => vehicle.status === "AVAILABLE"
      ).length,
      inUse: vehicles.filter(
        (vehicle) => vehicle.status === "IN_USE"
      ).length,
      maintenance: vehicles.filter(
        (vehicle) => vehicle.status === "MAINTENANCE"
      ).length,
    };
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    const query = search.trim().toLowerCase();

    return vehicles.filter((vehicle) => {
      const searchableFields = [
        vehicle.vehicle_id,
        vehicle.vehicle_number,
        vehicle.vehicle_type,
        vehicle.driver_id,
      ];

      const matchesSearch =
        !query ||
        searchableFields.some((field) =>
          String(field ?? "").toLowerCase().includes(query)
        );

      const matchesStatus =
        status === "ALL" || vehicle.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [vehicles, search, status]);

  return (
    <DashboardLayout>
      <main className="admin-vehicles-page">

        {/* Page Header */}
        <section className="admin-vehicles-header">
          <div>
            <span className="admin-vehicles-eyebrow">
              FLEET MANAGEMENT
            </span>

            <h1>Vehicle Management</h1>

            <p>
              Monitor your fleet, vehicle availability and operating
              information from one place.
            </p>
          </div>

          <button
            type="button"
            className="admin-vehicles-refresh"
            onClick={() => void loadVehicles()}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "admin-refresh-spinning" : ""}
            />
            {loading ? "Refreshing..." : "Refresh Fleet"}
          </button>
        </section>

        {/* Fleet Summary */}
        <section className="admin-vehicle-stats">

          <article className="admin-vehicle-stat">
            <div className="admin-vehicle-stat-icon total">
              <Truck size={21} />
            </div>

            <div>
              <span>Total Vehicles</span>
              <h2>{summary.total}</h2>
              <small>Registered fleet</small>
            </div>
          </article>

          <article className="admin-vehicle-stat">
            <div className="admin-vehicle-stat-icon available">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <span>Available</span>
              <h2>{summary.available}</h2>
              <small>Ready for assignment</small>
            </div>
          </article>

          <article className="admin-vehicle-stat">
            <div className="admin-vehicle-stat-icon in-use">
              <Activity size={21} />
            </div>

            <div>
              <span>In Use</span>
              <h2>{summary.inUse}</h2>
              <small>Currently operating</small>
            </div>
          </article>

          <article className="admin-vehicle-stat">
            <div className="admin-vehicle-stat-icon maintenance">
              <Wrench size={21} />
            </div>

            <div>
              <span>Maintenance</span>
              <h2>{summary.maintenance}</h2>
              <small>Under maintenance</small>
            </div>
          </article>

        </section>

        {/* Search and Filters */}
        <section className="admin-vehicle-toolbar">

          <div className="admin-vehicle-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search vehicle ID, number, type or driver..."
              aria-label="Search vehicles"
            />

            {search && (
              <button
                type="button"
                className="admin-vehicle-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>

          <select
            className="admin-vehicle-filter"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as StatusFilter)
            }
            aria-label="Filter vehicles by status"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="IN_USE">In Use</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="INACTIVE">Inactive</option>
          </select>

        </section>

        {/* Results Heading */}
        <section className="admin-vehicle-results-heading">
          <div>
            <h2>Fleet Vehicles</h2>
            <p>Overview of registered vehicles and their current status.</p>
          </div>

          <span className="admin-vehicle-result-count">
            {filteredVehicles.length} of {vehicles.length} vehicles
          </span>
        </section>

        {/* Vehicle Content */}
        {loading ? (
          <LoadingState message="Loading fleet vehicles..." />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => void loadVehicles()}
          />
        ) : filteredVehicles.length === 0 ? (
          <div className="admin-vehicle-empty">
            <EmptyState
              icon={<Truck size={24} />}
              title="No vehicles found"
              message={
                vehicles.length === 0
                  ? "There are currently no vehicles registered in the fleet."
                  : "No vehicles match your search or selected status."
              }
            />

            {(search || status !== "ALL") && (
              <button
                type="button"
                className="admin-vehicle-reset"
                onClick={() => {
                  setSearch("");
                  setStatus("ALL");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <section className="admin-vehicle-grid">
            {filteredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.vehicle_id}
                vehicle={vehicle}
              />
            ))}
          </section>
        )}

      </main>
    </DashboardLayout>
  );
}

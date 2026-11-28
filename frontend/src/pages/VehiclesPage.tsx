import {
  RefreshCw,
  Search,
  Truck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { getVehicles } from "../services/vehicleService";
import type {
  Vehicle,
  VehicleStatus,
} from "../types/vehicle";

import VehicleCard from "../components/VehicleCard";

export default function VehiclesPage() {
  const [vehicles, setVehicles] =
    useState<Vehicle[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState<"ALL" | VehicleStatus>("ALL");

  const loadVehicles = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getVehicles();

      setVehicles(data);
    } catch (error) {
      console.error(
        "Failed to load vehicles:",
        error
      );

      setError(
        "Unable to load vehicles. Please check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const filteredVehicles = useMemo(() => {
    const searchText = search
      .trim()
      .toLowerCase();

    return vehicles.filter((vehicle) => {
      const matchesSearch =
        !searchText ||
        vehicle.vehicle_id
          .toLowerCase()
          .includes(searchText) ||
        vehicle.vehicle_number
          .toLowerCase()
          .includes(searchText) ||
        vehicle.vehicle_type
          .toLowerCase()
          .includes(searchText) ||
        vehicle.driver_id
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        vehicle.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });
  }, [
    vehicles,
    search,
    statusFilter,
  ]);

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">
            FLEET OPERATIONS
          </span>

          <h2>Vehicles</h2>

          <p>
            Monitor your delivery fleet and vehicle
            availability.
          </p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={loadVehicles}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={
              loading
                ? "spin-animation"
                : ""
            }
          />

          Refresh
        </button>
      </div>

      <div className="vehicles-toolbar glass-panel">
        <div className="search-box">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search vehicle or driver..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <div className="filter-control">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as
                  | "ALL"
                  | VehicleStatus
              )
            }
          >
            <option value="ALL">
              All Vehicles
            </option>

            <option value="AVAILABLE">
              Available
            </option>

            <option value="IN_USE">
              In Use
            </option>

            <option value="MAINTENANCE">
              Maintenance
            </option>

            <option value="INACTIVE">
              Inactive
            </option>
          </select>
        </div>
      </div>

      <div className="vehicles-result-bar">
        <div className="orders-result-count">
          <Truck size={16} />

          <span>
            Showing{" "}
            <strong>
              {filteredVehicles.length}
            </strong>{" "}
            of{" "}
            <strong>
              {vehicles.length}
            </strong>{" "}
            vehicles
          </span>
        </div>
      </div>

      {loading ? (
        <div className="page-loading glass-panel">
          <div className="loading-spinner" />

          <span>
            Loading vehicles...
          </span>
        </div>
      ) : error ? (
        <div className="page-error glass-panel">
          <strong>
            Unable to load vehicles
          </strong>

          <p>{error}</p>

          <button
            type="button"
            className="primary-button"
            onClick={loadVehicles}
          >
            Try Again
          </button>
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="empty-state glass-panel">
          <Truck size={32} />

          <h3>
            No vehicles found
          </h3>

          <p>
            Try changing your search or filter.
          </p>
        </div>
      ) : (
        <div className="vehicles-grid">
          {filteredVehicles.map(
            (vehicle) => (
              <VehicleCard
                key={vehicle.vehicle_id}
                vehicle={vehicle}
              />
            )
          )}
        </div>
      )}
    </section>
  );
}
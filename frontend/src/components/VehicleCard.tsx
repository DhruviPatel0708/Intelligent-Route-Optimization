import {
  CarFront,
  Gauge,
  MapPin,
  Weight,
} from "lucide-react";

import type {
  Vehicle,
} from "../types/vehicle";

import StatusBadge from "./StatusBadge";

interface VehicleCardProps {
  vehicle: Vehicle;
  onView?: () => void;
}

export default function VehicleCard({
  vehicle,
  onView,
}: VehicleCardProps) {
  return (
    <article className="data-card vehicle-card">

      <div className="data-card-header">

        <div className="vehicle-heading">

          <div className="vehicle-icon">
            <CarFront size={20} />
          </div>

          <div>
            <span className="data-card-label">
              VEHICLE
            </span>

            <h3>
              {vehicle.vehicle_number}
            </h3>
          </div>

        </div>

        <StatusBadge
          status={vehicle.status}
        />

      </div>

      <div className="vehicle-type">
        {vehicle.vehicle_type}
      </div>

      <div className="vehicle-info-list">

        <div>
          <Weight size={15} />

          <span>
            Capacity
          </span>

          <strong>
            {vehicle.capacity_kg} kg
          </strong>
        </div>

        <div>
          <Gauge size={15} />

          <span>
            Max route
          </span>

          <strong>
            {vehicle.max_route_hours} hrs
          </strong>
        </div>

        <div>
          <MapPin size={15} />

          <span>
            Location
          </span>

          <strong>
            {vehicle.current_latitude.toFixed(4)},
            {" "}
            {vehicle.current_longitude.toFixed(4)}
          </strong>
        </div>

      </div>

      {onView && (
        <button
          type="button"
          className="card-outline-button"
          onClick={onView}
        >
          View vehicle
        </button>
      )}

    </article>
  );
}
import {
  ArrowRight,
  CircleDot,
  Map,
  Navigation,
  Package,
} from "lucide-react";

import type {
  Route,
  RouteStatus,
} from "../types/route";

import StatusBadge from "./StatusBadge";

interface RouteCardProps {
  route: Route;
  onView?: () => void;
  onStatusChange?: (
    status: RouteStatus
  ) => void;
}

export default function RouteCard({
  route,
  onView,
  onStatusChange,
}: RouteCardProps) {
  const canStart =
    route.status === "PLANNED";

  const canComplete =
    route.status === "IN_PROGRESS";

  return (
    <article className="data-card route-card">
      <div className="data-card-header">
        <div>
          <span className="data-card-label">
            ROUTE
          </span>

          <h3>
            {route.route_id}
          </h3>
        </div>

        <StatusBadge
          status={route.status}
        />
      </div>

      <div className="route-vehicle">
        <Navigation size={16} />

        <span>
          Vehicle
        </span>

        <strong>
          {route.vehicle_number ||
            route.vehicle_id}
        </strong>
      </div>

      <div className="route-stop-preview">
        {route.stops
          .slice(0, 3)
          .map((stop, index) => (
            <div
              className="route-stop-row"
              key={`${stop.order_id}-${index}`}
            >
              <span className="route-stop-number">
                {stop.sequence}
              </span>

              <div>
                <strong>
                  {stop.order_id}
                </strong>

                <span>
                  {stop.arrival_time ||
                    "Scheduled stop"}
                </span>
              </div>
            </div>
          ))}

        {route.stops.length > 3 && (
          <span className="route-more-stops">
            +{route.stops.length - 3} more stops
          </span>
        )}

        {route.stops.length === 0 && (
          <div className="route-empty-stops">
            <CircleDot size={15} />

            <span>
              No stops assigned
            </span>
          </div>
        )}
      </div>

      <div className="route-stat-row">
        <div>
          <Map size={15} />

          <span>
            Distance
          </span>

          <strong>
            {route.total_distance_km.toFixed(1)}
            {" km"}
          </strong>
        </div>

        <div>
          <Package size={15} />

          <span>
            Load
          </span>

          <strong>
            {route.total_load_kg}
            {" kg"}
          </strong>
        </div>
      </div>

      <div className="data-card-footer">
        <span className="route-duration">
          {Math.round(
            route.total_duration_min
          )}{" "}
          min
        </span>

        <div className="route-card-actions">
          {canStart &&
            onStatusChange && (
              <button
                type="button"
                className="dashboard-primary-button compact"
                onClick={() =>
                  onStatusChange(
                    "IN_PROGRESS"
                  )
                }
              >
                Start route
              </button>
            )}

          {canComplete &&
            onStatusChange && (
              <button
                type="button"
                className="dashboard-primary-button compact"
                onClick={() =>
                  onStatusChange(
                    "COMPLETED"
                  )
                }
              >
                Complete
              </button>
            )}

          {onView && (
            <button
              type="button"
              className="text-action-button"
              onClick={onView}
            >
              Open route
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
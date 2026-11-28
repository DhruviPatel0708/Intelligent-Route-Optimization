
import {
  ArrowRight,
  Clock3,
  MapPinned,
  PackageCheck,
  RefreshCw,
  Route as RouteIcon,
  Truck,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import { useNavigate } from "react-router-dom";

import DashboardLayout from "../../components/DashboardLayout";
import StatusBadge from "../../components/StatusBadge";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";

import {
  getRoutes,
  optimizeRoutes,
  updateRouteStatus,
} from "../../services/routeService";

import type {
  Route,
  RouteStatus,
} from "../../types/route";

export default function AdminRoutesPage() {
  const navigate = useNavigate();

  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);
  const [error, setError] = useState("");

  const loadRoutes = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getRoutes();

      setRoutes(data);
    } catch (err) {
      console.error("Admin routes error:", err);
      setError("Unable to load routes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoutes();
  }, [loadRoutes]);

  const handleOptimize = async () => {
    try {
      setOptimizing(true);
      setError("");

      await optimizeRoutes();

      await loadRoutes();
    } catch (err) {
      console.error("Route optimization error:", err);

      setError("Route optimization could not be completed.");
    } finally {
      setOptimizing(false);
    }
  };

  const handleStatusChange = async (
    routeId: string,
    status: RouteStatus
  ) => {
    try {
      setError("");

      await updateRouteStatus(routeId, status);

      await loadRoutes();
    } catch (err) {
      console.error("Route status error:", err);

      setError("Unable to update route status.");
    }
  };

  return (
    <DashboardLayout>
      <section className="dashboard-page-header admin-routes-header">
        <div className="admin-routes-heading-content">
          <span className="dashboard-eyebrow">
            ROUTE MANAGEMENT
          </span>

          <h1>Routes</h1>

          <p>
            Review optimized routes, vehicle assignments
            and delivery stops.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-primary-button"
          onClick={() => void handleOptimize()}
          disabled={optimizing}
        >
          <RefreshCw
            size={17}
            className={optimizing ? "spin-icon" : ""}
          />

          {optimizing ? "Optimizing..." : "Optimize routes"}

          <ArrowRight size={15} />
        </button>
      </section>

      {error && routes.length > 0 && (
        <div className="admin-inline-error">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState message="Loading routes..." />
      ) : error && routes.length === 0 ? (
        <ErrorState
          message={error}
          onRetry={loadRoutes}
        />
      ) : routes.length === 0 ? (
        <EmptyState
          icon={<RouteIcon size={22} />}
          title="No routes available"
          message="Routes will appear after route optimization is completed."
        />
      ) : (
        <section className="admin-route-list">
          {routes.map((route) => (
            <article
              className="admin-route-card"
              key={route.route_id}
            >
              {/* ROUTE CARD HEADER */}

              <div className="admin-route-card-header">
                <div>
                  <span>ROUTE ID</span>

                  <h2>{route.route_id}</h2>
                </div>

                <StatusBadge status={route.status} />
              </div>

              {/* ROUTE INFORMATION */}

              <div className="admin-route-info-grid">
                <RouteInfo
                  icon={<Truck size={17} />}
                  label="Vehicle"
                  value={
                    route.vehicle_number || route.vehicle_id
                  }
                />

                <RouteInfo
                  icon={<MapPinned size={17} />}
                  label="Distance"
                  value={`${route.total_distance_km.toFixed(1)} km`}
                />

                <RouteInfo
                  icon={<Clock3 size={17} />}
                  label="Duration"
                  value={`${Math.round(route.total_duration_min)} min`}
                />

                <RouteInfo
                  icon={<PackageCheck size={17} />}
                  label="Load"
                  value={`${route.total_load_kg.toFixed(1)} kg`}
                />
              </div>

              {/* ROUTE SUMMARY */}

              <div className="admin-route-summary">
                <div className="admin-route-summary-item">
                  <span className="admin-route-summary-label">
                    Total stops
                  </span>

                  <strong>
                    {route.total_stops ?? route.stops.length}
                  </strong>
                </div>

                <div className="admin-route-summary-item">
                  <span className="admin-route-summary-label">
                    Estimated cost
                  </span>

                  <strong>
                    ₹{route.estimated_cost.toFixed(2)}
                  </strong>
                </div>

                {route.unassigned_order_ids &&
                  route.unassigned_order_ids.length > 0 && (
                    <div className="admin-route-unassigned">
                      <strong>
                        {route.unassigned_order_ids.length}
                      </strong>

                      <span>Unassigned orders</span>
                    </div>
                  )}
              </div>

              {/* ROUTE ACTIONS */}

              <div className="admin-route-actions">
                {route.status === "PLANNED" && (
                  <button
                    type="button"
                    className="secondary-action-button"
                    onClick={() =>
                      void handleStatusChange(
                        route.route_id,
                        "IN_PROGRESS"
                      )
                    }
                  >
                    Start route
                  </button>
                )}

                {route.status === "IN_PROGRESS" && (
                  <button
                    type="button"
                    className="secondary-action-button"
                    onClick={() =>
                      void handleStatusChange(
                        route.route_id,
                        "COMPLETED"
                      )
                    }
                  >
                    Complete route
                  </button>
                )}

                <button
                  type="button"
                  className="panel-link"
                  onClick={() => navigate("/map")}
                >
                  View map
                  <ArrowRight size={15} />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </DashboardLayout>
  );
}

function RouteInfo({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="admin-route-info">
      <div className="admin-route-info-icon">
        {icon}
      </div>

      <div className="admin-route-info-content">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

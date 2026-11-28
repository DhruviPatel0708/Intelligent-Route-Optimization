
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  MapPinned,
  Navigation,
  PackageCheck,
  Play,
  Route as RouteIcon,
  Truck,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import DashboardLayout from "../../components/DashboardLayout";
import StatusBadge from "../../components/StatusBadge";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";

import useAuth from "../../hooks/useAuth";

import { getOrders } from "../../services/orderService";

import {
  getMyRoutes,
  updateDriverRouteStatus,
} from "../../services/routeService";

import { getVehicles } from "../../services/vehicleService";

import type { Order } from "../../types/order";
import type { Route } from "../../types/route";
import type { Vehicle } from "../../types/vehicle";

import "../../styles/driver-route.css";

export default function DriverRoutePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [routes, setRoutes] = useState<Route[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  // Load Driver-specific route data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [routesData, ordersData, vehiclesData] =
        await Promise.all([
          getMyRoutes(),
          getOrders(),
          getVehicles(),
        ]);

      setRoutes(routesData);
      setOrders(ordersData);
      setVehicles(vehiclesData);
    } catch (err) {
      console.error("Driver route loading error:", err);
      setError("Unable to load your route. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Map orders by ID
  const orderMap = useMemo(
    () =>
      new Map<string, Order>(
        orders.map((order) => [order.order_id, order])
      ),
    [orders]
  );

  // Select the active route, or the first available route
  const route = useMemo(
    () =>
      routes.find(
        (item) =>
          item.status === "IN_PROGRESS" ||
          item.status === "PLANNED" ||
          item.status === "ASSIGNED"
      ) ?? routes[0],
    [routes]
  );

  // Find the assigned vehicle
  const vehicle = useMemo(
    () =>
      route
        ? vehicles.find(
            (item) => item.vehicle_id === route.vehicle_id
          )
        : undefined,
    [route, vehicles]
  );

  // Count delivered stops
  const completedStops = useMemo(
    () =>
      route
        ? route.stops.filter(
            (stop) =>
              orderMap.get(stop.order_id)?.status === "DELIVERED"
          ).length
        : 0,
    [route, orderMap]
  );

  // Sort stops by delivery sequence
  const sortedStops = useMemo(
    () =>
      [...(route?.stops ?? [])].sort(
        (a, b) => a.sequence - b.sequence
      ),
    [route]
  );

  // Find the next undelivered stop
  const nextStop = useMemo(
    () =>
      sortedStops.find(
        (stop) =>
          orderMap.get(stop.order_id)?.status !== "DELIVERED"
      ),
    [sortedStops, orderMap]
  );

  // Calculate route progress
  const progress =
    route && route.stops.length > 0
      ? Math.round(
          (completedStops / route.stops.length) * 100
        )
      : 0;

  // Start route using Driver-specific API
  const handleStartRoute = async () => {
    if (
      !route ||
      updating ||
      (route.status !== "PLANNED" &&
        route.status !== "ASSIGNED")
    ) {
      return;
    }

    try {
      setUpdating(true);
      setError("");

      await updateDriverRouteStatus(
        route.route_id,
        "IN_PROGRESS"
      );

      await loadData();
    } catch (err) {
      console.error("Start route error:", err);
      setError("Unable to start the route. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  // Complete route only after all stops are delivered
  const handleCompleteRoute = async () => {
    if (
      !route ||
      updating ||
      route.status !== "IN_PROGRESS" ||
      route.stops.length === 0 ||
      completedStops !== route.stops.length
    ) {
      return;
    }

    try {
      setUpdating(true);
      setError("");

      await updateDriverRouteStatus(
        route.route_id,
        "COMPLETED"
      );

      await loadData();
    } catch (err) {
      console.error("Complete route error:", err);
      setError("Unable to complete the route. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="driver-route-page">
          <LoadingState message="Loading your route..." />
        </div>
      </DashboardLayout>
    );
  }

  if (error && routes.length === 0) {
    return (
      <DashboardLayout>
        <div className="driver-route-page">
          <ErrorState
            message={error}
            onRetry={() => void loadData()}
          />
        </div>
      </DashboardLayout>
    );
  }

  if (!route) {
    return (
      <DashboardLayout>
        <div className="driver-route-page">
          <EmptyState
            icon={<RouteIcon size={22} />}
            title="No route assigned"
            message="There is currently no route assigned to your account."
            action={
              <button
                type="button"
                className="dashboard-primary-button"
                onClick={() => navigate("/driver/dashboard")}
              >
                Back to dashboard
              </button>
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="driver-route-page">

        {/* Back navigation */}
        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/driver/dashboard")}
        >
          <ArrowLeft size={16} />
          Driver Dashboard
        </button>

        {/* Route header */}
        <section className="dashboard-page-header">
          <div>
            <span className="dashboard-eyebrow">
              MY ROUTE
            </span>

            <h1>{route.route_id}</h1>

            <p>
              Follow your assigned delivery stops and complete
              deliveries in sequence.
            </p>
          </div>

          <div className="driver-route-actions">
            <StatusBadge status={route.status} />

            {(route.status === "PLANNED" ||
              route.status === "ASSIGNED") && (
              <button
                type="button"
                className="dashboard-primary-button"
                disabled={updating}
                onClick={() => void handleStartRoute()}
              >
                <Play size={15} />
                {updating ? "Starting..." : "Start Route"}
              </button>
            )}

            <button
              type="button"
              className="secondary-action-button"
              onClick={() => navigate("/map")}
            >
              <Navigation size={15} />
              Open Map
            </button>
          </div>
        </section>

        {/* Error message */}
        {error && (
          <div className="page-error-inline" role="alert">
            {error}
          </div>
        )}

        {/* Route summary */}
        <section className="driver-route-summary">

          <div>
            <RouteIcon size={18} />
            <span>Total Distance</span>
            <strong>
              {Number(route.total_distance_km || 0).toFixed(1)} km
            </strong>
          </div>

          <div>
            <Clock3 size={18} />
            <span>Planned Duration</span>
            <strong>
              {Math.round(route.total_duration_min || 0)} min
            </strong>
          </div>

          <div>
            <PackageCheck size={18} />
            <span>Route Load</span>
            <strong>
              {Number(route.total_load_kg || 0).toFixed(1)} kg
            </strong>
          </div>

          <div>
            <Truck size={18} />
            <span>Assigned Vehicle</span>
            <strong>
              {vehicle?.vehicle_number || route.vehicle_id}
            </strong>
          </div>

        </section>

        {/* Route progress */}
        <section className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <span>ROUTE PROGRESS</span>
              <h2>
                {completedStops} of {route.stops.length} stops completed
              </h2>
            </div>

            <strong className="route-progress-number">
              {progress}%
            </strong>
          </div>

          <div
            className="route-progress-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Delivery route progress"
            style={{
              display: "block",
              width: "100%",
              height: "11px",
              minHeight: "11px",
              backgroundColor: "#e8eef5",
              borderRadius: "20px",
              overflow: "hidden",
              boxSizing: "border-box",
            }}
          >
            <div
              className="route-progress-fill"
              style={{
                display: "block",
                width: `${progress}%`,
                height: "100%",
                minHeight: "11px",
                background:
                  "linear-gradient(90deg, #4168ec, #69b99b)",
                borderRadius: "20px",
                transition: "width 0.4s ease",
              }}
            />
          </div>
        </section>

        {/* Next stop */}
        <section className="next-stop-panel">
          <div className="next-stop-icon">
            <MapPinned size={23} />
          </div>

          <div className="next-stop-content">
            <span>NEXT STOP</span>

            {nextStop ? (
              <>
                <strong>
                  Stop #{nextStop.sequence} · {nextStop.order_id}
                </strong>

                <p>
                  {orderMap.get(nextStop.order_id)?.address ||
                    `${nextStop.latitude}, ${nextStop.longitude}`}
                </p>
              </>
            ) : (
              <>
                <strong>All stops delivered</strong>
                <p>
                  You have completed all assigned deliveries.
                </p>
              </>
            )}
          </div>

          {nextStop && (
            <button
              type="button"
              className="secondary-action-button"
              onClick={() => navigate("/map")}
            >
              <Navigation size={15} />
              Navigate
            </button>
          )}
        </section>

        {/* Delivery sequence */}
        <section className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <span>ROUTE STOPS</span>
              <h2>Delivery Sequence</h2>
            </div>

            <strong>
              {completedStops}/{route.stops.length} Completed
            </strong>
          </div>

          <div className="driver-stop-list">
            {sortedStops.map((stop) => {
              const order = orderMap.get(stop.order_id);

              const delivered =
                order?.status === "DELIVERED";

              const isNext =
                nextStop?.order_id === stop.order_id;

              return (
                <div
                  className={`driver-stop ${
                    delivered
                      ? "completed"
                      : isNext
                        ? "next"
                        : ""
                  }`}
                  key={`${route.route_id}-${stop.order_id}`}
                >
                  <div className="driver-stop-sequence">
                    {delivered ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      stop.sequence
                    )}
                  </div>

                  <div className="driver-stop-info">
                    <div>
                      <strong>{stop.order_id}</strong>

                      {order?.priority && (
                        <span>{order.priority}</span>
                      )}

                      {delivered && (
                        <span>DELIVERED</span>
                      )}
                    </div>

                    <p>
                      {order?.address ||
                        `${stop.latitude}, ${stop.longitude}`}
                    </p>
                  </div>

                  <div className="driver-stop-metrics">
                    <span>
                      {Number(
                        stop.distance_from_previous_km || 0
                      ).toFixed(1)} km
                    </span>

                    <span>
                      {Math.round(stop.travel_time_min || 0)} min
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Complete route action */}
        {route.status === "IN_PROGRESS" &&
          route.stops.length > 0 &&
          completedStops === route.stops.length && (
            <section className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <span>ALL DELIVERIES COMPLETED</span>
                  <h2>Ready to complete this route?</h2>
                </div>

                <button
                  type="button"
                  className="dashboard-primary-button"
                  disabled={updating}
                  onClick={() => void handleCompleteRoute()}
                >
                  <CheckCircle2 size={16} />
                  {updating ? "Completing..." : "Complete Route"}
                </button>
              </div>
            </section>
          )}

      </div>
    </DashboardLayout>
  );
}

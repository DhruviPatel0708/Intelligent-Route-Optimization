
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowRight,
  Clock3,
  MapPinned,
  PackageCheck,
  Route as RouteIcon,
  Truck,
  RefreshCw,
  MapPin,
  User,
  AlertCircle,
} from "lucide-react";

import DashboardLayout from "../../components/DashboardLayout";
import LoadingState from "../../components/LoadingState";
import useAuth from "../../hooks/useAuth";

import { getOrders } from "../../services/orderService";
import { getMyRoutes } from "../../services/routeService";
import { getVehicles } from "../../services/vehicleService";

import type { Order } from "../../types/order";
import type { Route } from "../../types/route";
import type { Vehicle } from "../../types/vehicle";

import "../../styles/driver-dashboard.css";

export default function DriverDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const [ordersLoading, setOrdersLoading] = useState(true);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);

  const [ordersError, setOrdersError] = useState("");
  const [routesError, setRoutesError] = useState("");
  const [vehiclesError, setVehiclesError] = useState("");

  const [refreshing, setRefreshing] = useState(false);

  // Load assigned orders
  const loadOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const result = await getOrders();
      setOrders(result);
    } catch (error) {
      console.error("Driver orders loading error:", error);
      setOrdersError("Unable to load assigned orders.");
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  // Load driver's routes
  const loadRoutes = useCallback(async () => {
    setRoutesLoading(true);
    setRoutesError("");

    try {
      const result = await getMyRoutes();
      setRoutes(result);
    } catch (error) {
      console.error("Driver routes loading error:", error);
      setRoutesError("Unable to load your assigned routes.");
    } finally {
      setRoutesLoading(false);
    }
  }, []);

  // Load assigned vehicles
  const loadVehicles = useCallback(async () => {
    setVehiclesLoading(true);
    setVehiclesError("");

    try {
      const result = await getVehicles();
      setVehicles(result);
    } catch (error) {
      console.error("Driver vehicles loading error:", error);
      setVehiclesError("Unable to load your assigned vehicle.");
    } finally {
      setVehiclesLoading(false);
    }
  }, []);

  // Refresh all dashboard sections independently
  const loadDashboard = useCallback(async () => {
    setRefreshing(true);

    try {
      await Promise.allSettled([
        loadOrders(),
        loadRoutes(),
        loadVehicles(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [loadOrders, loadRoutes, loadVehicles]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  // Filter vehicles assigned to the logged-in driver
  const driverVehicles = useMemo(
    () =>
      vehicles.filter(
        (vehicle) => vehicle.driver_id === user?.user_id
      ),
    [vehicles, user?.user_id]
  );

  const driverRoutes = routes;

  // Active routes
  const activeRoutes = driverRoutes.filter(
    (route) =>
      route.status === "PLANNED" ||
      route.status === "ASSIGNED" ||
      route.status === "IN_PROGRESS"
  );

  const activeRoute =
    activeRoutes.find(
      (route) => route.status === "IN_PROGRESS"
    ) ?? activeRoutes[0];

  // Delivery statistics
  const deliveredOrders = orders.filter(
    (order) => order.status === "DELIVERED"
  );

  const activeOrders = orders.filter((order) =>
    [
      "ASSIGNED",
      "DISPATCHED",
      "IN_TRANSIT",
      "OUT_FOR_DELIVERY",
    ].includes(order.status)
  );

  const remainingOrders = orders.filter(
    (order) =>
      order.status !== "DELIVERED" &&
      order.status !== "CANCELLED" &&
      order.status !== "FAILED"
  );

  // Format status text
  const formatStatus = (status: string) =>
    status.replaceAll("_", " ");

  // Status badge styling
  const getStatusClass = (status: string) => {
    if (status === "DELIVERED" || status === "COMPLETED") {
      return "driver-status-success";
    }

    if (status === "CANCELLED" || status === "FAILED") {
      return "driver-status-danger";
    }

    return "driver-status-active";
  };

  const hasAnyError = Boolean(
    ordersError || routesError || vehiclesError
  );

  // Initial loading
  if (
    ordersLoading &&
    routesLoading &&
    vehiclesLoading &&
    orders.length === 0 &&
    routes.length === 0 &&
    vehicles.length === 0
  ) {
    return (
      <DashboardLayout>
        <LoadingState message="Loading your driver dashboard..." />
      </DashboardLayout>
    );
  }

  const completionPercentage =
    orders.length > 0
      ? Math.round((deliveredOrders.length / orders.length) * 100)
      : 0;

  return (
    <DashboardLayout>
      <div className="driver-dashboard-page">

        {/* HEADER */}
        <section className="driver-welcome-header">
          <div className="driver-welcome-content">
            <span className="driver-eyebrow">
              DRIVER WORKSPACE
            </span>

            <h1>
              Welcome, {user?.full_name?.split(" ")[0] || "Driver"}!
            </h1>

            <p>
              Manage your assigned vehicle, delivery orders and routes
              from one place.
            </p>
          </div>

          <div className="driver-header-actions">
            <button
              type="button"
              className="driver-refresh-button"
              onClick={() => void loadDashboard()}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "driver-refresh-icon" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </section>

        {/* ERROR NOTICES */}
        {hasAnyError && (
          <section className="driver-error-list">
            {ordersError && (
              <div className="driver-error-message">
                <AlertCircle size={17} />
                <span>{ordersError}</span>
                <button
                  type="button"
                  onClick={() => void loadOrders()}
                >
                  Retry
                </button>
              </div>
            )}

            {routesError && (
              <div className="driver-error-message">
                <AlertCircle size={17} />
                <span>{routesError}</span>
                <button
                  type="button"
                  onClick={() => void loadRoutes()}
                >
                  Retry
                </button>
              </div>
            )}

            {vehiclesError && (
              <div className="driver-error-message">
                <AlertCircle size={17} />
                <span>{vehiclesError}</span>
                <button
                  type="button"
                  onClick={() => void loadVehicles()}
                >
                  Retry
                </button>
              </div>
            )}
          </section>
        )}

        {/* STATISTICS */}
        <section className="driver-stat-grid">

          <div className="driver-stat-card">
            <div className="driver-stat-icon blue">
              <PackageCheck size={21} />
            </div>
            <div>
              <span>Assigned orders</span>
              <h2>{ordersLoading ? "—" : orders.length}</h2>
              <small>Your assigned deliveries</small>
            </div>
          </div>

          <div className="driver-stat-card">
            <div className="driver-stat-icon orange">
              <Truck size={21} />
            </div>
            <div>
              <span>Active deliveries</span>
              <h2>{ordersLoading ? "—" : activeOrders.length}</h2>
              <small>Currently being handled</small>
            </div>
          </div>

          <div className="driver-stat-card">
            <div className="driver-stat-icon purple">
              <RouteIcon size={21} />
            </div>
            <div>
              <span>Active routes</span>
              <h2>{routesLoading ? "—" : activeRoutes.length}</h2>
              <small>Planned or in progress</small>
            </div>
          </div>

          <div className="driver-stat-card">
            <div className="driver-stat-icon green">
              <PackageCheck size={21} />
            </div>
            <div>
              <span>Delivered orders</span>
              <h2>{ordersLoading ? "—" : deliveredOrders.length}</h2>
              <small>Successfully delivered</small>
            </div>
          </div>

        </section>

        {/* ROUTE AND VEHICLE */}
        <section className="driver-information-grid">

          {/* ROUTE INFORMATION */}
          <div className="driver-panel">
            <div className="driver-panel-heading">
              <div>
                <span>ROUTE MANAGEMENT</span>
                <h2>My assigned route</h2>
              </div>

              <RouteIcon size={22} />
            </div>

            {routesLoading ? (
              <p className="driver-muted">Loading routes...</p>
            ) : activeRoute ? (
              <>
                <div className="driver-route-id">
                  {activeRoute.route_id}
                </div>

                <span
                  className={`driver-status-badge ${getStatusClass(
                    activeRoute.status
                  )}`}
                >
                  {formatStatus(activeRoute.status)}
                </span>

                <div className="driver-detail-grid">
                  <div>
                    <span>Total stops</span>
                    <strong>
                      {activeRoute.total_stops ??
                        activeRoute.stops.length}
                    </strong>
                  </div>

                  <div>
                    <span>Distance</span>
                    <strong>
                      {activeRoute.total_distance_km.toFixed(1)} km
                    </strong>
                  </div>

                  <div>
                    <span>Duration</span>
                    <strong>
                      {Math.round(activeRoute.total_duration_min)} min
                    </strong>
                  </div>

                  <div>
                    <span>Load</span>
                    <strong>
                      {activeRoute.total_load_kg} kg
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="driver-primary-action"
                  onClick={() => navigate("/driver/route")}
                >
                  View my route <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <div className="driver-empty-message">
                No active route is currently assigned.
              </div>
            )}
          </div>

          {/* VEHICLE INFORMATION */}
          <div className="driver-panel">
            <div className="driver-panel-heading">
              <div>
                <span>VEHICLE INFORMATION</span>
                <h2>My assigned vehicle</h2>
              </div>

              <Truck size={22} />
            </div>

            {vehiclesLoading ? (
              <p className="driver-muted">Loading vehicle...</p>
            ) : driverVehicles.length > 0 ? (
              driverVehicles.map((vehicle) => (
                <div
                  className="driver-vehicle-details"
                  key={vehicle.vehicle_id}
                >
                  <div className="driver-vehicle-number">
                    {vehicle.vehicle_number}
                  </div>

                  <span
                    className={`driver-status-badge ${
                      vehicle.status === "AVAILABLE"
                        ? "driver-status-success"
                        : "driver-status-active"
                    }`}
                  >
                    {formatStatus(vehicle.status)}
                  </span>

                  <div className="driver-detail-grid">
                    <div>
                      <span>Vehicle type</span>
                      <strong>{vehicle.vehicle_type}</strong>
                    </div>

                    <div>
                      <span>Capacity</span>
                      <strong>{vehicle.capacity_kg} kg</strong>
                    </div>

                    <div>
                      <span>Max route hours</span>
                      <strong>{vehicle.max_route_hours} hrs</strong>
                    </div>

                    <div>
                      <span>Cost per km</span>
                      <strong>₹{vehicle.cost_per_km}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="driver-secondary-action"
                    onClick={() => navigate("/driver/vehicle")}
                  >
                    Vehicle details <ArrowRight size={16} />
                  </button>
                </div>
              ))
            ) : (
              <div className="driver-empty-message">
                No vehicle is currently assigned to your account.
              </div>
            )}
          </div>

        </section>

        {/* DELIVERY PROGRESS */}
        <section className="driver-panel driver-progress-panel">
          <div className="driver-panel-heading">
            <div>
              <span>DELIVERY PERFORMANCE</span>
              <h2>Delivery progress</h2>
            </div>

            <Clock3 size={22} />
          </div>

          <div className="driver-progress-track">
            <div className="driver-progress-item">
              <strong>{deliveredOrders.length}</strong>
              <span>Delivered</span>
            </div>

            <div className="driver-progress-item">
              <strong>{remainingOrders.length}</strong>
              <span>Remaining</span>
            </div>

            <div className="driver-progress-item">
              <strong>{orders.length}</strong>
              <span>Total assigned</span>
            </div>

            <div className="driver-progress-item">
              <strong>{completionPercentage}%</strong>
              <span>Completion</span>
            </div>
          </div>

          <div className="driver-progress-bar">
            <div
              style={{
                width: `${completionPercentage}%`,
              }}
            />
          </div>
        </section>

        {/* ASSIGNED ORDERS */}
        <section className="driver-panel driver-orders-panel">
          <div className="driver-panel-heading">
            <div>
              <span>DELIVERY MANAGEMENT</span>
              <h2>My assigned orders</h2>
            </div>

            <button
              type="button"
              className="driver-text-action"
              onClick={() => navigate("/driver/orders")}
            >
              View all <ArrowRight size={15} />
            </button>
          </div>

          {ordersLoading ? (
            <p className="driver-muted">
              Loading assigned orders...
            </p>
          ) : orders.length === 0 ? (
            <div className="driver-empty-message">
              No assigned orders are available right now.
            </div>
          ) : (
            <div className="driver-order-list">
              {orders.slice(0, 5).map((order) => (
                <div
                  className="driver-order-row"
                  key={order.order_id}
                >
                  <div className="driver-order-icon">
                    <PackageCheck size={20} />
                  </div>

                  <div className="driver-order-main">
                    <strong>{order.order_id}</strong>

                    <span>
                      <User size={14} />
                      {order.customer_name}
                    </span>

                    <span>
                      <MapPin size={14} />
                      {order.address}, {order.city_or_district}
                    </span>
                  </div>

                  <div className="driver-order-meta">
                    <strong>{order.weight_kg} kg</strong>

                    <span
                      className={`driver-status-badge ${getStatusClass(
                        order.status
                      )}`}
                    >
                      {formatStatus(order.status)}
                    </span>

                    <small>Priority: {order.priority}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* QUICK ACTIONS */}
        <section className="driver-quick-actions">
          <button
            type="button"
            onClick={() => navigate("/driver/route")}
          >
            <MapPinned size={19} />
            Open route
            <ArrowRight size={15} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/driver/orders")}
          >
            <PackageCheck size={19} />
            Manage orders
            <ArrowRight size={15} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/driver/vehicle")}
          >
            <Truck size={19} />
            Vehicle information
            <ArrowRight size={15} />
          </button>
        </section>

      </div>
    </DashboardLayout>
  );
}

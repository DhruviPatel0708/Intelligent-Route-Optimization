
import {
  Activity,
  ArrowLeft,
  Filter,
  MapPinned,
  PackageCheck,
  Truck,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useNavigate } from "react-router-dom";

import DashboardLayout from "../components/DashboardLayout";
import MapView from "../components/MapView";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";

import DriverMapPage from "./driver/DriverMapPage";

import useAuth from "../hooks/useAuth";

import { getOrders } from "../services/orderService";
import { getRoutes } from "../services/routeService";
import { getVehicles } from "../services/vehicleService";

import type { Order } from "../types/order";
import type { Route } from "../types/route";
import type { Vehicle } from "../types/vehicle";
import type { MapPoint } from "../types/map";

import "../styles/admin-map.css";

/* ==========================================
   MAIN MAP PAGE
========================================== */

export default function MapPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");

  /* ========================================
     LOAD MAP DATA
  ======================================== */

  const loadMapData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        ordersData,
        routesData,
        vehiclesData,
      ] = await Promise.all([
        getOrders(),
        getRoutes(),
        getVehicles(),
      ]);

      setOrders(ordersData);
      setRoutes(routesData);
      setVehicles(vehiclesData);
    } catch (err) {
      console.error("Map data error:", err);
      setError("Unable to load map data.");
    } finally {
      setLoading(false);
    }
  }, []);

  /* ========================================
     INITIAL DATA REQUEST
  ======================================== */

  useEffect(() => {
    if (user?.role === "DRIVER") {
      return;
    }

    void loadMapData();
  }, [loadMapData, user?.role]);

  /* ========================================
     DRIVER MAP
  ======================================== */

  if (user?.role === "DRIVER") {
    return <DriverMapPage />;
  }

  /* ========================================
     LOADING STATE
  ======================================== */

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingState message="Loading map..." />
      </DashboardLayout>
    );
  }

  /* ========================================
     ERROR STATE
  ======================================== */

  if (error) {
    return (
      <DashboardLayout>
        <ErrorState
          message={error}
          onRetry={() => void loadMapData()}
        />
      </DashboardLayout>
    );
  }

  /* ========================================
     CUSTOMER MAP
  ======================================== */

  if (user?.role === "CUSTOMER") {
    return (
      <CustomerMap
        orders={orders}
        navigate={navigate}
      />
    );
  }

  /* ========================================
     ADMIN MAP
  ======================================== */

  return (
    <AdminMap
      orders={orders}
      routes={routes}
      vehicles={vehicles}
      statusFilter={statusFilter}
      setStatusFilter={setStatusFilter}
      navigate={navigate}
    />
  );
}

/* ==========================================
   CUSTOMER MAP
========================================== */

function CustomerMap({
  orders,
  navigate,
}: {
  orders: Order[];
  navigate: ReturnType<typeof useNavigate>;
}) {
  /*
   * The backend should return only the
   * authenticated customer's orders.
   */

  const activeOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          order.status !== "DELIVERED" &&
          order.status !== "CANCELLED"
      ),
    [orders]
  );

  const points: MapPoint[] = activeOrders.map(
    (order) => ({
      id: order.order_id,
      latitude: order.latitude,
      longitude: order.longitude,
      title: order.order_id,
      label: order.city_or_district,
      type: "ORDER",
      status: order.status,
      priority: order.priority,
    })
  );

  return (
    <DashboardLayout>
      <button
        type="button"
        className="back-button"
        onClick={() => navigate("/customer/dashboard")}
      >
        <ArrowLeft size={16} />
        Customer dashboard
      </button>

      <section className="dashboard-page-header">
        <div>
          <span className="dashboard-eyebrow">
            DELIVERY MAP
          </span>

          <h1>Track your deliveries</h1>

          <p>
            View your active delivery destinations across Gujarat.
          </p>
        </div>
      </section>

      <section className="map-page-layout">
        <div className="map-main-panel">
          <MapView
            points={points}
            height="650px"
            fitPoints
          />
        </div>

        <div className="map-side-panel">
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <div>
                <span>MY DELIVERIES</span>
                <h2>Active orders</h2>
              </div>
            </div>

            {activeOrders.length === 0 ? (
              <EmptyState
                icon={<PackageCheck size={21} />}
                title="No active deliveries"
                message="There are no active deliveries to display."
              />
            ) : (
              <div className="map-order-list">
                {activeOrders.map((order) => (
                  <button
                    type="button"
                    key={order.order_id}
                    onClick={() =>
                      navigate(
                        `/customer/orders/${order.order_id}`
                      )
                    }
                  >
                    <div className="map-list-icon">
                      <PackageCheck size={16} />
                    </div>

                    <div>
                      <strong>{order.order_id}</strong>
                      <span>{order.city_or_district}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="map-information-card">
            <MapPinned size={18} />

            <div>
              <strong>Gujarat coverage</strong>

              <span>
                The map supports the Gujarat delivery region
                and uses actual order coordinates.
              </span>
            </div>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}

/* ==========================================
   ADMIN GUJARAT OPERATIONS MAP
========================================== */

function AdminMap({
  orders,
  routes,
  vehicles,
  statusFilter,
  setStatusFilter,
  navigate,
}: {
  orders: Order[];
  routes: Route[];
  vehicles: Vehicle[];
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  navigate: ReturnType<typeof useNavigate>;
}) {
  /* ========================================
     FILTER ORDERS
  ======================================== */

  const filteredOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          statusFilter === "ALL" ||
          order.status === statusFilter
      ),
    [orders, statusFilter]
  );

  /* ========================================
     ORDER MAP POINTS
  ======================================== */

  const orderPoints: MapPoint[] =
    filteredOrders.map((order) => ({
      id: order.order_id,
      latitude: order.latitude,
      longitude: order.longitude,
      title: order.order_id,
      label: order.city_or_district,
      type: "ORDER",
      status: order.status,
      priority: order.priority,
    }));

  /* ========================================
     VEHICLE MAP POINTS
  ======================================== */

  const vehiclePoints: MapPoint[] =
    vehicles.map((vehicle) => ({
      id: vehicle.vehicle_id,
      latitude: vehicle.current_latitude,
      longitude: vehicle.current_longitude,
      title: vehicle.vehicle_number,
      label: vehicle.vehicle_type,
      type: "VEHICLE",
      status: vehicle.status,
    }));

  /* ========================================
     COMBINE MAP POINTS
  ======================================== */

  const allPoints: MapPoint[] = [
    ...orderPoints,
    ...vehiclePoints,
  ];

  /* ========================================
     COUNT VALID COORDINATES
  ======================================== */

  const validOrderCount = orderPoints.filter(
    (point) =>
      Number.isFinite(point.latitude) &&
      Number.isFinite(point.longitude) &&
      point.latitude >= -90 &&
      point.latitude <= 90 &&
      point.longitude >= -180 &&
      point.longitude <= 180
  ).length;

  const validVehicleCount = vehiclePoints.filter(
    (point) =>
      Number.isFinite(point.latitude) &&
      Number.isFinite(point.longitude) &&
      point.latitude >= -90 &&
      point.latitude <= 90 &&
      point.longitude >= -180 &&
      point.longitude <= 180
  ).length;

  return (
    <DashboardLayout>
      <div className="admin-gujarat-map-page">

        {/* =================================
            PREMIUM ADMIN PAGE HEADER
        ================================= */}

        <section className="admin-map-hero">

          <div className="admin-map-hero-top">

            <button
              type="button"
              className="admin-map-back-button"
              onClick={() => navigate("/admin/dashboard")}
            >
              <ArrowLeft size={17} />

              <span>Back to Dashboard</span>
            </button>

            <div className="admin-map-live-status">
              <span className="admin-map-live-dot" />
              LIVE MONITORING
            </div>

          </div>

          <div className="admin-map-hero-content">

            <div className="admin-map-hero-main">

              <div className="admin-map-title-icon">
                <MapPinned size={27} />
              </div>

              <div>
                <span className="admin-map-eyebrow">
                  LIVE OPERATIONS MAP
                </span>

                <h1>Gujarat Operations</h1>

                <p>
                  Monitor delivery locations, fleet positions
                  and operational activity across Gujarat.
                </p>
              </div>

            </div>

            <div className="admin-map-location-card">

              <div className="admin-map-location-icon">
                <MapPinned size={22} />
              </div>

              <div>
                <span>OPERATIONAL REGION</span>

                <strong>Gujarat, India</strong>

                <small>Statewide delivery coverage</small>
              </div>

            </div>

          </div>
        </section>

        {/* =================================
            ORDER FILTER
        ================================= */}

        <section className="map-toolbar">

          <div className="map-toolbar-title">
            <Filter size={17} />

            <span>Filter orders by status</span>
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className="orders-filter"
          >
            <option value="ALL">All orders</option>
            <option value="PENDING">Pending</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_TRANSIT">In transit</option>
            <option value="DELIVERED">Delivered</option>
            <option value="FAILED">Failed</option>
          </select>

        </section>

        {/* =================================
            MAP AND SIDE PANELS
        ================================= */}

        <section className="map-page-layout">

          {/* MAIN MAP */}

          <div className="map-main-panel">

            <div className="admin-map-legend">
              <span>
                <i className="legend-order" />
                Orders ({validOrderCount})
              </span>

              <span>
                <i className="legend-vehicle" />
                Vehicles ({validVehicleCount})
              </span>
            </div>

            <MapView
              points={allPoints}
              height="650px"
              fitPoints
            />

          </div>

          {/* RIGHT SIDE PANELS */}

          <div className="map-side-panel">

            {/* MAP SUMMARY */}

            <div className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <span>OPERATIONS OVERVIEW</span>
                  <h2>Map summary</h2>
                </div>
              </div>

              <div className="admin-map-summary">

                <MapSummary
                  icon={<PackageCheck size={18} />}
                  label="Orders"
                  value={filteredOrders.length}
                />

                <MapSummary
                  icon={<Truck size={18} />}
                  label="Vehicles"
                  value={vehicles.length}
                />

                <MapSummary
                  icon={<Activity size={18} />}
                  label="Routes"
                  value={routes.length}
                />

              </div>
            </div>

            {/* VEHICLE POSITIONS */}

            <div className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <span>FLEET OVERVIEW</span>
                  <h2>Vehicle positions</h2>
                </div>
              </div>

              <div className="map-order-list">
                {vehicles.length === 0 ? (
                  <EmptyState
                    icon={<Truck size={21} />}
                    title="No vehicles found"
                    message="Vehicle information will appear here."
                  />
                ) : (
                  vehicles.slice(0, 6).map((vehicle) => (
                    <div
                      className="map-vehicle-card"
                      key={vehicle.vehicle_id}
                    >
                      <div className="map-list-icon vehicle">
                        <Truck size={17} />
                      </div>

                      <div>
                        <strong>{vehicle.vehicle_number}</strong>
                        <span>{vehicle.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

/* ==========================================
   MAP SUMMARY COMPONENT
========================================== */

function MapSummary({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="admin-map-summary-item">
      <div>{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}


import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  MapPinned,
  Package,
  RefreshCw,
  Truck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../../components/DashboardLayout";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";

import { getOrders } from "../../services/orderService";
import { getVehicles } from "../../services/vehicleService";
import {
  getDashboardSummary,
  getRoutes,
} from "../../services/routeService";

import type { Order } from "../../types/order";
import type { Vehicle } from "../../types/vehicle";
import type {
  DashboardSummary,
  Route,
} from "../../types/route";

// Admin-only stylesheet.
// Does not modify Customer or Driver Dashboard styles.
import "../../styles/admin-dashboard.css";

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  // Dashboard data
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // =========================================
  // LOAD DASHBOARD DATA
  // =========================================

  const loadDashboard = async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [
        summaryData,
        ordersData,
        vehiclesData,
        routesData,
      ] = await Promise.all([
        getDashboardSummary(),
        getOrders(),
        getVehicles(),
        getRoutes(),
      ]);

      setSummary(summaryData);
      setOrders(ordersData);
      setVehicles(vehiclesData);
      setRoutes(routesData);
    } catch (err) {
      console.error("Failed to load admin dashboard:", err);

      setError(
        "Unable to load dashboard data. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load dashboard when the page opens
  useEffect(() => {
    void loadDashboard();
  }, []);

  // =========================================
  // RECENT ORDERS
  // =========================================

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => {
        const dateA = new Date(a.order_date).getTime();
        const dateB = new Date(b.order_date).getTime();

        return (
          (Number.isNaN(dateB) ? 0 : dateB) -
          (Number.isNaN(dateA) ? 0 : dateA)
        );
      })
      .slice(0, 6);
  }, [orders]);

  // =========================================
  // ACTIVE ROUTES
  // =========================================

  const activeRoutes = useMemo(() => {
    return routes
      .filter(
        (route) =>
          route.status === "PLANNED" ||
          route.status === "IN_PROGRESS"
      )
      .slice(0, 5);
  }, [routes]);

  // =========================================
  // DELIVERY COMPLETION RATE
  // =========================================

  const deliveryRate = useMemo(() => {
    if (!summary || summary.orders.total === 0) {
      return 0;
    }

    return Math.round(
      (summary.orders.delivered / summary.orders.total) * 100
    );
  }, [summary]);

  // =========================================
  // LOADING STATE
  // =========================================

  if (loading) {
    return (
      <DashboardLayout>
        <div className="admin-dashboard-page">
          <LoadingState message="Loading admin dashboard..." />
        </div>
      </DashboardLayout>
    );
  }

  // =========================================
  // ERROR STATE
  // =========================================

  if (error && !summary) {
    return (
      <DashboardLayout>
        <div className="admin-dashboard-page">
          <ErrorState
            title="Dashboard unavailable"
            message={error}
            onRetry={() => void loadDashboard()}
          />
        </div>
      </DashboardLayout>
    );
  }

  // =========================================
  // MAIN ADMIN DASHBOARD
  // =========================================

  return (
    <DashboardLayout>
      <div className="admin-dashboard-page">

        {/* =====================================
            PAGE HEADER
        ===================================== */}

        <div className="page-header">
          <div>
            <p className="page-eyebrow">
              ADMIN CONTROL CENTER
            </p>

            <h1 className="page-title">
              Operations Dashboard
            </h1>

            <p className="page-description">
              Monitor orders, vehicles and delivery routes from one place.
            </p>
          </div>

          <div className="page-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void loadDashboard(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "spin" : ""}
              />

              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* =====================================
            REFRESH ERROR MESSAGE
        ===================================== */}

        {error && (
          <div className="inline-alert warning">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* =====================================
            1. KEY STATISTICS
        ===================================== */}

        <section className="stats-grid">

          <StatCard
            title="Total Orders"
            value={summary?.orders.total ?? orders.length}
            subtitle={`${summary?.orders.pending ?? 0} pending`}
            icon={<Package size={21} />}
          />

          <StatCard
            title="Delivered Orders"
            value={summary?.orders.delivered ?? 0}
            subtitle={`${deliveryRate}% delivery completion`}
            icon={<CheckCircle2 size={21} />}
          />

          <StatCard
            title="Total Vehicles"
            value={summary?.vehicles.total ?? vehicles.length}
            subtitle={`${summary?.vehicles.available ?? 0} available`}
            icon={<Truck size={21} />}
          />

          <StatCard
            title="Active Routes"
            value={summary?.routes.in_progress ?? 0}
            subtitle={`${summary?.routes.planned ?? 0} planned`}
            icon={<MapPinned size={21} />}
          />

        </section>

        {/* =====================================
            2. ORDER STATUS
        ===================================== */}

        <section className="dashboard-panel">

          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">
                ORDER MANAGEMENT
              </p>

              <h2 className="panel-title">
                Order Status
              </h2>
            </div>

            <button
              type="button"
              className="text-button"
              onClick={() => navigate("/admin/orders")}
            >
              Manage orders
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="status-overview-grid">

            <div className="status-overview-card">
              <span>Pending</span>
              <strong>{summary?.orders.pending ?? 0}</strong>
            </div>

            <div className="status-overview-card">
              <span>Assigned</span>
              <strong>{summary?.orders.assigned ?? 0}</strong>
            </div>

            <div className="status-overview-card">
              <span>In Transit</span>
              <strong>{summary?.orders.in_transit ?? 0}</strong>
            </div>

            <div className="status-overview-card success">
              <span>Delivered</span>
              <strong>{summary?.orders.delivered ?? 0}</strong>
            </div>

            <div className="status-overview-card warning">
              <span>Failed</span>
              <strong>{summary?.orders.failed ?? 0}</strong>
            </div>

            <div className="status-overview-card">
              <span>Cancelled</span>
              <strong>{summary?.orders.cancelled ?? 0}</strong>
            </div>

          </div>

          {/* Delivery completion progress */}

          <div className="progress-section">

            <div className="progress-label">
              <span>Delivery completion</span>
              <strong>{deliveryRate}%</strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${deliveryRate}%` }}
              />
            </div>

          </div>

        </section>

        {/* =====================================
            3. VEHICLE STATUS
        ===================================== */}

        <section className="dashboard-panel">

          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">
                FLEET MANAGEMENT
              </p>

              <h2 className="panel-title">
                Vehicle Status
              </h2>
            </div>

            <button
              type="button"
              className="text-button"
              onClick={() => navigate("/admin/vehicles")}
            >
              Manage vehicles
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="status-overview-grid">

            <div className="status-overview-card success">
              <span>Available</span>
              <strong>{summary?.vehicles.available ?? 0}</strong>
            </div>

            <div className="status-overview-card">
              <span>In Use</span>
              <strong>{summary?.vehicles.in_use ?? 0}</strong>
            </div>

            <div className="status-overview-card warning">
              <span>Maintenance</span>
              <strong>{summary?.vehicles.maintenance ?? 0}</strong>
            </div>

            <div className="status-overview-card">
              <span>Inactive</span>
              <strong>{summary?.vehicles.inactive ?? 0}</strong>
            </div>

          </div>

        </section>

        {/* =====================================
            4. RECENT ORDERS
        ===================================== */}

        <section className="dashboard-panel">

          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">
                LATEST ACTIVITY
              </p>

              <h2 className="panel-title">
                Recent Orders
              </h2>
            </div>

            <button
              type="button"
              className="text-button"
              onClick={() => navigate("/admin/orders")}
            >
              View all orders
              <ArrowRight size={15} />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <EmptyState
              title="No orders found"
              message="There are currently no orders to display."
            />
          ) : (
            <div className="table-wrapper">

              <table className="data-table">

                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Location</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Weight</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.order_id}>

                      <td>
                        <strong>{order.order_id}</strong>
                      </td>

                      <td>
                        {order.customer_name}
                      </td>

                      <td>
                        <span className="table-location">
                          {order.city_or_district}
                        </span>
                      </td>

                      <td>
                        <StatusBadge status={order.priority} />
                      </td>

                      <td>
                        <StatusBadge status={order.status} />
                      </td>

                      <td>
                        {Number(order.weight_kg ?? 0).toFixed(1)} kg
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </section>

        {/* =====================================
            5. ACTIVE ROUTES
        ===================================== */}

        <section className="dashboard-panel">

          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">
                DELIVERY OPERATIONS
              </p>

              <h2 className="panel-title">
                Active Routes
              </h2>
            </div>

            <button
              type="button"
              className="text-button"
              onClick={() => navigate("/admin/routes")}
            >
              Manage routes
              <ArrowRight size={15} />
            </button>
          </div>

          {activeRoutes.length === 0 ? (
            <EmptyState
              title="No active routes"
              message="There are no planned or in-progress routes right now."
            />
          ) : (
            <div className="route-summary-list">

              {activeRoutes.map((route) => (
                <div
                  key={route.route_id}
                  className="route-summary-row"
                >

                  <div className="route-summary-main">

                    <div className="route-summary-icon">
                      <MapPinned size={19} />
                    </div>

                    <div>
                      <strong>{route.route_id}</strong>

                      <span>
                        Vehicle:{" "}
                        {route.vehicle_number || route.vehicle_id}
                      </span>
                    </div>

                  </div>

                  <div className="route-summary-metrics">

                    <div>
                      <span>Stops</span>

                      <strong>
                        {route.total_stops ?? route.stops.length}
                      </strong>
                    </div>

                    <div>
                      <span>Distance</span>

                      <strong>
                        {Number(route.total_distance_km ?? 0).toFixed(1)} km
                      </strong>
                    </div>

                    <div>
                      <span>Load</span>

                      <strong>
                        {Number(route.total_load_kg ?? 0).toFixed(1)} kg
                      </strong>
                    </div>

                    <StatusBadge status={route.status} />

                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </div>
    </DashboardLayout>
  );
}

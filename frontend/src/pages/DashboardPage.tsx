import {
  AlertTriangle,
  ArrowRight,
  Clock3,
  MapPin,
  Package,
  RefreshCw,
  Route as RouteIcon,
  Truck,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import StatCard from "../components/StatCard";
import MapView from "../components/MapView";

import { getDashboardSummary } from "../services/routeService";
import type { DashboardSummary } from "../types/route";

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardSummary();

      setSummary(data);
    } catch (err) {
      console.error("Failed to load dashboard:", err);

      setError(
        "Unable to load dashboard data. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <section className="page-section">
        <div className="page-loading">
          <div className="loading-spinner" />
          <span>Loading operations dashboard...</span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page-section">
        <div className="page-error">
          <AlertTriangle size={22} />

          <div>
            <h3>Dashboard unavailable</h3>
            <p>{error}</p>
          </div>

          <button
            type="button"
            className="secondary-button"
            onClick={() => void loadDashboard()}
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </section>
    );
  }

  if (!summary) {
    return (
      <section className="page-section">
        <div className="page-error">
          <AlertTriangle size={22} />

          <div>
            <h3>No dashboard data</h3>
            <p>
              The dashboard did not receive any operational summary data.
            </p>
          </div>

          <button
            type="button"
            className="secondary-button"
            onClick={() => void loadDashboard()}
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </section>
    );
  }

  const distance = summary.route_statistics.total_distance_km;
  const duration = summary.route_statistics.total_duration_min;
  const load = summary.route_statistics.total_load_kg;
  const cost = summary.route_statistics.total_estimated_cost;

  return (
    <section className="page-section">
      {/* HEADER */}

      <div className="page-header">
        <div>
          <span className="section-eyebrow">OPERATIONS OVERVIEW</span>

          <h2>Good to see you back.</h2>

          <p>
            Monitor today's delivery operations and route performance.
          </p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={() => void loadDashboard()}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* STAT CARDS */}

      <div className="stats-grid">
        <StatCard
          title="Total Orders"
          value={summary.orders.total}
          subtitle={`${summary.orders.pending} pending`}
          icon={<Package size={21} />}
        />

        <StatCard
          title="Fleet Vehicles"
          value={summary.vehicles.total}
          subtitle={`${summary.vehicles.available} available`}
          icon={<Truck size={21} />}
        />

        <StatCard
          title="Planned Routes"
          value={summary.routes.total}
          subtitle={`${summary.routes.planned} planned`}
          icon={<RouteIcon size={21} />}
        />

        <StatCard
          title="Unassigned Orders"
          value={summary.unassigned_orders.count}
          subtitle={
            summary.unassigned_orders.count > 0
              ? "Requires attention"
              : "All orders assigned"
          }
          icon={<AlertTriangle size={21} />}
          danger={summary.unassigned_orders.count > 0}
        />
      </div>

      {/* MAIN GRID */}

      <div className="dashboard-main-grid">
        {/* MAP */}

        <div className="dashboard-map-panel">
          <MapView height="520px" />
        </div>

        {/* ROUTE SUMMARY */}

        <div className="dashboard-side-panel glass-panel">
          <div className="panel-heading">
            <div>
              <span className="section-eyebrow">ROUTE PERFORMANCE</span>

              <h3>Current Fleet Plan</h3>
            </div>

            <RouteIcon size={20} />
          </div>

          <div className="route-metric-list">
            <div className="route-metric">
              <div>
                <MapPin size={17} />
                <span>Total distance</span>
              </div>

              <strong>{distance.toFixed(1)} km</strong>
            </div>

            <div className="route-metric">
              <div>
                <Clock3 size={17} />
                <span>Route duration</span>
              </div>

              <strong>{(duration / 60).toFixed(1)} hrs</strong>
            </div>

            <div className="route-metric">
              <div>
                <Package size={17} />
                <span>Delivery load</span>
              </div>

              <strong>{load.toFixed(1)} kg</strong>
            </div>

            <div className="route-metric">
              <div>
                <Truck size={17} />
                <span>Estimated cost</span>
              </div>

              <strong>₹{cost.toFixed(2)}</strong>
            </div>
          </div>

          <Link to="/routes" className="panel-action-link">
            View all routes
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* UNASSIGNED ORDERS */}

      {summary.unassigned_orders.count > 0 && (
        <div className="dashboard-alert glass-panel">
          <div className="dashboard-alert-icon">
            <AlertTriangle size={19} />
          </div>

          <div className="dashboard-alert-content">
            <strong>
              {summary.unassigned_orders.count} order
              {summary.unassigned_orders.count !== 1 ? "s" : ""} need route
              assignment
            </strong>

            <span>
              The greedy route optimizer could not currently assign these
              orders within the available constraints.
            </span>
          </div>

          <Link to="/routes" className="primary-button">
            Review Routes
            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* QUICK OPERATIONS */}

      <div className="dashboard-section">
        <div className="section-heading-row">
          <div>
            <span className="section-eyebrow">QUICK ACCESS</span>

            <h3>Operations</h3>
          </div>
        </div>

        <div className="quick-actions-grid">
          <Link
            to="/orders"
            className="quick-action-card glass-panel"
          >
            <div className="quick-action-icon">
              <Package size={20} />
            </div>

            <div>
              <strong>Manage Orders</strong>
              <span>View and filter delivery orders</span>
            </div>

            <ArrowRight size={17} />
          </Link>

          <Link
            to="/vehicles"
            className="quick-action-card glass-panel"
          >
            <div className="quick-action-icon">
              <Truck size={20} />
            </div>

            <div>
              <strong>Fleet Management</strong>
              <span>Monitor vehicles and capacity</span>
            </div>

            <ArrowRight size={17} />
          </Link>

          <Link
            to="/routes"
            className="quick-action-card glass-panel"
          >
            <div className="quick-action-icon">
              <RouteIcon size={20} />
            </div>

            <div>
              <strong>Route Planning</strong>
              <span>Run and review route optimization</span>
            </div>

            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
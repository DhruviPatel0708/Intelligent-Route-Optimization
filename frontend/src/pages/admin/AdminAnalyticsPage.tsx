
import {
  IndianRupee,
  Package,
  Route as RouteIcon,
  Truck,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import DashboardLayout from "../../components/DashboardLayout";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";

import { getOrders } from "../../services/orderService";
import { getDashboardSummary } from "../../services/routeService";
import { getVehicles } from "../../services/vehicleService";

import type { Order } from "../../types/order";
import type { DashboardSummary } from "../../types/route";
import type { Vehicle } from "../../types/vehicle";

import "../../styles/admin-analytics.css";

export default function AdminAnalyticsPage() {
  const [summary, setSummary] =
    useState<DashboardSummary | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        summaryData,
        ordersData,
        vehiclesData,
      ] = await Promise.all([
        getDashboardSummary(),
        getOrders(),
        getVehicles(),
      ]);

      setSummary(summaryData);
      setOrders(ordersData);
      setVehicles(vehiclesData);
    } catch (err) {
      console.error("Analytics loading error:", err);
      setError("Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  // Order priority statistics
  const priorityCounts = useMemo(() => {
    return {
      low: orders.filter(
        (order) => order.priority === "LOW"
      ).length,

      normal: orders.filter(
        (order) => order.priority === "NORMAL"
      ).length,

      high: orders.filter(
        (order) => order.priority === "HIGH"
      ).length,

      critical: orders.filter(
        (order) => order.priority === "CRITICAL"
      ).length,
    };
  }, [orders]);

  // Total fleet capacity
  const fleetCapacity = useMemo(() => {
    return vehicles.reduce(
      (sum, vehicle) =>
        sum + vehicle.capacity_kg,
      0
    );
  }, [vehicles]);

  // Average order weight
  const averageOrderWeight = useMemo(() => {
    if (orders.length === 0) {
      return 0;
    }

    const totalWeight = orders.reduce(
      (sum, order) =>
        sum + order.weight_kg,
      0
    );

    return totalWeight / orders.length;
  }, [orders]);

  // Delivery completion rate
  const deliveryRate = useMemo(() => {
    if (!summary || summary.orders.total <= 0) {
      return 0;
    }

    return (
      (summary.orders.delivered /
        summary.orders.total) *
      100
    );
  }, [summary]);

  // Loading state
  if (loading) {
    return (
      <DashboardLayout>
        <LoadingState message="Loading analytics..." />
      </DashboardLayout>
    );
  }

  // Error state
  if (error || !summary) {
    return (
      <DashboardLayout>
        <ErrorState
          message={
            error ||
            "Analytics unavailable."
          }
        />

        <div className="page-actions">
          <button
            type="button"
            className="primary-button"
            onClick={() => void loadAnalytics()}
          >
            Retry
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="admin-analytics-page">

        {/* PAGE HEADER */}

        <div className="page-header">
          <div>
            <span className="eyebrow">
              ADMINISTRATION
            </span>

            <h1>Analytics</h1>

            <p>
              Operational overview of orders,
              fleet and route performance.
            </p>
          </div>
        </div>

        {/* KPI CARDS */}

        <div className="analytics-kpi-grid">
          <AnalyticsKpi
            icon={<Package size={20} />}
            label="Total Orders"
            value={summary.orders.total}
          />

          <AnalyticsKpi
            icon={<Truck size={20} />}
            label="Fleet Capacity"
            value={`${fleetCapacity.toFixed(0)} kg`}
          />

          <AnalyticsKpi
            icon={<RouteIcon size={20} />}
            label="Route Distance"
            value={`${summary.route_statistics.total_distance_km.toFixed(
              1
            )} km`}
          />

          <AnalyticsKpi
            icon={<IndianRupee size={20} />}
            label="Estimated Cost"
            value={`₹${summary.route_statistics.total_estimated_cost.toFixed(
              0
            )}`}
          />
        </div>

        {/* MAIN ANALYTICS */}

        <div className="analytics-main-grid">

          {/* DELIVERY PERFORMANCE */}

          <section className="analytics-card">
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  DELIVERY PERFORMANCE
                </span>

                <h2>Delivery Rate</h2>
              </div>
            </div>

            <div className="analytics-progress">
              <div
                className="analytics-progress-fill"
                style={{
                  width: `${Math.min(
                    Math.max(deliveryRate, 0),
                    100
                  )}%`,
                }}
              />
            </div>

            <div className="analytics-progress-value">
              <strong>
                {deliveryRate.toFixed(1)}%
              </strong>

              <span>
                {summary.orders.delivered} of{" "}
                {summary.orders.total} orders delivered
              </span>
            </div>
          </section>

          {/* PRIORITY DISTRIBUTION */}

          <section className="analytics-card">
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  ORDER PRIORITY
                </span>

                <h2>Priority Distribution</h2>
              </div>
            </div>

            <PriorityBar
              label="Critical"
              value={priorityCounts.critical}
              total={orders.length}
            />

            <PriorityBar
              label="High"
              value={priorityCounts.high}
              total={orders.length}
            />

            <PriorityBar
              label="Normal"
              value={priorityCounts.normal}
              total={orders.length}
            />

            <PriorityBar
              label="Low"
              value={priorityCounts.low}
              total={orders.length}
            />
          </section>
        </div>

        {/* SECONDARY STATISTICS */}

        <div className="analytics-bottom-grid">
          <div className="analytics-stat-box">
            <span>Average Order Weight</span>

            <strong>
              {averageOrderWeight.toFixed(1)} kg
            </strong>
          </div>

          <div className="analytics-stat-box">
            <span>Orders In Transit</span>

            <strong>
              {summary.orders.in_transit}
            </strong>
          </div>

          <div className="analytics-stat-box">
            <span>Available Vehicles</span>

            <strong>
              {summary.vehicles.available}
            </strong>
          </div>

          <div className="analytics-stat-box">
            <span>Unassigned Orders</span>

            <strong>
              {summary.unassigned_orders.count}
            </strong>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

// KPI CARD COMPONENT

interface AnalyticsKpiProps {
  icon: ReactNode;
  label: string;
  value: string | number;
}

function AnalyticsKpi({
  icon,
  label,
  value,
}: AnalyticsKpiProps) {
  return (
    <div className="analytics-kpi">
      <div className="analytics-kpi-icon">
        {icon}
      </div>

      <div>
        <span>{label}</span>

        <strong>{value}</strong>
      </div>
    </div>
  );
}

// PRIORITY BAR COMPONENT

interface PriorityBarProps {
  label: string;
  value: number;
  total: number;
}

function PriorityBar({
  label,
  value,
  total,
}: PriorityBarProps) {
  const percentage =
    total > 0
      ? (value / total) * 100
      : 0;

  return (
    <div className="priority-bar-row">
      <div className="priority-bar-label">
        <span>{label}</span>

        <strong>{value}</strong>
      </div>

      <div className="priority-bar">
        <div
          className="priority-bar-fill"
          style={{
            width: `${Math.min(
              Math.max(percentage, 0),
              100
            )}%`,
          }}
        />
      </div>
    </div>
  );
}

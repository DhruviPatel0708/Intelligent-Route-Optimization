
import {
  ClipboardList,
  Search,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Play,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import DashboardLayout from "../../components/DashboardLayout";
import OrderCard from "../../components/OrderCard";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";

import useAuth from "../../hooks/useAuth";

import {
  getOrders,
  updateOrderStatus,
} from "../../services/orderService";

import { getMyRoutes } from "../../services/routeService";
import { getVehicles } from "../../services/vehicleService";

import type { Order } from "../../types/order";

// Driver page styles
import "../../styles/driver-dashboard.css";
import "../../styles/driver-orders.css";

type StatusFilter =
  | "ALL"
  | "PENDING"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "FAILED";

export default function DriverOrdersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");

  const [updatingOrderId, setUpdatingOrderId] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  // Load orders assigned to the logged-in driver
  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        ordersData,
        routesData,
        vehiclesData,
      ] = await Promise.all([
        getOrders(),
        getMyRoutes(),
        getVehicles(),
      ]);

      const driverVehicleIds = new Set(
        vehiclesData
          .filter(
            (vehicle) => vehicle.driver_id === user?.user_id
          )
          .map((vehicle) => vehicle.vehicle_id)
      );

      const driverRoutes = routesData.filter(
        (route) => driverVehicleIds.has(route.vehicle_id)
      );

      const driverOrderIds = new Set<string>();

      driverRoutes.forEach((route) => {
        route.stops.forEach((stop) => {
          driverOrderIds.add(stop.order_id);
        });
      });

      const assignedOrders = ordersData.filter(
        (order) => driverOrderIds.has(order.order_id)
      );

      setOrders(assignedOrders);
    } catch (err) {
      console.error("Driver orders error:", err);
      setError("Unable to load assigned orders.");
    } finally {
      setLoading(false);
    }
  }, [user?.user_id]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  // Calculate order counts
  const counts = useMemo(() => {
    return {
      all: orders.length,

      pending: orders.filter((order) =>
        ["PENDING", "ASSIGNED", "DISPATCHED"].includes(order.status)
      ).length,

      inTransit: orders.filter((order) =>
        ["IN_TRANSIT", "OUT_FOR_DELIVERY"].includes(order.status)
      ).length,

      delivered: orders.filter(
        (order) => order.status === "DELIVERED"
      ).length,

      failed: orders.filter(
        (order) => order.status === "FAILED"
      ).length,
    };
  }, [orders]);

  // Search and filter orders
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        order.order_id.toLowerCase().includes(query) ||
        order.address.toLowerCase().includes(query) ||
        order.city_or_district.toLowerCase().includes(query);

      let matchesStatus = true;

      if (status === "PENDING") {
        matchesStatus = [
          "PENDING",
          "ASSIGNED",
          "DISPATCHED",
        ].includes(order.status);
      } else if (status === "IN_TRANSIT") {
        matchesStatus = [
          "IN_TRANSIT",
          "OUT_FOR_DELIVERY",
        ].includes(order.status);
      } else if (status === "DELIVERED") {
        matchesStatus = order.status === "DELIVERED";
      } else if (status === "FAILED") {
        matchesStatus = order.status === "FAILED";
      }

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, status]);

  // Update delivery status
  const handleStatusUpdate = async (
    orderId: string,
    newStatus: "IN_TRANSIT" | "DELIVERED" | "FAILED"
  ) => {
    try {
      setUpdatingOrderId(orderId);
      setActionError("");
      setActionSuccess("");

      const updatedOrder = await updateOrderStatus(
        orderId,
        newStatus
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.order_id === orderId
            ? updatedOrder
            : order
        )
      );

      const message =
        newStatus === "IN_TRANSIT"
          ? "Delivery started successfully."
          : newStatus === "DELIVERED"
            ? "Order marked as delivered."
            : "Order marked as failed.";

      setActionSuccess(`${orderId}: ${message}`);
    } catch (err) {
      console.error("Order status update error:", err);

      setActionError(
        `Unable to update ${orderId}. Please try again.`
      );
    } finally {
      setUpdatingOrderId("");
    }
  };

  // Show buttons according to current order status
  const getActionButtons = (order: Order) => {
    const isUpdating = updatingOrderId === order.order_id;

    if (
      ["PENDING", "ASSIGNED"].includes(order.status)
    ) {
      return (
        <button
          type="button"
          disabled={isUpdating}
          onClick={() =>
            void handleStatusUpdate(
              order.order_id,
              "IN_TRANSIT"
            )
          }
          style={buttonStyle("#2563eb")}
        >
          <Play size={15} />
          {isUpdating ? "Updating..." : "Start Delivery"}
        </button>
      );
    }

    if (
      ["IN_TRANSIT", "OUT_FOR_DELIVERY"].includes(
        order.status
      )
    ) {
      return (
        <div style={actionGroupStyle}>
          <button
            type="button"
            disabled={isUpdating}
            onClick={() =>
              void handleStatusUpdate(
                order.order_id,
                "DELIVERED"
              )
            }
            style={buttonStyle("#15803d")}
          >
            <CheckCircle size={15} />
            {isUpdating ? "Updating..." : "Delivered"}
          </button>

          <button
            type="button"
            disabled={isUpdating}
            onClick={() =>
              void handleStatusUpdate(
                order.order_id,
                "FAILED"
              )
            }
            style={buttonStyle("#dc2626")}
          >
            <XCircle size={15} />
            Mark Failed
          </button>
        </div>
      );
    }

    if (order.status === "DELIVERED") {
      return (
        <span style={completedStyle}>
          <CheckCircle size={16} />
          Delivery Completed
        </span>
      );
    }

    if (order.status === "FAILED") {
      return (
        <span style={failedStyle}>
          <XCircle size={16} />
          Delivery Failed
        </span>
      );
    }

    return null;
  };

  // Filter options
  const filters: {
    label: string;
    value: StatusFilter;
    count: number;
  }[] = [
    { label: "All Orders", value: "ALL", count: counts.all },
    {
      label: "Pending / Assigned",
      value: "PENDING",
      count: counts.pending,
    },
    {
      label: "In Transit",
      value: "IN_TRANSIT",
      count: counts.inTransit,
    },
    {
      label: "Delivered",
      value: "DELIVERED",
      count: counts.delivered,
    },
    { label: "Failed", value: "FAILED", count: counts.failed },
  ];

  return (
    <DashboardLayout>
      <div className="driver-dashboard-page driver-orders-page">

        {/* PAGE HEADER */}
        <section className="dashboard-page-header">
          <div>
            <span className="dashboard-eyebrow">
              DRIVER
            </span>

            <h1>Assigned Orders</h1>

            <p>
              Manage your assigned deliveries and update their status.
            </p>
          </div>
        </section>

        {loading ? (
          <LoadingState message="Loading assigned orders..." />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => void loadOrders()}
          />
        ) : (
          <>
            {/* ORDER SUMMARY */}
            <section
              className="driver-order-summary"
              aria-label="Order status summary"
            >
              <SummaryCard
                title="All Orders"
                count={counts.all}
                icon={<ClipboardList size={21} />}
                active={status === "ALL"}
                onClick={() => setStatus("ALL")}
              />

              <SummaryCard
                title="Pending / Assigned"
                count={counts.pending}
                icon={<Package size={21} />}
                active={status === "PENDING"}
                onClick={() => setStatus("PENDING")}
              />

              <SummaryCard
                title="In Transit"
                count={counts.inTransit}
                icon={<Truck size={21} />}
                active={status === "IN_TRANSIT"}
                onClick={() => setStatus("IN_TRANSIT")}
              />

              <SummaryCard
                title="Delivered"
                count={counts.delivered}
                icon={<CheckCircle size={21} />}
                active={status === "DELIVERED"}
                onClick={() => setStatus("DELIVERED")}
              />

              <SummaryCard
                title="Failed"
                count={counts.failed}
                icon={<XCircle size={21} />}
                active={status === "FAILED"}
                onClick={() => setStatus("FAILED")}
              />
            </section>

            {/* SUCCESS MESSAGE */}
            {actionSuccess && (
              <div style={successMessageStyle}>
                <CheckCircle size={17} />
                {actionSuccess}
              </div>
            )}

            {/* ERROR MESSAGE */}
            {actionError && (
              <div style={errorMessageStyle}>
                <XCircle size={17} />
                {actionError}
              </div>
            )}

            {/* SEARCH AND REFRESH */}
            <section className="orders-toolbar">
              <div className="orders-search">
                <Search size={16} />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search order or location..."
                  aria-label="Search assigned orders"
                />
              </div>

              <button
                type="button"
                onClick={() => void loadOrders()}
                style={refreshButtonStyle}
              >
                Refresh Orders
              </button>
            </section>

            {/* STATUS FILTERS */}
            <section className="driver-order-filters">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setStatus(filter.value)}
                  style={{
                    ...filterButtonStyle,
                    ...(status === filter.value
                      ? activeFilterButtonStyle
                      : {}),
                  }}
                >
                  {filter.label}

                  <span style={countBadgeStyle}>
                    {filter.count}
                  </span>
                </button>
              ))}
            </section>

            {/* ORDER LIST */}
            {filteredOrders.length === 0 ? (
              <EmptyState
                icon={<ClipboardList size={22} />}
                title="No orders found"
                message={
                  orders.length === 0
                    ? "There are currently no orders assigned to your routes."
                    : "No orders match your selected status or search."
                }
              />
            ) : (
              <section className="driver-orders-grid">
                {filteredOrders.map((order) => (
                  <div
                    key={order.order_id}
                    className="driver-order-item"
                  >
                    <OrderCard
                      order={order}
                      onView={() => navigate("/driver/route")}
                    />

                    <div className="driver-order-actions">
                      {getActionButtons(order)}
                    </div>
                  </div>
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

// Summary card component
function SummaryCard({
  title,
  count,
  icon,
  active,
  onClick,
}: {
  title: string;
  count: number;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`driver-summary-card ${active ? "active" : ""}`}
      onClick={onClick}
    >
      <div className="driver-summary-icon">
        {icon}
      </div>

      <div className="driver-summary-count">
        {count}
      </div>

      <div className="driver-summary-title">
        {title}
      </div>
    </button>
  );
}

// Button styles
const filterButtonStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  border: "1px solid #e2e8f0",
  borderRadius: "9px",
  background: "#ffffff",
  padding: "9px 12px",
  cursor: "pointer",
  color: "#475569",
  fontSize: "13px",
};

const activeFilterButtonStyle: React.CSSProperties = {
  background: "#eff6ff",
  borderColor: "#2563eb",
  color: "#1d4ed8",
};

const countBadgeStyle: React.CSSProperties = {
  background: "#e2e8f0",
  borderRadius: "20px",
  padding: "2px 7px",
  fontSize: "11px",
  fontWeight: 700,
};

const actionGroupStyle: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "9px",
};

const buttonStyle = (background: string): React.CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexWrap: "wrap",
  gap: "7px",
  border: "none",
  borderRadius: "8px",
  padding: "10px 14px",
  background,
  color: "#ffffff",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
});

const completedStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "7px",
  color: "#15803d",
  fontWeight: 600,
  fontSize: "13px",
};

const failedStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "7px",
  color: "#dc2626",
  fontWeight: 600,
  fontSize: "13px",
};

const successMessageStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "9px",
  padding: "12px 15px",
  borderRadius: "9px",
  background: "#f0fdf4",
  color: "#15803d",
  overflowWrap: "anywhere",
};

const errorMessageStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "9px",
  padding: "12px 15px",
  borderRadius: "9px",
  background: "#fef2f2",
  color: "#b91c1c",
  overflowWrap: "anywhere",
};

const refreshButtonStyle: React.CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "9px 14px",
  cursor: "pointer",
  color: "#334155",
  whiteSpace: "nowrap",
};

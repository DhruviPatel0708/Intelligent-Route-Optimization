import { useEffect, useMemo, useState } from "react";
import {
  Filter,
  Package,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../components/DashboardLayout";
import OrderCard from "../components/OrderCard";
import LoadingState from "../components/LoadingState";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";

import { getOrders } from "../services/orderService";

import type {
  Order,
  OrderStatus,
  Priority,
} from "../types/order";

export default function OrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<
    OrderStatus | "ALL"
  >("ALL");

  const [priority, setPriority] = useState<
    Priority | "ALL"
  >("ALL");

  const loadOrders = async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getOrders();

      setOrders(data);
    } catch (err) {
      console.error("Failed to load orders:", err);

      setError(
        "Unable to load orders. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        order.order_id.toLowerCase().includes(query) ||
        order.customer_name
          .toLowerCase()
          .includes(query) ||
        order.city_or_district
          .toLowerCase()
          .includes(query) ||
        order.address.toLowerCase().includes(query);

      const matchesStatus =
        status === "ALL" || order.status === status;

      const matchesPriority =
        priority === "ALL" ||
        order.priority === priority;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [orders, search, status, priority]);

  const clearFilters = () => {
    setSearch("");
    setStatus("ALL");
    setPriority("ALL");
  };

  const hasFilters =
    search.trim() !== "" ||
    status !== "ALL" ||
    priority !== "ALL";

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingState message="Loading orders..." />
      </DashboardLayout>
    );
  }

  if (error && orders.length === 0) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Orders unavailable"
          message={error}
          onRetry={() => void loadOrders()}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <p className="page-eyebrow">
            ORDER MANAGEMENT
          </p>

          <h1 className="page-title">
            Orders
          </h1>

          <p className="page-description">
            View and manage delivery orders across the
            system.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void loadOrders(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "spin" : ""}
            />

            {refreshing
              ? "Refreshing..."
              : "Refresh"}
          </button>
        </div>
      </div>

      {error && (
        <div className="inline-alert warning">
          <span>{error}</span>
        </div>
      )}

      <section className="dashboard-panel">
        <div className="panel-header">
          <div>
            <p className="panel-eyebrow">
              FILTERS
            </p>

            <h2 className="panel-title">
              Find Orders
            </h2>
          </div>

          <div className="panel-count">
            <Package size={17} />
            <span>
              {filteredOrders.length} of{" "}
              {orders.length}
            </span>
          </div>
        </div>

        <div className="orders-filter-bar">
          <div className="search-field">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search order, customer, city..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            {search && (
              <button
                type="button"
                className="input-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="filter-select">
            <Filter size={17} />

            <select
              value={status}
              onChange={(event) =>
                setStatus(
                  event.target.value as
                    | OrderStatus
                    | "ALL"
                )
              }
            >
              <option value="ALL">
                All Statuses
              </option>
              <option value="PENDING">
                Pending
              </option>
              <option value="ASSIGNED">
                Assigned
              </option>
              <option value="IN_TRANSIT">
                In Transit
              </option>
              <option value="DELIVERED">
                Delivered
              </option>
              <option value="FAILED">
                Failed
              </option>
              <option value="CANCELLED">
                Cancelled
              </option>
            </select>
          </div>

          <div className="filter-select">
            <select
              value={priority}
              onChange={(event) =>
                setPriority(
                  event.target.value as
                    | Priority
                    | "ALL"
                )
              }
            >
              <option value="ALL">
                All Priorities
              </option>
              <option value="LOW">
                Low
              </option>
              <option value="NORMAL">
                Normal
              </option>
              <option value="HIGH">
                High
              </option>
              <option value="CRITICAL">
                Critical
              </option>
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={clearFilters}
            >
              Clear
            </button>
          )}
        </div>
      </section>

      <section className="orders-page-grid">
        {filteredOrders.length === 0 ? (
          <div className="dashboard-panel">
            <EmptyState
              title={
                hasFilters
                  ? "No matching orders"
                  : "No orders available"
              }
              message={
                hasFilters
                  ? "Try changing your search or filters."
                  : "There are currently no orders to display."
              }
              action={
                hasFilters ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                ) : undefined
              }
            />
          </div>
        ) : (
          filteredOrders.map((order) => (
            <OrderCard
              key={order.order_id}
              order={order}
              onClick={() =>
                navigate(
                  `/customer/orders/${order.order_id}`
                )
              }
            />
          ))
        )}
      </section>
    </DashboardLayout>
  );
}
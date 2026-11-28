
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  ClipboardList,
  PackageCheck,
  PackageOpen,
  Search,
  Truck,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import OrderCard from "../../components/OrderCard";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { getOrders } from "../../services/orderService";
import type { Order } from "../../types/order";

import "../../styles/customer-orders.css";

const statusOptions = [
  { value: "ALL", label: "All orders" },
  { value: "PENDING", label: "Pending" },
  { value: "ASSIGNED", label: "Assigned" },
  { value: "IN_TRANSIT", label: "In transit" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function normalizeStatus(status: string | undefined) {
  return String(status || "UNKNOWN").toUpperCase();
}

function getOrderTimestamp(order: Order): number {
  const timestamp = Date.parse(order.order_date);

  return Number.isNaN(timestamp)
    ? Number.NEGATIVE_INFINITY
    : timestamp;
}

export default function CustomerOrdersPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || "ALL"
  );
  const [sortNewestFirst, setSortNewestFirst] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      console.error("Customer orders error:", err);
      setError("We couldn't load your orders. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const statistics = useMemo(() => {
    const pending = orders.filter(
      (order) => normalizeStatus(order.status) === "PENDING"
    ).length;

    const inTransit = orders.filter((order) =>
      ["IN_TRANSIT", "OUT_FOR_DELIVERY", "DISPATCHED"].includes(
        normalizeStatus(order.status)
      )
    ).length;

    const delivered = orders.filter(
      (order) => normalizeStatus(order.status) === "DELIVERED"
    ).length;

    return {
      total: orders.length,
      pending,
      inTransit,
      delivered,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = orders.filter((order) => {
      const matchesSearch =
        !query ||
        String(order.order_id || "").toLowerCase().includes(query) ||
        String(order.customer_name || "").toLowerCase().includes(query) ||
        String(order.city_or_district || "").toLowerCase().includes(query) ||
        String(order.address || "").toLowerCase().includes(query);

      const status = normalizeStatus(order.status);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "IN_TRANSIT"
          ? ["IN_TRANSIT", "OUT_FOR_DELIVERY", "DISPATCHED"].includes(status)
          : status === statusFilter);

      return matchesSearch && matchesStatus;
    });

    return filtered.sort((a, b) => {
      const aTimestamp = getOrderTimestamp(a);
      const bTimestamp = getOrderTimestamp(b);

      if (aTimestamp !== bTimestamp) {
        return sortNewestFirst
          ? bTimestamp - aTimestamp
          : aTimestamp - bTimestamp;
      }

      const aId = String(a.order_id || "");
      const bId = String(b.order_id || "");

      return sortNewestFirst
        ? bId.localeCompare(aId, undefined, { numeric: true })
        : aId.localeCompare(bId, undefined, { numeric: true });
    });
  }, [orders, search, statusFilter, sortNewestFirst]);

  const changeStatus = (value: string) => {
    setStatusFilter(value);

    if (value === "ALL") {
      setSearchParams({});
    } else {
      setSearchParams({ status: value });
    }
  };

  return (
    <main className="customer-orders-page">
      <section className="orders-page-heading">
        <div>
          <div className="orders-eyebrow">
            <span className="orders-eyebrow-dot" />
            CUSTOMER WORKSPACE
          </div>

          <h1>My Orders</h1>

          <p>
            Keep track of your deliveries, check order status, and find
            important delivery details in one place.
          </p>
        </div>

        <button
          type="button"
          className="orders-refresh-button"
          onClick={() => void loadOrders()}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "orders-refresh-spinning" : ""}
          />
          {loading ? "Refreshing..." : "Refresh orders"}
        </button>
      </section>

      <section className="orders-stats-grid" aria-label="Order statistics">
        <article className="orders-stat-card orders-stat-total">
          <div className="orders-stat-icon">
            <ClipboardList size={22} />
          </div>
          <div className="orders-stat-copy">
            <span>Total orders</span>
            <strong>{loading ? "—" : statistics.total}</strong>
            <small>All available orders</small>
          </div>
        </article>

        <article className="orders-stat-card orders-stat-pending">
          <div className="orders-stat-icon">
            <PackageOpen size={22} />
          </div>
          <div className="orders-stat-copy">
            <span>Pending</span>
            <strong>{loading ? "—" : statistics.pending}</strong>
            <small>Awaiting processing</small>
          </div>
        </article>

        <article className="orders-stat-card orders-stat-transit">
          <div className="orders-stat-icon">
            <Truck size={22} />
          </div>
          <div className="orders-stat-copy">
            <span>In transit</span>
            <strong>{loading ? "—" : statistics.inTransit}</strong>
            <small>On the way</small>
          </div>
        </article>

        <article className="orders-stat-card orders-stat-delivered">
          <div className="orders-stat-icon">
            <PackageCheck size={22} />
          </div>
          <div className="orders-stat-copy">
            <span>Delivered</span>
            <strong>{loading ? "—" : statistics.delivered}</strong>
            <small>Completed deliveries</small>
          </div>
        </article>
      </section>

      <section className="orders-list-panel">
        <div className="orders-list-heading">
          <div>
            <h2>Your deliveries</h2>
            <p>Search and filter to find the order you need.</p>
          </div>

          {!loading && !error && (
            <span className="orders-result-count">
              {filteredOrders.length}{" "}
              {filteredOrders.length === 1 ? "order" : "orders"}
            </span>
          )}
        </div>

        <div className="orders-controls">
          <label className="orders-search-box">
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order ID, customer or destination..."
              aria-label="Search orders"
            />
            {search && (
              <button
                type="button"
                className="orders-clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </label>

          <label className="orders-status-filter">
            <SlidersHorizontal size={17} aria-hidden="true" />
            <select
              value={statusFilter}
              onChange={(event) => changeStatus(event.target.value)}
              aria-label="Filter orders by status"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="orders-sort-button"
            onClick={() => setSortNewestFirst((value) => !value)}
            title={sortNewestFirst ? "Sort ascending" : "Sort descending"}
          >
            <ArrowDownUp size={17} />
            {sortNewestFirst ? "Newest first" : "Oldest first"}
          </button>
        </div>

        {loading ? (
          <div className="orders-message-state">
            <LoadingState message="Loading your orders..." />
          </div>
        ) : error ? (
          <div className="orders-message-state">
            <ErrorState
              title="Unable to load orders"
              message={error}
              onRetry={() => void loadOrders()}
            />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="orders-message-state">
            <EmptyState
              icon={<ClipboardList size={25} />}
              title={
                orders.length === 0
                  ? "No orders available yet"
                  : "No matching orders"
              }
              message={
                orders.length === 0
                  ? "When orders become available to your account, they will appear here."
                  : "Try another search term or choose a different order status."
              }
              action={
                search || statusFilter !== "ALL" ? (
                  <button
                    type="button"
                    className="orders-reset-button"
                    onClick={() => {
                      setSearch("");
                      changeStatus("ALL");
                    }}
                  >
                    Clear filters
                  </button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <div className="customer-orders-grid">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.order_id}
                order={order}
                onView={() =>
                  navigate(
                    `/customer/orders/${encodeURIComponent(
                      String(order.order_id)
                    )}`
                  )
                }
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

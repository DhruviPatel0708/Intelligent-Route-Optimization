
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  PackageCheck,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import DashboardLayout from "../../components/DashboardLayout";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";

import { getOrders } from "../../services/orderService";
import type { Order } from "../../types/order";

import "../../styles/driver-dashboard.css";
import "../../styles/driver-history.css";

type HistoryFilter = "ALL" | "DELIVERED" | "FAILED";

export default function DriverHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<HistoryFilter>("ALL");

  const loadHistory = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getOrders();

      const historyOrders = data.filter(
        (order) =>
          order.status === "DELIVERED" ||
          order.status === "FAILED"
      );

      setOrders(historyOrders);
    } catch (err) {
      console.error("Driver history error:", err);
      setError("Unable to load delivery history. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const deliveredCount = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  const failedCount = orders.filter(
    (order) => order.status === "FAILED"
  ).length;

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...orders]
      .filter((order) => {
        if (activeFilter === "ALL") return true;
        return order.status === activeFilter;
      })
      .filter((order) => {
        if (!query) return true;

        return [
          order.order_id,
          order.customer_name,
          order.city_or_district,
          order.address,
          order.pincode,
        ].some((value) =>
          String(value ?? "").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        const dateA = new Date(a.order_date).getTime();
        const dateB = new Date(b.order_date).getTime();

        if (Number.isNaN(dateA)) return 1;
        if (Number.isNaN(dateB)) return -1;

        return dateB - dateA;
      });
  }, [orders, search, activeFilter]);

  const formatDate = (dateValue: string) => {
    if (!dateValue) return "—";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return dateValue;

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatWeight = (weight: number) =>
    `${Number(weight).toFixed(1)} kg`;

  const filterOptions: {
    label: string;
    value: HistoryFilter;
    count: number;
  }[] = [
    { label: "All deliveries", value: "ALL", count: orders.length },
    {
      label: "Delivered",
      value: "DELIVERED",
      count: deliveredCount,
    },
    { label: "Failed", value: "FAILED", count: failedCount },
  ];

  return (
    <DashboardLayout>
      <div className="driver-dashboard-page driver-history-page">
        <div className="driver-history-header">
          <div>
            <span className="driver-history-eyebrow">
              DRIVER WORKSPACE
            </span>
            <h1>Delivery History</h1>
            <p>
              Keep track of your completed deliveries and unsuccessful
              delivery attempts.
            </p>
          </div>

          <button
            type="button"
            className="driver-history-refresh"
            onClick={() => void loadHistory(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "driver-history-spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="driver-history-stats">
          <div className="driver-history-stat delivered">
            <div className="driver-history-stat-icon">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <span>Delivered</span>
              <strong>{deliveredCount}</strong>
              <small>Successfully completed</small>
            </div>
          </div>

          <div className="driver-history-stat failed">
            <div className="driver-history-stat-icon">
              <XCircle size={22} />
            </div>
            <div>
              <span>Failed</span>
              <strong>{failedCount}</strong>
              <small>Unsuccessful attempts</small>
            </div>
          </div>

          <div className="driver-history-stat total">
            <div className="driver-history-stat-icon">
              <PackageCheck size={22} />
            </div>
            <div>
              <span>Total Records</span>
              <strong>{orders.length}</strong>
              <small>Recorded deliveries</small>
            </div>
          </div>
        </div>

        <section className="driver-history-panel">
          <div className="driver-history-panel-header">
            <div>
              <h2>Delivery Records</h2>
              <p>
                View and search your completed delivery records.
              </p>
            </div>

            <div className="driver-history-record-count">
              {filteredOrders.length}{" "}
              {filteredOrders.length === 1 ? "record" : "records"}
            </div>
          </div>

          <div className="driver-history-toolbar">
            <div className="driver-history-filters">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={
                    activeFilter === option.value
                      ? "driver-history-filter active"
                      : "driver-history-filter"
                  }
                  onClick={() => setActiveFilter(option.value)}
                >
                  {option.label}
                  <span>{option.count}</span>
                </button>
              ))}
            </div>

            <div className="driver-history-search">
              <Search size={18} />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order, customer, location..."
                aria-label="Search delivery history"
              />
            </div>
          </div>

          {loading && (
            <LoadingState message="Loading delivery history..." />
          )}

          {!loading && error && (
            <ErrorState
              message={error}
              onRetry={() => void loadHistory()}
            />
          )}

          {!loading && !error && filteredOrders.length === 0 && (
            <div className="driver-history-empty">
              <EmptyState
                title={
                  search.trim() || activeFilter !== "ALL"
                    ? "No matching records"
                    : "No delivery history yet"
                }
                message={
                  search.trim() || activeFilter !== "ALL"
                    ? "Try changing your search or selecting another filter."
                    : "Your completed and failed deliveries will appear here."
                }
              />
            </div>
          )}

          {!loading && !error && filteredOrders.length > 0 && (
            <div className="driver-history-table-wrapper">
              <table className="driver-history-table">
                <thead>
                  <tr>
                    <th>Order Details</th>
                    <th>Customer</th>
                    <th>Delivery Location</th>
                    <th>Order Date</th>
                    <th>Weight</th>
                    <th>Status</th>
                    <th>Attempts</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.order_id}>
                      <td>
                        <div className="driver-history-order">
                          <div className="driver-history-order-icon">
                            <PackageCheck size={18} />
                          </div>
                          <strong>{order.order_id}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="driver-history-customer">
                          {order.customer_name}
                        </span>
                      </td>

                      <td>
                        <div className="driver-history-location">
                          <strong>{order.city_or_district}</strong>
                          <small>
                            PIN: {order.pincode || "—"}
                          </small>
                        </div>
                      </td>

                      <td>
                        <div className="driver-history-date">
                          <CalendarDays size={15} />
                          {formatDate(order.order_date)}
                        </div>
                      </td>

                      <td>
                        <span className="driver-history-weight">
                          {formatWeight(order.weight_kg)}
                        </span>
                      </td>

                      <td>
                        <StatusBadge status={order.status} />
                      </td>

                      <td>
                        <div className="driver-history-attempts">
                          <Clock3 size={15} />
                          {order.delivery_attempts}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && orders.length > 0 && (
            <div className="driver-history-footer">
              Showing {filteredOrders.length} of {orders.length} delivery
              records
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

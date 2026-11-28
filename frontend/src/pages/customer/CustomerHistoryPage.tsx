
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Filter,
  History,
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
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../../components/DashboardLayout";
import OrderCard from "../../components/OrderCard";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";

import { getOrders } from "../../services/orderService";
import type { Order } from "../../types/order";

import "../../styles/customer-history.css";

type HistoryFilter = "ALL" | "DELIVERED" | "FAILED" | "CANCELLED";
type SortOrder = "NEWEST" | "OLDEST";

const HISTORY_STATUSES = ["DELIVERED", "FAILED", "CANCELLED"];

function formatOrderDate(dateValue: string) {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function CustomerHistoryPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<HistoryFilter>("ALL");
  const [sortOrder, setSortOrder] =
    useState<SortOrder>("NEWEST");

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("History loading error:", err);
      setError("Unable to load your delivery history. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  // Historical orders: delivered, failed, or cancelled.
  const completedOrders = useMemo(
    () =>
      orders.filter((order) =>
        HISTORY_STATUSES.includes(order.status.toUpperCase())
      ),
    [orders]
  );

  // All other statuses are treated as current/active orders.
  const activeOrdersCount = useMemo(
    () =>
      orders.filter(
        (order) => !HISTORY_STATUSES.includes(order.status.toUpperCase())
      ).length,
    [orders]
  );

  const deliveredCount = completedOrders.filter(
    (order) => order.status.toUpperCase() === "DELIVERED"
  ).length;

  const failedCount = completedOrders.filter(
    (order) => order.status.toUpperCase() === "FAILED"
  ).length;

  const cancelledCount = completedOrders.filter(
    (order) => order.status.toUpperCase() === "CANCELLED"
  ).length;

  const filteredOrders = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return completedOrders
      .filter((order) => {
        const matchesFilter =
          activeFilter === "ALL" ||
          order.status.toUpperCase() === activeFilter;

        const searchableText = [
          order.order_id,
          order.customer_name,
          order.address,
          order.city_or_district,
          order.state,
          order.pincode,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return matchesFilter && searchableText.includes(search);
      })
      .sort((a, b) => {
        const dateA = Date.parse(a.order_date) || 0;
        const dateB = Date.parse(b.order_date) || 0;

        return sortOrder === "NEWEST"
          ? dateB - dateA
          : dateA - dateB;
      });
  }, [completedOrders, activeFilter, searchTerm, sortOrder]);

  const clearFilters = () => {
    setSearchTerm("");
    setActiveFilter("ALL");
    setSortOrder("NEWEST");
  };

  return (
    <DashboardLayout>
      <main className="customer-history-page">
        <section className="customer-history-header">
          <div className="customer-history-heading">
            <span className="customer-history-eyebrow">
              CUSTOMER PORTAL
            </span>

            <h1>Delivery History</h1>

            <p>
              Review your completed, failed, and cancelled deliveries
              in one place.
            </p>
          </div>

          <button
            type="button"
            className="customer-history-refresh"
            onClick={() => void loadOrders()}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "customer-history-spinning" : ""}
            />
            Refresh history
          </button>
        </section>

        {loading ? (
          <LoadingState message="Loading your delivery history..." />
        ) : error ? (
          <ErrorState
            title="History unavailable"
            message={error}
            onRetry={() => void loadOrders()}
          />
        ) : (
          <>
            <section className="customer-history-stats">
              <article className="customer-history-stat customer-history-stat-total">
                <div className="customer-history-stat-icon">
                  <History size={21} />
                </div>
                <div>
                  <span>Total history</span>
                  <strong>{completedOrders.length}</strong>
                  <small>Previous delivery records</small>
                </div>
              </article>

              <article className="customer-history-stat customer-history-stat-delivered">
                <div className="customer-history-stat-icon">
                  <CheckCircle2 size={21} />
                </div>
                <div>
                  <span>Delivered</span>
                  <strong>{deliveredCount}</strong>
                  <small>Successfully completed</small>
                </div>
              </article>

              <article className="customer-history-stat customer-history-stat-failed">
                <div className="customer-history-stat-icon">
                  <XCircle size={21} />
                </div>
                <div>
                  <span>Failed</span>
                  <strong>{failedCount}</strong>
                  <small>Unsuccessful deliveries</small>
                </div>
              </article>

              <article className="customer-history-stat customer-history-stat-cancelled">
                <div className="customer-history-stat-icon">
                  <CalendarDays size={21} />
                </div>
                <div>
                  <span>Cancelled</span>
                  <strong>{cancelledCount}</strong>
                  <small>Cancelled orders</small>
                </div>
              </article>
            </section>

            <section className="customer-history-content">
              <div className="customer-history-toolbar">
                <div className="customer-history-toolbar-heading">
                  <h2>Past orders</h2>
                  <span>
                    {filteredOrders.length} of {completedOrders.length} records
                  </span>
                </div>

                <div className="customer-history-controls">
                  <div className="customer-history-search">
                    <Search size={18} />

                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(event) =>
                        setSearchTerm(event.target.value)
                      }
                      placeholder="Search order, address..."
                      aria-label="Search delivery history"
                    />

                    {searchTerm && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setSearchTerm("")}
                      >
                        <XCircle size={16} />
                      </button>
                    )}
                  </div>

                  <label className="customer-history-sort">
                    <span>Sort:</span>
                    <select
                      value={sortOrder}
                      onChange={(event) =>
                        setSortOrder(event.target.value as SortOrder)
                      }
                    >
                      <option value="NEWEST">Newest first</option>
                      <option value="OLDEST">Oldest first</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="customer-history-filters">
                <div className="customer-history-filter-label">
                  <Filter size={16} />
                  <span>Filter by status</span>
                </div>

                {(
                  [
                    ["ALL", "All records", completedOrders.length],
                    ["DELIVERED", "Delivered", deliveredCount],
                    ["FAILED", "Failed", failedCount],
                    ["CANCELLED", "Cancelled", cancelledCount],
                  ] as const
                ).map(([value, label, count]) => (
                  <button
                    key={value}
                    type="button"
                    className={`customer-history-filter ${
                      activeFilter === value ? "active" : ""
                    }`}
                    onClick={() => setActiveFilter(value)}
                  >
                    {label}
                    <span>{count}</span>
                  </button>
                ))}
              </div>

              {completedOrders.length === 0 ? (
                <div className="customer-history-empty">
                  <EmptyState
                    icon={<History size={22} />}
                    title="No completed deliveries yet"
                    message={
                      activeOrdersCount > 0
                        ? `You currently have ${activeOrdersCount} active ${
                            activeOrdersCount === 1 ? "order" : "orders"
                          }. Once an order is delivered, failed, or cancelled, it will appear here.`
                        : "Your delivered, failed, and cancelled orders will appear here."
                    }
                  />

                  {activeOrdersCount > 0 && (
                    <div className="customer-history-empty-action">
                      <span className="customer-history-active-count">
                        <Clock size={16} />
                        {activeOrdersCount} active{" "}
                        {activeOrdersCount === 1 ? "order" : "orders"}
                      </span>

                      <button
                        type="button"
                        className="customer-history-view-orders"
                        onClick={() => navigate("/customer/orders")}
                      >
                        View My Orders
                      </button>
                    </div>
                  )}
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="customer-history-empty">
                  <EmptyState
                    icon={<Search size={22} />}
                    title="No matching orders found"
                    message="Try changing your search or selecting another status filter."
                  />

                  <button
                    type="button"
                    className="customer-history-clear"
                    onClick={clearFilters}
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="customer-history-list">
                  {filteredOrders.map((order) => (
                    <div
                      className="customer-history-order"
                      key={order.order_id}
                    >
                      <div className="customer-history-order-date">
                        <Clock size={15} />
                        <span>
                          Order date: {formatOrderDate(order.order_date)}
                        </span>
                      </div>

                      <OrderCard
                        order={order}
                        onView={() =>
                          navigate(
                            `/customer/orders/${encodeURIComponent(order.order_id)}`
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </DashboardLayout>
  );
}

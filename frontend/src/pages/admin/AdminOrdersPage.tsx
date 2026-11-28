
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Activity,
  AlertCircle,
  ArrowDownUp,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock,
  Eye,
  Filter,
  MapPin,
  Package,
  RefreshCw,
  Search,
  Truck,
  UserRound,
  Weight,
  X,
} from "lucide-react";

import DashboardLayout from "../../components/DashboardLayout";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import StatusBadge from "../../components/StatusBadge";

import {
  getOrders,
  getOrder,
  updateOrderStatus,
} from "../../services/orderService";

import type {
  Order,
  OrderStatus,
  Priority,
} from "../../types/order";

import "../../styles/admin-orders.css";

const STATUSES: OrderStatus[] = [
  "PENDING",
  "ASSIGNED",
  "DISPATCHED",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "FAILED",
  "CANCELLED",
];

const PRIORITIES: Priority[] = [
  "LOW",
  "NORMAL",
  "HIGH",
  "CRITICAL",
];

type DateFilter = "ALL" | "TODAY" | "WEEK" | "MONTH";

function normalizeText(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeStatus(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
}

/**
 * Date-only values such as 2026-11-27 are parsed
 * using local calendar components to avoid UTC
 * timezone shifts.
 */
function parseOrderDate(value?: string): Date | null {
  if (!value) return null;

  const raw = String(value).trim();

  if (!raw) return null;

  const dateOnlyMatch = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})$/
  );

  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);

    const date = new Date(year, month, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) {
      return null;
    }

    return date;
  }

  const parsed = new Date(raw);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function formatDate(value?: string) {
  const date = parseOrderDate(value);

  if (!date) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatWeight(value?: number) {
  const weight = Number(value);

  return Number.isFinite(weight)
    ? `${weight.toFixed(1)} kg`
    : "Not available";
}

function getStatusLabel(status: string) {
  return status.replaceAll("_", " ");
}

function getPriorityClass(priority: string) {
  return `priority-${priority.toLowerCase()}`;
}

function matchesDateFilter(
  orderDateValue: string | undefined,
  filter: DateFilter
): boolean {
  if (filter === "ALL") return true;

  const orderDate = parseOrderDate(orderDateValue);

  // An order without a valid date must not match
  // Today, Last 7 days or This month.
  if (!orderDate) return false;

  const today = new Date();
  const todayStart = startOfDay(today);
  const orderStart = startOfDay(orderDate);

  if (filter === "TODAY") {
    return orderStart.getTime() === todayStart.getTime();
  }

  if (filter === "WEEK") {
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 6);

    return (
      orderStart >= weekStart &&
      orderStart <= todayStart
    );
  }

  if (filter === "MONTH") {
    const monthStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );

    const nextMonthStart = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      1
    );

    return (
      orderStart >= monthStart &&
      orderStart < nextMonthStart
    );
  }

  return true;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [dateFilter, setDateFilter] =
    useState<DateFilter>("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [statusDraft, setStatusDraft] =
    useState<OrderStatus>("PENDING");

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const [updateError, setUpdateError] = useState("");

  const loadOrders = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getOrders();

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Admin orders error:", err);
      setError("Unable to load orders. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  // Dashboard summary counts
  const counts = useMemo(() => {
    const count = (status: string) =>
      orders.filter(
        (order) =>
          normalizeStatus(order.status) === status
      ).length;

    return {
      total: orders.length,
      pending: count("PENDING"),
      assigned: count("ASSIGNED"),
      inTransit:
        count("DISPATCHED") +
        count("IN_TRANSIT") +
        count("OUT_FOR_DELIVERY"),
      delivered: count("DELIVERED"),
      failed: count("FAILED"),
    };
  }, [orders]);

  // Search and filtering
  const filteredOrders = useMemo(() => {
    const query = normalizeText(search);

    return orders.filter((order) => {
      const searchableFields = [
        order.order_id,
        order.location_id,
        order.customer_name,
        order.address,
        order.city_or_district,
        order.state,
        order.pincode,
      ];

      const searchableText = normalizeText(
        searchableFields
          .filter(
            (value) =>
              value !== null &&
              value !== undefined &&
              String(value).trim() !== ""
          )
          .join(" ")
      );

      const matchesSearch =
        !query || searchableText.includes(query);

      const matchesStatus =
        statusFilter === "ALL" ||
        normalizeStatus(order.status) === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        normalizeText(order.priority) ===
          normalizeText(priorityFilter);

      const matchesDate = matchesDateFilter(
        order.order_date,
        dateFilter
      );

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesDate
      );
    });
  }, [
    orders,
    search,
    statusFilter,
    priorityFilter,
    dateFilter,
  ]);

  // Open order details
  const openOrderDetails = async (order: Order) => {
    setSelectedOrder(order);

    const currentStatus = normalizeStatus(order.status);

    setStatusDraft(
      STATUSES.includes(currentStatus as OrderStatus)
        ? (currentStatus as OrderStatus)
        : "PENDING"
    );

    setDetailsError("");
    setUpdateError("");
    setUpdateMessage("");
    setDetailsLoading(true);

    try {
      const fullOrder = await getOrder(order.order_id);

      setSelectedOrder(fullOrder);

      const fullStatus = normalizeStatus(fullOrder.status);

      setStatusDraft(
        STATUSES.includes(fullStatus as OrderStatus)
          ? (fullStatus as OrderStatus)
          : "PENDING"
      );
    } catch (err) {
      console.error("Order details error:", err);

      setDetailsError(
        "Could not fetch the latest order details. Showing available order information."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Update order status
  const handleStatusUpdate = async () => {
    if (!selectedOrder) return;

    if (
      normalizeStatus(statusDraft) ===
      normalizeStatus(selectedOrder.status)
    ) {
      setUpdateMessage("The order already has this status.");
      setUpdateError("");
      return;
    }

    try {
      setUpdatingStatus(true);
      setUpdateError("");
      setUpdateMessage("");

      const updatedOrder = await updateOrderStatus(
        selectedOrder.order_id,
        statusDraft
      );

      setSelectedOrder(updatedOrder);

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.order_id === updatedOrder.order_id
            ? updatedOrder
            : order
        )
      );

      setStatusDraft(
        normalizeStatus(updatedOrder.status) as OrderStatus
      );

      setUpdateMessage("Order status updated successfully.");
    } catch (err) {
      console.error("Order status update error:", err);

      setUpdateError(
        "Unable to update the order status. Please try again."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setDateFilter("ALL");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL" ||
    dateFilter !== "ALL";

  return (
    <DashboardLayout>
      <main className="admin-orders-page">
        <header className="admin-orders-header">
          <div>
            <span className="admin-orders-eyebrow">
              ADMINISTRATION / OPERATIONS
            </span>

            <h1>Order Management</h1>

            <p>
              Monitor, search and manage customer delivery orders
              across Gujarat.
            </p>
          </div>

          <button
            type="button"
            className="admin-orders-refresh"
            onClick={() => void loadOrders(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "admin-orders-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh Orders"}
          </button>
        </header>

        {error && (
          <div className="admin-orders-error">
            <AlertCircle size={18} />
            <span>{error}</span>

            <button
              type="button"
              onClick={() => void loadOrders()}
            >
              Retry
            </button>
          </div>
        )}

        {/* Summary cards */}
        <section className="admin-order-stats">
          <article className="admin-order-stat stat-total">
            <div className="admin-order-stat-top">
              <span>Total Orders</span>
              <span className="admin-order-stat-icon">
                <Package size={20} />
              </span>
            </div>
            <strong>{counts.total}</strong>
            <small>All registered orders</small>
          </article>

          <article className="admin-order-stat stat-pending">
            <div className="admin-order-stat-top">
              <span>Pending</span>
              <span className="admin-order-stat-icon">
                <Clock size={20} />
              </span>
            </div>
            <strong>{counts.pending}</strong>
            <small>Awaiting assignment</small>
          </article>

          <article className="admin-order-stat stat-assigned">
            <div className="admin-order-stat-top">
              <span>Assigned</span>
              <span className="admin-order-stat-icon">
                <ClipboardList size={20} />
              </span>
            </div>
            <strong>{counts.assigned}</strong>
            <small>Assigned to drivers</small>
          </article>

          <article className="admin-order-stat stat-transit">
            <div className="admin-order-stat-top">
              <span>In Transit</span>
              <span className="admin-order-stat-icon">
                <Truck size={20} />
              </span>
            </div>
            <strong>{counts.inTransit}</strong>
            <small>Dispatch and delivery</small>
          </article>

          <article className="admin-order-stat stat-delivered">
            <div className="admin-order-stat-top">
              <span>Delivered</span>
              <span className="admin-order-stat-icon">
                <CheckCircle2 size={20} />
              </span>
            </div>
            <strong>{counts.delivered}</strong>
            <small>Successfully completed</small>
          </article>

          <article className="admin-order-stat stat-failed">
            <div className="admin-order-stat-top">
              <span>Failed</span>
              <span className="admin-order-stat-icon">
                <AlertCircle size={20} />
              </span>
            </div>
            <strong>{counts.failed}</strong>
            <small>Unsuccessful deliveries</small>
          </article>
        </section>

        {/* Order directory */}
        <section className="admin-orders-panel">
          <div className="admin-orders-panel-header">
            <div>
              <span className="admin-orders-section-label">
                ORDER DIRECTORY
              </span>

              <h2>All Orders</h2>

              <p>Search and filter your delivery records.</p>
            </div>

            <div className="admin-orders-total-pill">
              <Package size={15} />
              {filteredOrders.length} results
            </div>
          </div>

          {/* Search and filters */}
          <div className="admin-orders-filters">
            <div className="admin-orders-search">
              <Search size={18} />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search order ID, customer or location..."
                aria-label="Search orders"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <label className="admin-orders-select">
              <Filter size={15} />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                aria-label="Filter by status"
              >
                <option value="ALL">All statuses</option>

                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {getStatusLabel(status)}
                  </option>
                ))}
              </select>

              <ChevronDown size={15} />
            </label>

            <label className="admin-orders-select">
              <ArrowDownUp size={15} />

              <select
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value)
                }
                aria-label="Filter by priority"
              >
                <option value="ALL">All priorities</option>

                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>

              <ChevronDown size={15} />
            </label>

            <label className="admin-orders-select">
              <CalendarDays size={15} />

              <select
                value={dateFilter}
                onChange={(event) =>
                  setDateFilter(event.target.value as DateFilter)
                }
                aria-label="Filter by date"
              >
                <option value="ALL">All dates</option>
                <option value="TODAY">Today</option>
                <option value="WEEK">Last 7 days</option>
                <option value="MONTH">This month</option>
              </select>

              <ChevronDown size={15} />
            </label>
          </div>

          <div className="admin-orders-results">
            <span>
              Showing <strong>{filteredOrders.length}</strong> of{" "}
              <strong>{orders.length}</strong> orders
            </span>

            {hasActiveFilters && (
              <button type="button" onClick={clearFilters}>
                Clear all filters
                <X size={14} />
              </button>
            )}
          </div>

          {loading ? (
            <LoadingState message="Loading orders..." />
          ) : error ? (
            <ErrorState
              message={error}
              onRetry={() => void loadOrders()}
            />
          ) : filteredOrders.length === 0 ? (
            <EmptyState
              icon={<ClipboardList size={24} />}
              title="No orders found"
              message={
                hasActiveFilters
                  ? "No orders match your selected search and filters. Try changing or clearing them."
                  : "There are currently no orders available."
              }
            />
          ) : (
            <div className="admin-orders-table-wrapper">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>Order Details</th>
                    <th>Customer</th>
                    <th>Delivery Location</th>
                    <th>Weight</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Order Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.order_id}>
                      <td>
                        <div className="admin-order-id">
                          <span className="admin-order-table-icon">
                            <Package size={17} />
                          </span>

                          <div>
                            <strong>{order.order_id}</strong>
                            <small>Delivery order</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="admin-order-customer">
                          <UserRound size={15} />
                          <span>
                            {order.customer_name || "Unknown"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div className="admin-order-location">
                          <MapPin size={15} />
                          <span>
                            {[
                              order.city_or_district,
                              order.state,
                            ]
                              .filter(Boolean)
                              .join(", ") || "Not available"}
                          </span>
                        </div>
                      </td>

                      <td>{formatWeight(order.weight_kg)}</td>

                      <td>
                        <span
                          className={`admin-order-priority ${getPriorityClass(
                            String(order.priority || "NORMAL")
                          )}`}
                        >
                          {order.priority || "NORMAL"}
                        </span>
                      </td>

                      <td>
                        <StatusBadge status={order.status} />
                      </td>

                      <td>{formatDate(order.order_date)}</td>

                      <td>
                        <button
                          type="button"
                          className="admin-order-view-button"
                          onClick={() =>
                            void openOrderDetails(order)
                          }
                          aria-label={`View ${order.order_id}`}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Order details modal */}
        {selectedOrder && (
          <div
            className="admin-order-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedOrder(null);
              }
            }}
          >
            <section
              className="admin-order-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-order-modal-title"
            >
              <header className="admin-order-modal-header">
                <div>
                  <span className="admin-orders-section-label">
                    ORDER INFORMATION
                  </span>

                  <h2 id="admin-order-modal-title">
                    Order Details
                  </h2>

                  <p>{selectedOrder.order_id}</p>
                </div>

                <button
                  type="button"
                  className="admin-order-modal-close"
                  onClick={() => setSelectedOrder(null)}
                  aria-label="Close order details"
                >
                  <X size={20} />
                </button>
              </header>

              {detailsLoading && (
                <div className="admin-order-detail-loading">
                  <RefreshCw
                    size={17}
                    className="admin-orders-spin"
                  />
                  Fetching latest order details...
                </div>
              )}

              {detailsError && (
                <div className="admin-orders-error">
                  <AlertCircle size={17} />
                  {detailsError}
                </div>
              )}

              <div className="admin-order-detail-content">
                <div className="admin-order-detail-status">
                  <div>
                    <span>Current Status</span>
                    <StatusBadge status={selectedOrder.status} />
                  </div>

                  <div>
                    <span>Priority</span>
                    <strong>{selectedOrder.priority}</strong>
                  </div>
                </div>

                <div className="admin-order-detail-grid">
                  <div className="admin-order-detail-item">
                    <UserRound size={17} />
                    <div>
                      <span>Customer</span>
                      <strong>{selectedOrder.customer_name}</strong>
                    </div>
                  </div>

                  <div className="admin-order-detail-item">
                    <Package size={17} />
                    <div>
                      <span>Order ID</span>
                      <strong>{selectedOrder.order_id}</strong>
                    </div>
                  </div>

                  <div className="admin-order-detail-item">
                    <MapPin size={17} />
                    <div>
                      <span>Delivery Address</span>
                      <strong>{selectedOrder.address}</strong>
                    </div>
                  </div>

                  <div className="admin-order-detail-item">
                    <MapPin size={17} />
                    <div>
                      <span>District / State</span>
                      <strong>
                        {[
                          selectedOrder.city_or_district,
                          selectedOrder.state,
                          selectedOrder.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </strong>
                    </div>
                  </div>

                  <div className="admin-order-detail-item">
                    <Weight size={17} />
                    <div>
                      <span>Package Weight</span>
                      <strong>
                        {formatWeight(selectedOrder.weight_kg)}
                      </strong>
                    </div>
                  </div>

                  <div className="admin-order-detail-item">
                    <CalendarDays size={17} />
                    <div>
                      <span>Order Date</span>
                      <strong>
                        {formatDate(selectedOrder.order_date)}
                      </strong>
                    </div>
                  </div>

                  <div className="admin-order-detail-item">
                    <Clock size={17} />
                    <div>
                      <span>Delivery Window</span>
                      <strong>
                        {selectedOrder.time_window_start || "—"} –{" "}
                        {selectedOrder.time_window_end || "—"}
                      </strong>
                    </div>
                  </div>

                  <div className="admin-order-detail-item">
                    <Activity size={17} />
                    <div>
                      <span>Delivery Attempts</span>
                      <strong>
                        {selectedOrder.delivery_attempts}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="admin-order-extra">
                  <h3>Additional Information</h3>

                  <p>
                    <strong>Special handling:</strong>{" "}
                    {selectedOrder.special_handling || "None specified"}
                  </p>

                  <p>
                    <strong>Service time:</strong>{" "}
                    {selectedOrder.service_time_min ?? "Not available"} min
                  </p>
                </div>

                <div className="admin-order-status-editor">
                  <div>
                    <h3>Update Order Status</h3>
                    <p>
                      Change the current status using the existing
                      order status API.
                    </p>
                  </div>

                  <select
                    value={statusDraft}
                    onChange={(event) =>
                      setStatusDraft(
                        event.target.value as OrderStatus
                      )
                    }
                    aria-label="New order status"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {getStatusLabel(status)}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => void handleStatusUpdate()}
                    disabled={
                      updatingStatus ||
                      detailsLoading ||
                      normalizeStatus(statusDraft) ===
                        normalizeStatus(selectedOrder.status)
                    }
                  >
                    {updatingStatus ? "Updating..." : "Save Status"}
                  </button>

                  {updateMessage && (
                    <p className="admin-order-update-success">
                      <CheckCircle2 size={15} />
                      {updateMessage}
                    </p>
                  )}

                  {updateError && (
                    <p className="admin-order-update-error">
                      <AlertCircle size={15} />
                      {updateError}
                    </p>
                  )}
                </div>
              </div>

              <footer className="admin-order-modal-footer">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                >
                  Close
                </button>
              </footer>
            </section>
          </div>
        )}
      </main>
    </DashboardLayout>
  );
}


import {
  Package,
  Clock3,
  Truck,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  MapPin,
  CalendarClock,
  History,
  Headphones,
  ReceiptText,
  Plus,
  UserRound,
  Bell,
  ShoppingBag,
} from "lucide-react";

import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useOrders from "../../hooks/useOrders";

import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";

import "../../styles/customer-dashboard.css";

const quickLinks = [
  {
    title: "Place New Order",
    description: "Create a new delivery request.",
    icon: Plus,
    to: "/customer/new-order",
    color: "blue",
  },
  {
    title: "My Orders",
    description: "View all your current orders.",
    icon: Package,
    to: "/customer/orders",
    color: "green",
  },
  {
    title: "Track My Delivery",
    description: "Follow your delivery progress.",
    icon: MapPin,
    to: "/customer/tracking",
    color: "purple",
  },
  {
    title: "Order History",
    description: "Review your previous deliveries.",
    icon: History,
    to: "/customer/history",
    color: "orange",
  },
  {
    title: "My Profile",
    description: "View your personal information.",
    icon: UserRound,
    to: "/customer/profile",
    color: "pink",
  },
  {
    title: "Notifications",
    description: "Check your latest updates.",
    icon: Bell,
    to: "/customer/notifications",
    color: "teal",
  },
  {
    title: "Help & Support",
    description: "Get assistance when you need it.",
    icon: Headphones,
    to: "/customer/support",
    color: "indigo",
  },
  {
    title: "Delivery Timeline",
    description: "Review the stages of your delivery.",
    icon: CalendarClock,
    to: "/customer/timeline",
    color: "gold",
  },
];

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(status?: string) {
  if (!status) return "Unknown";

  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const { orders, loading, error, refresh } = useOrders();

  const pendingOrders = orders.filter(
    (order) => order.status?.toUpperCase() === "PENDING"
  );

  const inTransitOrders = orders.filter((order) =>
    ["DISPATCHED", "IN_TRANSIT", "OUT_FOR_DELIVERY"].includes(
      order.status?.toUpperCase()
    )
  );

  const deliveredOrders = orders.filter(
    (order) => order.status?.toUpperCase() === "DELIVERED"
  );

  const recentOrders = [...orders]
    .sort((a, b) => {
      const dateA = new Date(a.order_date).getTime();
      const dateB = new Date(b.order_date).getTime();

      if (Number.isNaN(dateA)) return 1;
      if (Number.isNaN(dateB)) return -1;

      return dateB - dateA;
    })
    .slice(0, 5);

  const firstName =
    user?.full_name?.trim().split(" ")[0] || "Customer";

  const statistics = [
    {
      label: "Total Orders",
      value: orders.length,
      description: "All your orders",
      icon: Package,
      color: "blue",
      to: "/customer/orders",
    },
    {
      label: "Pending",
      value: pendingOrders.length,
      description: "Awaiting processing",
      icon: Clock3,
      color: "orange",
      to: "/customer/orders",
    },
    {
      label: "In Transit",
      value: inTransitOrders.length,
      description: "Currently on the way",
      icon: Truck,
      color: "purple",
      to: "/customer/tracking",
    },
    {
      label: "Delivered",
      value: deliveredOrders.length,
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "green",
      to: "/customer/history",
    },
  ];

  return (
    <main className="customer-overview">
      <section className="customer-overview-header">
        <div className="customer-overview-welcome">
          <span className="customer-overview-eyebrow">
            CUSTOMER WORKSPACE
          </span>

          <h1>Welcome back, {firstName}!</h1>

          <p>
            Manage your orders, track deliveries and stay updated
            with your shipments — all in one place.
          </p>
        </div>

        <div className="customer-overview-header-actions">
          <button
            type="button"
            className="customer-overview-refresh"
            onClick={() => void refresh()}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "customer-overview-spinning" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <Link
            to="/customer/new-order"
            className="customer-overview-primary-button"
          >
            <Plus size={18} />
            Place New Order
          </Link>
        </div>
      </section>

      <section className="customer-overview-stats">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="customer-overview-stat-card"
            >
              <div className={`customer-overview-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div className="customer-overview-stat-info">
                <span>{stat.label}</span>
                <strong>{loading ? "—" : stat.value}</strong>
                <small>{stat.description}</small>
              </div>

              <ArrowRight
                size={16}
                className="customer-overview-stat-arrow"
              />
            </Link>
          );
        })}
      </section>

      <section className="customer-overview-orders-section">
        <div className="customer-overview-section-heading">
          <div>
            <span className="customer-overview-section-label">
              YOUR ACTIVITY
            </span>
            <h2>Recent Orders</h2>
            <p>Keep an eye on your latest delivery requests.</p>
          </div>

          <Link
            to="/customer/orders"
            className="customer-overview-view-all"
          >
            View all orders
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="customer-overview-orders-card">
          {loading ? (
            <LoadingState message="Loading your orders..." />
          ) : error ? (
            <ErrorState
              title="Unable to load orders"
              message={error}
              actionLabel="Try again"
              onAction={() => void refresh()}
            />
          ) : orders.length === 0 ? (
            <div className="customer-overview-empty">
              <EmptyState
                title="No orders yet"
                message="Your delivery orders will appear here after you place your first order."
              />

              <Link
                to="/customer/new-order"
                className="customer-overview-empty-action"
              >
                <Plus size={17} />
                Place your first order
              </Link>
            </div>
          ) : (
            <>
              <div className="customer-overview-table-wrapper">
                <table className="customer-overview-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Destination</th>
                      <th>Order Date</th>
                      <th>Priority</th>
                      <th>Weight</th>
                      <th>Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentOrders.map((order) => {
                      const statusClass = (
                        order.status || "unknown"
                      ).toLowerCase().replaceAll("_", "-");

                      return (
                        <tr key={order.order_id}>
                          <td>
                            <strong className="customer-overview-order-id">
                              {order.order_id}
                            </strong>
                          </td>

                          <td>
                            <span className="customer-overview-destination">
                              <MapPin size={14} />
                              {order.city_or_district || "Not available"}
                            </span>
                          </td>

                          <td>{formatDate(order.order_date)}</td>

                          <td>
                            <span className="customer-overview-priority">
                              {order.priority || "NORMAL"}
                            </span>
                          </td>

                          <td>
                            {order.weight_kg != null
                              ? `${order.weight_kg} kg`
                              : "—"}
                          </td>

                          <td>
                            <span
                              className={`customer-overview-status ${statusClass}`}
                            >
                              {formatStatus(order.status)}
                            </span>
                          </td>

                          <td>
                            <Link
                              to={`/customer/orders/${encodeURIComponent(
                                String(order.order_id)
                              )}`}
                              className="customer-overview-details-link"
                            >
                              View
                              <ArrowRight size={14} />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="customer-overview-table-footer">
                <span>
                  Showing {recentOrders.length} of {orders.length} orders
                </span>

                <Link to="/customer/orders">
                  Open all orders
                  <ArrowRight size={15} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="customer-overview-quick-section">
        <div className="customer-overview-section-heading">
          <div>
            <span className="customer-overview-section-label">
              QUICK NAVIGATION
            </span>
            <h2>Explore Your Workspace</h2>
            <p>Everything you need to manage your deliveries.</p>
          </div>
        </div>

        <div className="customer-overview-quick-grid">
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                to={item.to}
                className="customer-overview-quick-card"
              >
                <div className={`customer-overview-quick-icon ${item.color}`}>
                  <Icon size={21} />
                </div>

                <div className="customer-overview-quick-content">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>

                <ArrowRight
                  size={17}
                  className="customer-overview-quick-arrow"
                />
              </Link>
            );
          })}
        </div>
      </section>

      <footer className="customer-overview-footer">
        <div className="customer-overview-footer-message">
          <ShoppingBag size={17} />
          <span>Your deliveries, organized in one place.</span>
        </div>

        <Link to="/customer/support">
          Need help?
          <Headphones size={16} />
        </Link>

        <Link
          to="/customer/notifications"
          className="customer-overview-footer-link"
        >
          <Bell size={16} />
          Updates
        </Link>

        <Link
          to="/customer/history"
          className="customer-overview-footer-link"
        >
          <ReceiptText size={16} />
          History
        </Link>
      </footer>
    </main>
  );
}

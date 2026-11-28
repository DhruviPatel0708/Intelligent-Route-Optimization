import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  MapPin,
  Package,
  Truck,
  Clock3,
  CalendarDays,
  Weight,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import DashboardLayout from "../../components/DashboardLayout";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";

import { getOrder } from "../../services/orderService";
import type { Order } from "../../types/order";

export default function CustomerOrderDetailsPage() {
  const { orderId = "" } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setOrder(await getOrder(orderId));
    } catch (err: any) {
      setOrder(null);
      setError(
        err?.response?.status === 404
          ? "This order is unavailable or does not belong to your account."
          : err?.response?.data?.detail ||
              "Unable to load order details."
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingState message="Loading order details..." />
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Order details unavailable"
          message={error}
          onRetry={() => void loadOrder()}
        />
      </DashboardLayout>
    );
  }

  if (!order) {
    return (
      <DashboardLayout>
        <EmptyState
          title="Order not found"
          message="Return to My Orders and select one of your orders."
          action={
            <button
              className="dashboard-primary-button"
              onClick={() => navigate("/customer/orders")}
            >
              My Orders
            </button>
          }
        />
      </DashboardLayout>
    );
  }

  const statusText = order.status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());

  return (
    <DashboardLayout>
      <button
        type="button"
        className="back-button"
        onClick={() => navigate("/customer/orders")}
      >
        <ArrowLeft size={16} />
        Back to orders
      </button>

      <section className="dashboard-page-header tracking-page-header">
        <div>
          <span className="dashboard-eyebrow">ORDER DETAILS</span>
          <h1>{order.order_id}</h1>
          <p>
            Review your order information and delivery status.
          </p>
        </div>

        <StatusBadge status={order.status} />
      </section>

      <section className="dashboard-stat-grid">
        <article className="stat-card">
          <div className="stat-card-icon">
            <Package size={21} />
          </div>
          <div>
            <span>Order ID</span>
            <strong>{order.order_id}</strong>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-card-icon">
            <Weight size={21} />
          </div>
          <div>
            <span>Package weight</span>
            <strong>{order.weight_kg} kg</strong>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-card-icon">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Order date</span>
            <strong>{order.order_date || "Not available"}</strong>
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-card-icon">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Delivery window</span>
            <strong>
              {order.time_window_start || "—"} –{" "}
              {order.time_window_end || "—"}
            </strong>
          </div>
        </article>
      </section>

      <section className="dashboard-content-card">
        <div className="section-heading">
          <div>
            <h2>Delivery destination</h2>
            <p>
              Address and package instructions saved with this order.
            </p>
          </div>
        </div>

        <div className="order-detail-grid">
          <div>
            <MapPin size={18} />
            <div>
              <strong>Delivery address</strong>
              <p>{order.address}</p>
              <p>
                {order.city_or_district}, {order.state}{" "}
                {order.pincode}
              </p>
            </div>
          </div>

          <div>
            <Package size={18} />
            <div>
              <strong>Priority</strong>
              <p>{order.priority}</p>
              <strong>Special handling</strong>
              <p>{order.special_handling || "None specified"}</p>
            </div>
          </div>

          <div>
            <Truck size={18} />
            <div>
              <strong>Delivery status</strong>
              <p>{statusText}</p>
              <strong>Delivery attempts</strong>
              <p>{order.delivery_attempts}</p>
            </div>
          </div>
        </div>

        <div className="section-heading order-detail-actions">
          <div>
            <h2>Track this order</h2>
            <p>
              Live vehicle location and ETA are shown only when the
              backend provides them.
            </p>
          </div>

          <Link
            to={`/customer/tracking/${encodeURIComponent(order.order_id)}`}
            className="dashboard-primary-button"
          >
            Track order <Truck size={16} />
          </Link>
        </div>
      </section>
    </DashboardLayout>
  );
}
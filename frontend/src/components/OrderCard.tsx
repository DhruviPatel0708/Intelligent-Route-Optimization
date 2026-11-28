
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Package,
  Weight,
  UserRound,
} from "lucide-react";

import type { Order } from "../types/order";
import StatusBadge from "./StatusBadge";

interface OrderCardProps {
  order: Order;
  onView?: () => void;
  onClick?: () => void;
}

function priorityClass(priority: string) {
  switch (priority.toUpperCase()) {
    case "HIGH":
    case "URGENT":
      return "order-priority-high";
    case "LOW":
      return "order-priority-low";
    default:
      return "order-priority-normal";
  }
}

export default function OrderCard({
  order,
  onView,
  onClick,
}: OrderCardProps) {
  const priority = String(order.priority || "NORMAL");
  const address = String(order.address || "Address not available");
  const destination = [
    order.city_or_district,
    order.state,
  ]
    .filter(Boolean)
    .join(", ");

  const weight =
    order.weight_kg != null && Number.isFinite(Number(order.weight_kg))
      ? `${Number(order.weight_kg).toFixed(1)} kg`
      : "Not available";

  const deliveryWindow =
    order.time_window_start && order.time_window_end
      ? `${order.time_window_start} – ${order.time_window_end}`
      : "Not available";

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (
      onClick &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <article
      className={`data-card order-card ${
        onClick ? "order-card-clickable" : ""
      }`}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="order-card-top">
        <div className="order-card-reference">
          <span className="order-card-reference-icon">
            <Package size={19} />
          </span>

          <div>
            <span className="order-card-label">ORDER REFERENCE</span>
            <h3>{order.order_id}</h3>
          </div>
        </div>

        <StatusBadge status={order.status} />
      </div>

      <div className="order-card-destination">
        <span className="order-detail-icon">
          <MapPin size={19} />
        </span>

        <div className="order-card-destination-copy">
          <span className="order-detail-label">DELIVERY DESTINATION</span>
          <strong>{address}</strong>
          <span className="order-detail-secondary">
            {destination || "Location not available"}
          </span>
        </div>
      </div>

      <div className="order-card-customer">
        <UserRound size={17} />
        <span>{order.customer_name || "Customer not available"}</span>
      </div>

      <div className="order-card-info-grid">
        <div className="order-info-tile">
          <span className="order-info-icon order-info-weight">
            <Weight size={17} />
          </span>
          <div>
            <span className="order-detail-label">PACKAGE WEIGHT</span>
            <strong>{weight}</strong>
          </div>
        </div>

        <div className="order-info-tile">
          <span className="order-info-icon order-info-time">
            <CalendarDays size={17} />
          </span>
          <div>
            <span className="order-detail-label">DELIVERY WINDOW</span>
            <strong>{deliveryWindow}</strong>
          </div>
        </div>
      </div>

      <div className="order-card-footer">
        <div className="order-priority-group">
          <span className="order-detail-label">PRIORITY</span>
          <span className={`order-priority-badge ${priorityClass(priority)}`}>
            <span className="order-priority-dot" />
            {priority}
          </span>
        </div>

        {onView && (
          <button
            type="button"
            className="card-outline-button"
            onClick={(event) => {
              event.stopPropagation();
              onView();
            }}
          >
            View order details
            <ArrowRight size={17} />
          </button>
        )}
      </div>
    </article>
  );
}

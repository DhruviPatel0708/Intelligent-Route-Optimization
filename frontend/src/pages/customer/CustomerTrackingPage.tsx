
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  Navigation,
  Package,
  PackageCheck,
  Route,
  Truck,
  RefreshCw,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import DashboardLayout from "../../components/DashboardLayout";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import EmptyState from "../../components/EmptyState";
import StatusBadge from "../../components/StatusBadge";
import MapView from "../../components/MapView";

import { getOrders } from "../../services/orderService";
import {
  getCustomerTracking,
  type CustomerTrackingResponse,
} from "../../services/customerTrackingService";

import type { Order } from "../../types/order";
import type { MapPoint } from "../../types/map";

import "leaflet/dist/leaflet.css";
import "../../styles/customer-tracking.css";

function formatDate(value?: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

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

/**
 * Returns the active delivery timeline index.
 *
 * 0 = Order placed completed, Vehicle assigned active
 * 1 = Vehicle assigned completed, Out for delivery active
 * 2 = Out for delivery completed, Delivered active
 * 4 = All stages completed
 * -1 = Unsupported status
 */
function getStatusIndex(status: string) {
  const normalized = status?.toUpperCase();

  if (normalized === "DELIVERED") return 4;

  if (
    normalized === "OUT_FOR_DELIVERY" ||
    normalized === "IN_TRANSIT" ||
    normalized === "DISPATCHED"
  ) {
    return 3;
  }

  if (normalized === "ASSIGNED") return 2;

  if (normalized === "PENDING") return 1;

  return -1;
}

function getSelectedOrder(orders: Order[]) {
  return (
    orders.find((order) =>
      ["IN_TRANSIT", "DISPATCHED", "OUT_FOR_DELIVERY"].includes(
        order.status?.toUpperCase()
      )
    ) ??
    orders.find(
      (order) =>
        !["DELIVERED", "CANCELLED", "FAILED"].includes(
          order.status?.toUpperCase()
        )
    ) ??
    null
  );
}

export default function CustomerTrackingPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [tracking, setTracking] =
    useState<CustomerTrackingResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTracking = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      let selectedOrderId = orderId;

      if (!selectedOrderId) {
        const customerOrders = await getOrders();
        const selectedOrder = getSelectedOrder(customerOrders);

        if (!selectedOrder) {
          setTracking(null);
          return;
        }

        selectedOrderId = selectedOrder.order_id;
      }

      const result = await getCustomerTracking(selectedOrderId);

      setTracking(result);
    } catch (err) {
      console.error("Customer tracking error:", err);

      setTracking(null);
      setError(
        "Unable to load tracking information. Please check your order and try again."
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void loadTracking();
  }, [loadTracking]);

  const mapPoints = useMemo<MapPoint[]>(() => {
    if (!tracking) return [];

    const points: MapPoint[] = [];

    const vehicle = tracking.vehicle;
    const route = tracking.route;
    const targetSequence = route?.target_stop?.sequence;

    if (
      vehicle?.location_available &&
      vehicle.current_latitude != null &&
      vehicle.current_longitude != null
    ) {
      points.push({
        id: "customer-tracking-vehicle",
        latitude: vehicle.current_latitude,
        longitude: vehicle.current_longitude,
        title: "Latest stored vehicle location",
        label: "Vehicle",
        type: "CURRENT",
        sequence: 0,
      });
    }

    const remainingStops = [...(route?.stops ?? [])]
      .filter(
        (stop) =>
          targetSequence == null || stop.sequence >= targetSequence
      )
      .sort((a, b) => a.sequence - b.sequence);

    remainingStops.forEach((stop) => {
      const isDestination =
        stop.order_id === tracking.order.order_id;

      points.push({
        id: `route-stop-${stop.sequence}-${stop.order_id}`,
        latitude: stop.latitude,
        longitude: stop.longitude,
        title: isDestination
          ? "Your delivery destination"
          : `Route stop ${stop.sequence}`,
        label: isDestination ? "Your order" : `Stop ${stop.sequence}`,
        type: isDestination ? "ORDER" : "STOP",
        sequence: stop.sequence,
      });
    });

    const hasDestination = points.some(
      (point) => point.type === "ORDER"
    );

    if (!hasDestination) {
      points.push({
        id: `destination-${tracking.order.order_id}`,
        latitude: tracking.destination.latitude,
        longitude: tracking.destination.longitude,
        title: "Your delivery destination",
        label: "Destination",
        type: "ORDER",
        sequence: 999999,
      });
    }

    return points;
  }, [tracking]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="customer-tracking-state">
          <LoadingState message="Loading delivery tracking..." />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="customer-tracking-state">
          <ErrorState
            message={error}
            onRetry={() => void loadTracking()}
          />
        </div>
      </DashboardLayout>
    );
  }

  if (!tracking) {
    return (
      <DashboardLayout>
        <div className="customer-tracking-page">
          <button
            type="button"
            className="customer-tracking-back"
            onClick={() => navigate("/customer/orders")}
          >
            <ArrowLeft size={17} />
            Back to orders
          </button>

          <div className="customer-tracking-empty">
            <EmptyState
              icon={<PackageCheck size={24} />}
              title="No delivery selected"
              message="Select an order from My Orders to view its delivery details."
              action={
                <button
                  type="button"
                  className="customer-tracking-primary-button"
                  onClick={() => navigate("/customer/orders")}
                >
                  View my orders
                </button>
              }
            />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const { order, route, vehicle, destination } = tracking;

  const hasVehicleLocation =
    vehicle?.location_available === true &&
    vehicle.current_latitude != null &&
    vehicle.current_longitude != null;

  const plannedArrival = route?.target_stop?.arrival_time;

  const currentStep = getStatusIndex(order.status);

  const steps = [
    {
      title: "Order placed",
      description: "Your order has been registered.",
    },
    {
      title: "Vehicle assigned",
      description: "A delivery vehicle has been assigned.",
    },
    {
      title: "Out for delivery",
      description: "Your package is on its way.",
    },
    {
      title: "Delivered",
      description: "Your package has reached its destination.",
    },
  ];

  const mapCenter: [number, number] = hasVehicleLocation
    ? [
        vehicle.current_latitude!,
        vehicle.current_longitude!,
      ]
    : [
        destination.latitude,
        destination.longitude,
      ];

  const canDrawRoadRoute = mapPoints.length >= 2;

  return (
    <DashboardLayout>
      <main className="customer-tracking-page">
        <button
          type="button"
          className="customer-tracking-back"
          onClick={() => navigate("/customer/orders")}
        >
          <ArrowLeft size={17} />
          Back to orders
        </button>

        <section className="customer-tracking-header">
          <div>
            <span className="customer-tracking-eyebrow">
              DELIVERY MANAGEMENT
            </span>

            <h1>Track Your Delivery</h1>

            <p>
              Follow your order status, saved route and available vehicle location.
            </p>
          </div>

          <button
            type="button"
            className="customer-tracking-refresh"
            onClick={() => void loadTracking()}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </section>

        <section className="customer-tracking-order-banner">
          <div className="customer-tracking-order-icon">
            <Package size={25} />
          </div>

          <div className="customer-tracking-order-info">
            <span>ORDER ID</span>
            <h2>{order.order_id}</h2>
            <p>
              Destination: {order.city_or_district || "Not available"}
            </p>
          </div>

          <div className="customer-tracking-order-status">
            <span>Current status</span>
            <StatusBadge status={order.status} />
          </div>
        </section>

        <section className="customer-tracking-summary">
          <article className="customer-tracking-summary-card">
            <div className="customer-tracking-summary-icon green">
              <CalendarDays size={21} />
            </div>

            <div>
              <span>Order date</span>
              <strong>{formatDate(order.order_date)}</strong>
            </div>
          </article>

          <article className="customer-tracking-summary-card">
            <div className="customer-tracking-summary-icon orange">
              <Clock3 size={21} />
            </div>

            <div>
              <span>Requested delivery window</span>
              <strong>
                {order.time_window_start} – {order.time_window_end}
              </strong>
            </div>
          </article>

          <article className="customer-tracking-summary-card">
            <div className="customer-tracking-summary-icon blue">
              <Navigation size={21} />
            </div>

            <div>
              <span>Planned stop arrival</span>
              <strong>
                {plannedArrival || "Not available"}
              </strong>
            </div>
          </article>

          <article className="customer-tracking-summary-card">
            <div className="customer-tracking-summary-icon purple">
              <Route size={21} />
            </div>

            <div>
              <span>Remaining distance</span>
              <strong>Not calculated</strong>
            </div>
          </article>
        </section>

        <section className="customer-tracking-main-grid">
          <article className="customer-tracking-panel customer-tracking-map-panel">
            <div className="customer-tracking-panel-heading">
              <div>
                <span>DELIVERY LOCATION</span>
                <h2>Saved delivery route</h2>
                <p>
                  Map based on saved route stops and available vehicle coordinates.
                </p>
              </div>
            </div>

            <div className="customer-tracking-map customer-tracking-real-map">
              <MapView
                points={mapPoints}
                center={mapCenter}
                zoom={12}
                height="360px"
                fitPoints
                showRoadRoute={canDrawRoadRoute}
              />
            </div>

            <div className="customer-tracking-map-footer">
              <MapPin size={16} />

              <span>
                {destination.address},{" "}
                {destination.city_or_district},{" "}
                {destination.state} - {destination.pincode}
              </span>
            </div>

            {!route && (
              <div className="customer-tracking-map-notice customer-tracking-map-notice-static">
                <MapPin size={18} />

                <div>
                  <strong>Route not assigned yet</strong>
                  <span>
                    Your delivery destination is shown on the map.
                    The saved vehicle route will appear after route assignment.
                  </span>
                </div>
              </div>
            )}

            {route && !hasVehicleLocation && (
              <div className="customer-tracking-map-notice customer-tracking-map-notice-static">
                <Truck size={18} />

                <div>
                  <strong>Vehicle location unavailable</strong>
                  <span>
                    The saved route is available, but vehicle coordinates
                    have not been stored yet.
                  </span>
                </div>
              </div>
            )}
          </article>

          <div className="customer-tracking-side-column">
            <article className="customer-tracking-panel">
              <div className="customer-tracking-panel-heading">
                <div>
                  <span>ORDER INFORMATION</span>
                  <h2>Delivery details</h2>
                </div>
              </div>

              <div className="customer-tracking-detail-list">
                <div>
                  <span>Customer</span>
                  <strong>{order.customer_name || "Not available"}</strong>
                </div>

                <div>
                  <span>Delivery address</span>
                  <strong>{order.address || "Not available"}</strong>
                </div>

                <div>
                  <span>District</span>
                  <strong>
                    {order.city_or_district || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Package weight</span>
                  <strong>{order.weight_kg} kg</strong>
                </div>

                <div>
                  <span>Priority</span>
                  <strong>{order.priority}</strong>
                </div>

                <div>
                  <span>Delivery attempts</span>
                  <strong>{order.delivery_attempts}</strong>
                </div>
              </div>
            </article>

            <article className="customer-tracking-panel">
              <div className="customer-tracking-panel-heading">
                <div>
                  <span>TRACKING INFORMATION</span>
                  <h2>Route details</h2>
                </div>
              </div>

              <div className="customer-tracking-metrics">
                <div>
                  <Clock3 size={18} />
                  <span>Planned arrival</span>
                  <strong>{plannedArrival || "Not available"}</strong>
                </div>

                <div>
                  <Route size={18} />
                  <span>Route status</span>
                  <strong>
                    {route ? formatStatus(route.status) : "Not assigned"}
                  </strong>
                </div>

                <div>
                  <Truck size={18} />
                  <span>Vehicle ID</span>
                  <strong>
                    {vehicle?.vehicle_id || "Not assigned"}
                  </strong>
                </div>

                <div>
                  <MapPin size={18} />
                  <span>Remaining time</span>
                  <strong>Not calculated</strong>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="customer-tracking-panel customer-tracking-timeline-panel">
          <div className="customer-tracking-panel-heading">
            <div>
              <span>DELIVERY JOURNEY</span>
              <h2>Order progress</h2>
              <p>Follow the stages of your delivery.</p>
            </div>
          </div>

          {currentStep === -1 ? (
            <div className="customer-tracking-status-notice">
              Current status: {formatStatus(order.status)}.
              Detailed progress is not available for this status.
            </div>
          ) : (
            <div className="customer-tracking-timeline">
              {steps.map((step, index) => {
                const completed = index < currentStep;
                const active = index === currentStep;
                const future = index > currentStep;

                return (
                  <div
                    key={step.title}
                    className={`customer-tracking-timeline-step ${
                      completed ? "completed" : ""
                    } ${active ? "active" : ""} ${future ? "future" : ""}`}
                  >
                    <div className="customer-tracking-timeline-marker">
                      <span>{index + 1}</span>
                    </div>

                    <div className="customer-tracking-timeline-text">
                      <strong>{step.title}</strong>
                      <span>{step.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="customer-tracking-panel customer-tracking-vehicle-panel">
          <div className="customer-tracking-panel-heading">
            <div>
              <span>VEHICLE INFORMATION</span>
              <h2>Available vehicle location</h2>
            </div>
          </div>

          {hasVehicleLocation ? (
            <div className="customer-tracking-vehicle-info">
              <div className="customer-tracking-vehicle-icon">
                <Truck size={24} />
              </div>

              <div>
                <strong>
                  {vehicle.vehicle_number || vehicle.vehicle_id}
                </strong>

                <span>
                  {vehicle.location_label}. Coordinates:{" "}
                  {vehicle.current_latitude}, {vehicle.current_longitude}
                </span>

                <span>
                  This is the latest location stored in the system.
                  Its update time is not available.
                </span>
              </div>
            </div>
          ) : (
            <div className="customer-tracking-unavailable">
              <div className="customer-tracking-vehicle-icon">
                <Truck size={24} />
              </div>

              <div>
                <strong>Vehicle location unavailable</strong>

                <span>
                  Vehicle coordinates have not been stored or are not
                  available for this order.
                </span>
              </div>
            </div>
          )}
        </section>
      </main>
    </DashboardLayout>
  );
}

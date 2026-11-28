
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import type { AxiosError } from "axios";

import { createOrder } from "../../services/orderService";
import type { Priority } from "../../types/order";

import "../../styles/customer-new-order.css";

interface ApiErrorResponse {
  detail?: string | Array<{ msg?: string }>;
  message?: string;
}

interface OrderFormData {
  customer_name: string;
  address: string;
  city_or_district: string;
  state: string;
  pincode: string;
  latitude: string;
  longitude: string;
  weight_kg: string;
  priority: Priority;
  order_date: string;
  time_window_start: string;
  time_window_end: string;
  service_time_min: string;
  special_handling: string;
}

function getToday(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(
    Math.random() * 10000
  )}`;
}

function getErrorMessage(error: unknown): string {
  const axiosError = error as AxiosError<ApiErrorResponse>;
  const detail = axiosError.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || "Invalid input").join(", ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return (
    axiosError.response?.data?.message ||
    axiosError.message ||
    "Unable to create your order. Please try again."
  );
}

export default function CustomerNewOrderPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<OrderFormData>({
    customer_name: "",
    address: "",
    city_or_district: "",
    state: "Gujarat",
    pincode: "",
    latitude: "",
    longitude: "",
    weight_kg: "",
    priority: "NORMAL",
    order_date: getToday(),
    time_window_start: "09:00",
    time_window_end: "18:00",
    service_time_min: "15",
    special_handling: "NONE",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(formData.pincode)) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }

    const latitude = Number(formData.latitude);
    const longitude = Number(formData.longitude);
    const weight = Number(formData.weight_kg);
    const serviceTime = Number(formData.service_time_min);

    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90
    ) {
      setError("Please enter a valid latitude between -90 and 90.");
      return;
    }

    if (
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      setError("Please enter a valid longitude between -180 and 180.");
      return;
    }

    if (!Number.isFinite(weight) || weight <= 0) {
      setError("Please enter a weight greater than zero.");
      return;
    }

    if (
      !Number.isInteger(serviceTime) ||
      serviceTime <= 0
    ) {
      setError("Service time must be a positive whole number.");
      return;
    }

    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      !timePattern.test(formData.time_window_start) ||
      !timePattern.test(formData.time_window_end)
    ) {
      setError("Please enter valid delivery times.");
      return;
    }

    if (
      formData.time_window_start >= formData.time_window_end
    ) {
      setError("End time must be later than start time.");
      return;
    }

    try {
      setLoading(true);

      const orderId = generateId("ORD");

      await createOrder({
        order_id: orderId,
        location_id: generateId("LOC"),
        customer_name: formData.customer_name.trim(),
        address: formData.address.trim(),
        city_or_district: formData.city_or_district.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode,
        latitude,
        longitude,
        weight_kg: weight,
        priority: formData.priority,

        // Send time in HH:MM format as required by the backend.
        time_window_start: formData.time_window_start,
        time_window_end: formData.time_window_end,

        service_time_min: serviceTime,
        special_handling: formData.special_handling,

        // Keep the order date as a separate ISO datetime field.
        order_date: new Date(
          `${formData.order_date}T00:00:00`
        ).toISOString(),
      });

      navigate("/customer/orders", {
        replace: true,
        state: {
          successMessage: `Order ${orderId} has been placed successfully.`,
        },
      });
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="customer-new-order-page">
      <div className="new-order-header">
        <div>
          <span className="new-order-eyebrow">CUSTOMER PORTAL</span>
          <h1>Place a New Order</h1>
          <p>
            Enter your delivery details below to create a new order.
          </p>
        </div>
      </div>

      <form className="new-order-form" onSubmit={handleSubmit}>
        <section className="new-order-section">
          <h2>Customer Information</h2>
          <p className="new-order-section-description">
            Provide the customer and delivery address details.
          </p>

          <div className="new-order-grid">
            <div className="new-order-field">
              <label htmlFor="customer_name">Customer Name</label>
              <input
                id="customer_name"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="new-order-field">
              <label htmlFor="pincode">Pincode</label>
              <input
                id="pincode"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                placeholder="6-digit pincode"
                maxLength={6}
                inputMode="numeric"
                required
              />
            </div>

            <div className="new-order-field new-order-full">
              <label htmlFor="address">Delivery Address</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your complete delivery address"
                rows={3}
                required
              />
            </div>

            <div className="new-order-field">
              <label htmlFor="city_or_district">City / District</label>
              <input
                id="city_or_district"
                name="city_or_district"
                value={formData.city_or_district}
                onChange={handleChange}
                placeholder="Enter city or district"
                required
              />
            </div>

            <div className="new-order-field">
              <label htmlFor="state">State</label>
              <input
                id="state"
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </section>

        <section className="new-order-section">
          <h2>Delivery Location</h2>
          <p className="new-order-section-description">
            Enter the coordinates of the delivery location.
          </p>

          <div className="new-order-grid">
            <div className="new-order-field">
              <label htmlFor="latitude">Latitude</label>
              <input
                id="latitude"
                name="latitude"
                type="number"
                step="any"
                value={formData.latitude}
                onChange={handleChange}
                placeholder="Example: 23.2156"
                required
              />
            </div>

            <div className="new-order-field">
              <label htmlFor="longitude">Longitude</label>
              <input
                id="longitude"
                name="longitude"
                type="number"
                step="any"
                value={formData.longitude}
                onChange={handleChange}
                placeholder="Example: 72.6369"
                required
              />
            </div>
          </div>
        </section>

        <section className="new-order-section">
          <h2>Order Details</h2>
          <p className="new-order-section-description">
            Specify the package weight and delivery priority.
          </p>

          <div className="new-order-grid">
            <div className="new-order-field">
              <label htmlFor="weight_kg">Package Weight (kg)</label>
              <input
                id="weight_kg"
                name="weight_kg"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.weight_kg}
                onChange={handleChange}
                placeholder="Enter weight in kg"
                required
              />
            </div>

            <div className="new-order-field">
              <label htmlFor="priority">Delivery Priority</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div className="new-order-field">
              <label htmlFor="order_date">Order Date</label>
              <input
                id="order_date"
                name="order_date"
                type="date"
                min={getToday()}
                value={formData.order_date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="new-order-field">
              <label htmlFor="service_time_min">
                Service Time (minutes)
              </label>
              <input
                id="service_time_min"
                name="service_time_min"
                type="number"
                min="1"
                step="1"
                value={formData.service_time_min}
                onChange={handleChange}
                required
              />
            </div>

            <div className="new-order-field">
              <label htmlFor="time_window_start">
                Delivery Window Starts
              </label>
              <input
                id="time_window_start"
                name="time_window_start"
                type="time"
                value={formData.time_window_start}
                onChange={handleChange}
                required
              />
            </div>

            <div className="new-order-field">
              <label htmlFor="time_window_end">
                Delivery Window Ends
              </label>
              <input
                id="time_window_end"
                name="time_window_end"
                type="time"
                value={formData.time_window_end}
                onChange={handleChange}
                required
              />
            </div>

            <div className="new-order-field">
              <label htmlFor="special_handling">
                Special Handling
              </label>
              <select
                id="special_handling"
                name="special_handling"
                value={formData.special_handling}
                onChange={handleChange}
              >
                <option value="NONE">None</option>
                <option value="FRAGILE">Fragile</option>
                <option value="PERISHABLE">Perishable</option>
                <option value="HEAVY">Heavy</option>
              </select>
            </div>
          </div>
        </section>

        {error && (
          <div className="new-order-error" role="alert">
            {error}
          </div>
        )}

        <div className="new-order-actions">
          <button
            type="button"
            className="new-order-cancel"
            onClick={() => navigate("/customer/dashboard")}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="new-order-submit"
            disabled={loading}
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>
        </div>
      </form>
    </div>
  );
}

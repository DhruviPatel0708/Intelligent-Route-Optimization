import { useLocation } from "react-router-dom";
import {
  Route,
  Clock,
  Truck,
  CalendarClock,
  History,
  Headphones,
  ReceiptText,
  MapPin,
} from "lucide-react";

import "../../styles/customer-dashboard.css";

const sections: Record<
  string,
  { title: string; description: string; icon: typeof Route }
> = {
  routes: {
    title: "Route Details",
    description: "View route information for your deliveries.",
    icon: Route,
  },
  eta: {
    title: "Estimated Delivery",
    description: "Check estimated delivery information for your orders.",
    icon: CalendarClock,
  },
  vehicle: {
    title: "Vehicle & Driver Details",
    description: "View the assigned vehicle and driver information when available.",
    icon: Truck,
  },
  timeline: {
    title: "Delivery Timeline",
    description: "Follow the stages of your delivery.",
    icon: Clock,
  },
  support: {
    title: "Help & Support",
    description: "Find help with your orders and deliveries.",
    icon: Headphones,
  },
  history: {
    title: "Order History & Receipts",
    description: "Review your past orders and available receipt information.",
    icon: ReceiptText,
  },
};

export default function CustomerSectionPage() {
  const location = useLocation();
  const key = location.pathname.split("/").filter(Boolean).pop() || "";
  const section = sections[key] ?? {
    title: "Delivery Information",
    description: "View information about your deliveries.",
    icon: MapPin,
  };

  const Icon = section.icon;

  return (
    <main className="customer-dashboard">
      <section className="cd-panel" style={{ padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              background: "#eaf2ff",
              color: "#3569bd",
              borderRadius: 14,
              padding: 14,
            }}
          >
            <Icon size={28} />
          </div>

          <div>
            <p className="cd-eyebrow">CUSTOMER WORKSPACE</p>
            <h1 style={{ margin: "6px 0" }}>{section.title}</h1>
            <p>{section.description}</p>
          </div>
        </div>

        <div
          style={{
            marginTop: 28,
            padding: 20,
            borderRadius: 12,
            background: "#f7f9fc",
          }}
        >
          <strong>Information will appear here</strong>
          <p>
            This page is connected to the customer navigation. Live delivery
            details will require the relevant backend endpoint and data.
          </p>
        </div>
      </section>
    </main>
  );
}


import {
  Mail,
  PackageCheck,
  Search,
  UserRound,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import DashboardLayout from "../../components/DashboardLayout";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";

import { getOrders } from "../../services/orderService";

import type { Order } from "../../types/order";

import "./admin-customers.css";

interface CustomerRecord {
  name: string;
  orderCount: number;
  activeOrders: number;
  deliveredOrders: number;
  locations: string[];
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const orders = await getOrders();

      const customerMap = new Map<string, Order[]>();

      orders.forEach((order) => {
        const key = order.customer_name.trim().toLowerCase();

        const existing = customerMap.get(key) ?? [];

        existing.push(order);
        customerMap.set(key, existing);
      });

      const result = Array.from(customerMap.values()).map(
        (customerOrders) => ({
          name: customerOrders[0].customer_name,

          orderCount: customerOrders.length,

          activeOrders: customerOrders.filter(
            (order) =>
              order.status !== "DELIVERED" &&
              order.status !== "CANCELLED"
          ).length,

          deliveredOrders: customerOrders.filter(
            (order) => order.status === "DELIVERED"
          ).length,

          locations: Array.from(
            new Set(
              customerOrders.map(
                (order) => order.city_or_district
              )
            )
          ),
        })
      );

      setCustomers(result);
    } catch (err) {
      console.error("Admin customers error:", err);
      setError("Unable to load customer information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return customers;
    }

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) ||
        customer.locations.some((location) =>
          location.toLowerCase().includes(query)
        )
    );
  }, [customers, search]);

  return (
    <DashboardLayout>
      <div className="admin-customers-page">
        {/* PAGE HEADER */}
        <section className="dashboard-page-header admin-customers-header">
          <div className="admin-customers-heading-content">
            <span className="dashboard-eyebrow">
              USER MANAGEMENT
            </span>

            <h1>Customers</h1>

            <p>
              Review customer activity, order statistics and
              delivery locations using existing order records.
            </p>
          </div>

          <div className="admin-customers-header-count">
            <div className="admin-customers-header-icon">
              <UserRound size={21} />
            </div>

            <div>
              <span>Total Customers</span>
              <strong>{customers.length}</strong>
            </div>
          </div>
        </section>

        {/* SEARCH TOOLBAR */}
        <section className="admin-customers-toolbar">
          <div className="admin-customers-toolbar-heading">
            <div>
              <h2>Customer Directory</h2>
              <p>Search customers by name or delivery location.</p>
            </div>

            <span className="admin-customers-result-count">
              {filteredCustomers.length}{" "}
              {filteredCustomers.length === 1
                ? "customer"
                : "customers"}
            </span>
          </div>

          <div className="admin-customers-search">
            <Search size={17} />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer or location..."
              aria-label="Search customers by name or location"
            />
          </div>
        </section>

        {/* CUSTOMER CONTENT */}
        {loading ? (
          <LoadingState message="Loading customers..." />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={loadCustomers}
          />
        ) : filteredCustomers.length === 0 ? (
          <div className="admin-customers-empty">
            <EmptyState
              icon={<UserRound size={22} />}
              title="No customers found"
              message="Customer information will appear when orders are available."
            />
          </div>
        ) : (
          <section className="admin-customer-grid">
            {filteredCustomers.map((customer) => (
              <article
                className="admin-customer-card"
                key={customer.name}
              >
                {/* CUSTOMER CARD HEADER */}
                <div className="admin-customer-header">
                  <div className="admin-customer-avatar">
                    <UserRound size={20} />
                  </div>

                  <div className="admin-customer-identity">
                    <span className="admin-customer-label">
                      CUSTOMER
                    </span>

                    <h3 title={customer.name}>
                      {customer.name}
                    </h3>
                  </div>
                </div>

                {/* CUSTOMER STATISTICS */}
                <div className="admin-customer-stat-row">
                  <div className="admin-customer-stat">
                    <div className="admin-customer-stat-icon">
                      <PackageCheck size={16} />
                    </div>

                    <span>Orders</span>

                    <strong>{customer.orderCount}</strong>
                  </div>

                  <div className="admin-customer-stat">
                    <div className="admin-customer-stat-icon active">
                      <PackageCheck size={16} />
                    </div>

                    <span>Active</span>

                    <strong>{customer.activeOrders}</strong>
                  </div>

                  <div className="admin-customer-stat">
                    <div className="admin-customer-stat-icon delivered">
                      <PackageCheck size={16} />
                    </div>

                    <span>Delivered</span>

                    <strong>{customer.deliveredOrders}</strong>
                  </div>
                </div>

                {/* CUSTOMER LOCATION */}
                <div className="admin-customer-location">
                  <div className="admin-customer-location-icon">
                    <Mail size={15} />
                  </div>

                  <div className="admin-customer-location-content">
                    <span>Delivery Location</span>

                    <strong>
                      {customer.locations.join(", ")}
                    </strong>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}

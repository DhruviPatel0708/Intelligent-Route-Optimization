import { useCallback, useEffect, useState } from "react";
import {
  Headphones,
  MessageCircle,
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Send,
  RefreshCw,
  LifeBuoy,
} from "lucide-react";

import {
  createSupportTicket,
  getMySupportTickets,
} from "../../services/supportService";

import type {
  SupportTicket,
  SupportCategory,
  SupportStatus,
} from "../../services/supportService";

import "../../styles/customer-support.css";

const faqs = [
  {
    question: "How can I track my delivery?",
    answer:
      "Open Track My Delivery from your Customer Dashboard. Select your order to view its latest delivery status and route information.",
  },
  {
    question: "How can I check my order status?",
    answer:
      "Visit My Orders to view your orders and their current statuses, including Pending, Assigned, In Transit and Delivered.",
  },
  {
    question: "What should I do if my delivery is delayed?",
    answer:
      "Check your tracking page first. If you still need assistance, submit a support ticket under Delivery Issue.",
  },
  {
    question: "How can I report an order problem?",
    answer:
      "Use the Submit a Ticket section below. Select Order Issue, describe the problem and include your order ID if applicable.",
  },
  {
    question: "How can I check my support request?",
    answer:
      "Your submitted requests appear in My Support Tickets. You can check their latest status and any response from the support team.",
  },
  {
    question: "What do the ticket statuses mean?",
    answer:
      "Open means your request is received. In Progress means it is being reviewed. Resolved means a solution has been provided. Closed means the request is finished.",
  },
];

const categoryOptions: { value: SupportCategory; label: string }[] = [
  { value: "ORDER_ISSUE", label: "Order Issue" },
  { value: "DELIVERY_ISSUE", label: "Delivery Issue" },
  { value: "PAYMENT_ISSUE", label: "Payment Issue" },
  { value: "ACCOUNT_ISSUE", label: "Account Issue" },
  { value: "TECHNICAL_ISSUE", label: "Technical Issue" },
  { value: "OTHER", label: "Other" },
];

function getStatusLabel(status: SupportStatus) {
  return status.replaceAll("_", " ");
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CustomerSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [form, setForm] = useState({
    subject: "",
    category: "ORDER_ISSUE" as SupportCategory,
    description: "",
    order_id: "",
  });

  const fetchTickets = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");
      const data = await getMySupportTickets();
      setTickets(data);
    } catch {
      setError("Unable to load your support tickets. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchTickets();
  }, [fetchTickets]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.subject.trim().length < 5) {
      setError("Please enter a subject with at least 5 characters.");
      return;
    }

    if (form.description.trim().length < 10) {
      setError("Please describe your issue using at least 10 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await createSupportTicket({
        subject: form.subject.trim(),
        category: form.category,
        description: form.description.trim(),
        order_id: form.order_id.trim() || undefined,
      });

      setForm({
        subject: "",
        category: "ORDER_ISSUE",
        description: "",
        order_id: "",
      });

      setSuccess("Your support ticket has been submitted successfully.");
      await fetchTickets(true);
    } catch (submitError: any) {
      setError(
        submitError.response?.data?.detail ||
          "Unable to submit your ticket. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openCount = tickets.filter(
    (ticket) => ticket.status === "OPEN" ||
      ticket.status === "IN_PROGRESS",
  ).length;

  const resolvedCount = tickets.filter(
    (ticket) =>
      ticket.status === "RESOLVED" ||
      ticket.status === "CLOSED",
  ).length;

  return (
    <div className="customer-support-page">
      <section className="support-hero">
        <div className="support-hero-content">
          <span className="support-eyebrow">
            <Headphones size={16} />
            CUSTOMER CARE
          </span>

          <h1>How can we help you?</h1>

          <p>
            Find answers to common questions or contact our support
            team. We are here to make your delivery experience easier.
          </p>
        </div>

        <div className="support-hero-icon">
          <LifeBuoy size={65} strokeWidth={1.4} />
        </div>
      </section>

      <section className="support-stats">
        <div className="support-stat-card">
          <span className="support-stat-icon">
            <MessageCircle size={21} />
          </span>
          <div>
            <strong>{tickets.length}</strong>
            <span>Total Tickets</span>
          </div>
        </div>

        <div className="support-stat-card">
          <span className="support-stat-icon pending">
            <Clock size={21} />
          </span>
          <div>
            <strong>{openCount}</strong>
            <span>Active Tickets</span>
          </div>
        </div>

        <div className="support-stat-card">
          <span className="support-stat-icon resolved">
            <CheckCircle2 size={21} />
          </span>
          <div>
            <strong>{resolvedCount}</strong>
            <span>Resolved Tickets</span>
          </div>
        </div>
      </section>

      {error && (
        <div className="support-alert error" role="alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="support-alert success" role="status">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <section className="support-section">
        <div className="support-section-heading">
          <div>
            <span className="support-section-kicker">QUICK ANSWERS</span>
            <h2>Frequently Asked Questions</h2>
            <p>Find answers to the most common delivery questions.</p>
          </div>
        </div>

        <div className="support-faq-list">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;

            return (
              <div
                className={`support-faq-item ${isOpen ? "expanded" : ""}`}
                key={faq.question}
              >
                <button
                  type="button"
                  className="support-faq-question"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp size={19} />
                  ) : (
                    <ChevronDown size={19} />
                  )}
                </button>

                {isOpen && (
                  <div className="support-faq-answer">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="support-section support-form-section">
        <div className="support-section-heading">
          <div>
            <span className="support-section-kicker">CONTACT SUPPORT</span>
            <h2>Submit a Support Ticket</h2>
            <p>
              Describe your issue. Our support team can review your request.
            </p>
          </div>
        </div>

        <form className="support-form" onSubmit={handleSubmit}>
          <div className="support-form-grid">
            <div className="support-field">
              <label htmlFor="support-subject">Subject *</label>
              <input
                id="support-subject"
                type="text"
                minLength={5}
                maxLength={120}
                placeholder="Briefly describe your issue"
                value={form.subject}
                onChange={(event) =>
                  setForm({ ...form, subject: event.target.value })
                }
                required
              />
            </div>

            <div className="support-field">
              <label htmlFor="support-category">Category *</label>
              <select
                id="support-category"
                value={form.category}
                onChange={(event) =>
                  setForm({
                    ...form,
                    category: event.target.value as SupportCategory,
                  })
                }
                required
              >
                {categoryOptions.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="support-field support-field-full">
              <label htmlFor="support-order">Order ID (optional)</label>
              <input
                id="support-order"
                type="text"
                maxLength={100}
                placeholder="Enter the related order ID"
                value={form.order_id}
                onChange={(event) =>
                  setForm({ ...form, order_id: event.target.value })
                }
              />
            </div>

            <div className="support-field support-field-full">
              <label htmlFor="support-description">Describe your issue *</label>
              <textarea
                id="support-description"
                rows={5}
                minLength={10}
                maxLength={2000}
                placeholder="Explain your issue in detail..."
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                required
              />
              <small>{form.description.length}/2000 characters</small>
            </div>
          </div>

          <button
            type="submit"
            className="support-submit-button"
            disabled={submitting}
          >
            <Send size={17} />
            {submitting ? "Submitting..." : "Submit Ticket"}
          </button>
        </form>
      </section>

      <section className="support-section support-ticket-section">
        <div className="support-section-heading support-ticket-heading">
          <div>
            <span className="support-section-kicker">YOUR REQUESTS</span>
            <h2>My Support Tickets</h2>
            <p>View the progress of your submitted requests.</p>
          </div>

          <button
            type="button"
            className="support-refresh-button"
            onClick={() => void fetchTickets(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "support-spinning" : ""}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="support-empty-state">
            Loading your support tickets...
          </div>
        ) : tickets.length === 0 ? (
          <div className="support-empty-state">
            <Package size={35} />
            <h3>No support tickets yet</h3>
            <p>
              If you need help, submit a ticket using the form above.
            </p>
          </div>
        ) : (
          <div className="support-ticket-list">
            {tickets.map((ticket) => (
              <article
                className="support-ticket-card"
                key={ticket.ticket_id}
              >
                <div className="support-ticket-main">
                  <div className="support-ticket-title-row">
                    <h3>{ticket.subject}</h3>
                    <span
                      className={`support-status status-${ticket.status.toLowerCase()}`}
                    >
                      {getStatusLabel(ticket.status)}
                    </span>
                  </div>

                  <div className="support-ticket-meta">
                    <span>{ticket.ticket_id}</span>
                    <span>
                      {ticket.category.replaceAll("_", " ")}
                    </span>
                    <span>{formatDate(ticket.created_at)}</span>
                  </div>

                  <p className="support-ticket-description">
                    {ticket.description}
                  </p>

                  {ticket.order_id && (
                    <p className="support-ticket-order">
                      Order ID: {ticket.order_id}
                    </p>
                  )}

                  {ticket.admin_response && (
                    <div className="support-admin-response">
                      <strong>Support Team Response</strong>
                      <p>{ticket.admin_response}</p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  MapPin,
  Phone,
  Route,
  ShieldAlert,
  ArrowUpRight,
  Activity,
  RefreshCw,
  ClipboardList,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Eye,
  Save,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

import type {
  EmergencyReport,
  EmergencyStatus,
  EmergencySeverity,
} from "../types/emergency";

import "../styles/admin-emergency.css";

const statusOptions: EmergencyStatus[] = [
  "REPORTED",
  "ACKNOWLEDGED",
  "INVESTIGATING",
  "RESOLVED",
];

const severityOptions: EmergencySeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

// Handles both normal date strings and MongoDB Extended JSON dates.
function formatDate(value: unknown): string {
  if (!value) return "Date unavailable";

  let dateValue: string | number = "";

  if (typeof value === "string" || typeof value === "number") {
    dateValue = value;
  } else if (
    typeof value === "object" &&
    value !== null &&
    "$date" in value
  ) {
    const mongoDate = (value as { $date?: unknown }).$date;

    if (
      typeof mongoDate === "string" ||
      typeof mongoDate === "number"
    ) {
      dateValue = mongoDate;
    } else {
      return "Date unavailable";
    }
  } else {
    return "Date unavailable";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getErrorMessage(error: unknown): string {
  const apiError = error as {
    response?: {
      data?: {
        detail?: string;
      };
    };
    message?: string;
  };

  return (
    apiError.response?.data?.detail ||
    apiError.message ||
    "Unable to complete the request. Please try again."
  );
}

export default function EmergencyPage() {
  const navigate = useNavigate();

  const [reports, setReports] = useState<EmergencyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState("ALL");

  const [selectedReport, setSelectedReport] =
    useState<EmergencyReport | null>(null);

  const [updatedStatus, setUpdatedStatus] =
    useState<EmergencyStatus>("ACKNOWLEDGED");

  const [adminNote, setAdminNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");

  // Fetch all emergency reports for Admin.
  const fetchReports = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get<EmergencyReport[]>(
        "/api/emergencies/admin/reports"
      );

      setReports(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  // Apply status and severity filters.
  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesStatus =
        statusFilter === "ALL" || report.status === statusFilter;

      const matchesSeverity =
        severityFilter === "ALL" ||
        report.severity === severityFilter;

      return matchesStatus && matchesSeverity;
    });
  }, [reports, statusFilter, severityFilter]);

  // Emergency statistics.
  const totalReports = reports.length;

  const activeReports = reports.filter(
    (report) => report.status !== "RESOLVED"
  ).length;

  const criticalReports = reports.filter(
    (report) =>
      report.severity === "CRITICAL" &&
      report.status !== "RESOLVED"
  ).length;

  const resolvedReports = reports.filter(
    (report) => report.status === "RESOLVED"
  ).length;

  // Open emergency details.
  function openReport(report: EmergencyReport) {
    setSelectedReport(report);
    setUpdatedStatus(report.status);
    setAdminNote(report.admin_note || "");
    setUpdateError("");
    setUpdateSuccess("");
  }

  // Update emergency report status and Admin response.
  async function handleUpdateReport() {
    if (!selectedReport || saving) return;

    setSaving(true);
    setUpdateError("");
    setUpdateSuccess("");

    try {
      const response = await api.patch<EmergencyReport>(
        `/api/emergencies/admin/reports/${selectedReport.emergency_id}`,
        {
          status: updatedStatus,
          admin_note: adminNote,
        }
      );

      const updatedReport = response.data;

      // Update the report in the list.
      setReports((previous) =>
        previous.map((report) =>
          report.emergency_id === updatedReport.emergency_id
            ? updatedReport
            : report
        )
      );

      // Update the selected report in the modal.
      setSelectedReport(updatedReport);

      // Display success message.
      setUpdateSuccess(
        "Admin response saved successfully. Emergency report updated."
      );
    } catch (err) {
      setUpdateError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="admin-emergency-page">

        {/* Page Header */}
        <div className="page-header">
          <div>
            <span className="eyebrow">OPERATIONS CENTER</span>
            <h1>Emergency Center</h1>
            <p>
              Monitor driver emergency reports and manage
              incident responses.
            </p>
          </div>

          <div className="emergency-page-status">
            <span className="emergency-status-dot" />
            Emergency Management
          </div>
        </div>

        {/* Emergency Banner */}
        <section className="emergency-banner">
          <div className="emergency-banner-icon">
            <ShieldAlert size={28} />
          </div>

          <div className="emergency-banner-content">
            <span className="emergency-banner-label">
              EMERGENCY SUPPORT
            </span>

            <h2>Emergency Report Management</h2>

            <p>
              Review reported incidents, monitor their status,
              and record administrative responses.
            </p>
          </div>
        </section>

        {/* Emergency Overview */}
        <section className="emergency-overview">
          <div className="emergency-section-heading">
            <div>
              <h2>Emergency Overview</h2>
              <p>Current emergency report statistics.</p>
            </div>

            <button
              type="button"
              className="emergency-refresh-button"
              onClick={() => void fetchReports(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={
                  refreshing ? "emergency-spinning" : ""
                }
              />

              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="emergency-stat-grid">

            <div className="emergency-stat-card">
              <div className="emergency-stat-icon total">
                <ClipboardList size={21} />
              </div>
              <span>Total Reports</span>
              <strong>{totalReports}</strong>
            </div>

            <div className="emergency-stat-card">
              <div className="emergency-stat-icon active">
                <Activity size={21} />
              </div>
              <span>Active Reports</span>
              <strong>{activeReports}</strong>
            </div>

            <div className="emergency-stat-card">
              <div className="emergency-stat-icon critical">
                <AlertTriangle size={21} />
              </div>
              <span>Critical Reports</span>
              <strong>{criticalReports}</strong>
            </div>

            <div className="emergency-stat-card">
              <div className="emergency-stat-icon resolved">
                <CheckCircle2 size={21} />
              </div>
              <span>Resolved Reports</span>
              <strong>{resolvedReports}</strong>
            </div>

          </div>
        </section>

        {/* Emergency Reports */}
        <section className="emergency-reports-section">
          <div className="emergency-section-heading">
            <div>
              <h2>Driver Emergency Reports</h2>
              <p>
                Review incidents submitted by registered drivers.
              </p>
            </div>

            <span className="emergency-resource-count">
              {filteredReports.length} Reports
            </span>
          </div>

          {/* Filters */}
          <div className="emergency-filter-bar">

            <div className="emergency-filter-group">
              <label htmlFor="emergency-status-filter">
                Filter by Status
              </label>

              <select
                id="emergency-status-filter"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="ALL">All Statuses</option>

                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div className="emergency-filter-group">
              <label htmlFor="emergency-severity-filter">
                Filter by Severity
              </label>

              <select
                id="emergency-severity-filter"
                value={severityFilter}
                onChange={(event) =>
                  setSeverityFilter(event.target.value)
                }
              >
                <option value="ALL">All Severities</option>

                {severityOptions.map((severity) => (
                  <option key={severity} value={severity}>
                    {severity}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Report Loading, Errors and List */}
          {loading ? (
            <div className="emergency-state-message">
              <RefreshCw
                size={22}
                className="emergency-spinning"
              />
              <p>Loading emergency reports...</p>
            </div>
          ) : error ? (
            <div className="emergency-state-message error">
              <AlertCircle size={24} />
              <p>{error}</p>

              <button
                type="button"
                onClick={() => void fetchReports()}
              >
                Try Again
              </button>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="emergency-state-message">
              <ClipboardList size={28} />
              <h3>No Emergency Reports Found</h3>

              <p>
                {reports.length === 0
                  ? "No emergency reports have been submitted yet."
                  : "No reports match the selected filters."}
              </p>
            </div>
          ) : (
            <div className="emergency-report-list">
              {filteredReports.map((report) => (
                <article
                  className="emergency-report-card"
                  key={report.emergency_id}
                >
                  <div className="emergency-report-main">

                    <div className="emergency-report-heading">
                      <div>
                        <span className="emergency-report-id">
                          {report.emergency_id}
                        </span>

                        <h3>
                          {report.emergency_type.replaceAll("_", " ")}
                        </h3>
                      </div>

                      <span
                        className={`emergency-severity ${report.severity.toLowerCase()}`}
                      >
                        {report.severity}
                      </span>
                    </div>

                    <div className="emergency-report-details">
                      <span>
                        <AlertCircle size={15} />
                        {report.driver_name}
                      </span>

                      <span>
                        <MapPin size={15} />
                        {report.location}
                      </span>

                      <span>
                        <Clock3 size={15} />
                        {formatDate(report.created_at)}
                      </span>
                    </div>

                    <p className="emergency-report-description">
                      {report.description}
                    </p>

                    <div className="emergency-report-footer">
                      <span
                        className={`emergency-report-status ${report.status.toLowerCase()}`}
                      >
                        {report.status.replace("_", " ")}
                      </span>

                      <button
                        type="button"
                        className="emergency-view-button"
                        onClick={() => openReport(report)}
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </div>

                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Emergency Resources */}
        <div className="emergency-section-heading">
          <div>
            <h2>Emergency Resources</h2>
            <p>Quick access to operational information.</p>
          </div>

          <span className="emergency-resource-count">
            03 Resources
          </span>
        </div>

        <div className="emergency-grid">

          {/* Current Location */}
          <div className="emergency-card">
            <div className="emergency-card-top">
              <div className="emergency-card-icon location-icon">
                <MapPin size={23} />
              </div>

              <span className="emergency-card-number">01</span>
            </div>

            <h3>Current Location</h3>

            <p>
              Open the live map to inspect available vehicle
              locations and route positions.
            </p>

            <div className="emergency-card-footer">
              <span className="emergency-card-category">
                LOCATION SERVICES
              </span>

              <button
                type="button"
                className="emergency-action-button"
                onClick={() => navigate("/map")}
              >
                Open Live Map <ArrowUpRight size={17} />
              </button>
            </div>
          </div>

          {/* Route Situation */}
          <div className="emergency-card">
            <div className="emergency-card-top">
              <div className="emergency-card-icon route-icon">
                <Route size={23} />
              </div>

              <span className="emergency-card-number">02</span>
            </div>

            <h3>Route Situation</h3>

            <p>
              Inspect active routes, delivery progress, vehicle
              assignments and delivery stops.
            </p>

            <div className="emergency-card-footer">
              <span className="emergency-card-category">
                ROUTE MONITORING
              </span>

              <button
                type="button"
                className="emergency-action-button"
                onClick={() => navigate("/admin/routes")}
              >
                Inspect Routes <ArrowUpRight size={17} />
              </button>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="emergency-card">
            <div className="emergency-card-top">
              <div className="emergency-card-icon contact-icon">
                <Phone size={23} />
              </div>

              <span className="emergency-card-number">03</span>
            </div>

            <h3>Emergency Contact</h3>

            <p>
              An official operational emergency contact has not
              yet been configured in the system.
            </p>

            <div className="emergency-card-footer">
              <span className="emergency-card-category">
                CONTACT INFORMATION
              </span>

              <span className="emergency-contact-status">
                Not configured
              </span>
            </div>
          </div>

        </div>

        {/* Operational Information */}
        <section className="emergency-information-card">
          <div className="emergency-information-icon">
            <Activity size={22} />
          </div>

          <div className="emergency-information-content">
            <h3>Operational Information</h3>

            <p>
              Emergency reports are retrieved from the backend.
              Administrators can review reports and update their
              status. Automated emergency dispatch is not connected.
            </p>
          </div>
        </section>

        {/* Emergency Warning */}
        <div className="emergency-warning">
          <AlertTriangle size={20} />

          <span>
            This interface is not a replacement for official
            emergency services. Contact the appropriate emergency
            authorities when immediate assistance is required.
          </span>
        </div>

        {/* Emergency Details Modal */}
        {selectedReport && (
          <div
            className="emergency-modal-overlay"
            onClick={() => setSelectedReport(null)}
          >
            <section
              className="emergency-detail-modal"
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="emergency-detail-title"
            >

              {/* Modal Header */}
              <div className="emergency-modal-header">
                <div>
                  <span className="emergency-report-id">
                    {selectedReport.emergency_id}
                  </span>

                  <h2 id="emergency-detail-title">
                    Emergency Details
                  </h2>
                </div>

                <button
                  type="button"
                  className="emergency-modal-close"
                  onClick={() => setSelectedReport(null)}
                  aria-label="Close details"
                >
                  <X size={21} />
                </button>
              </div>

              <div className="emergency-detail-content">

                {/* Emergency Information */}
                <div className="emergency-detail-grid">

                  <div>
                    <span>Driver Name</span>
                    <strong>{selectedReport.driver_name}</strong>
                  </div>

                  <div>
                    <span>Driver Email</span>
                    <strong>
                      {selectedReport.driver_email || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Emergency Type</span>
                    <strong>
                      {selectedReport.emergency_type.replaceAll("_", " ")}
                    </strong>
                  </div>

                  <div>
                    <span>Severity</span>
                    <strong>{selectedReport.severity}</strong>
                  </div>

                  <div>
                    <span>Location</span>
                    <strong>{selectedReport.location}</strong>
                  </div>

                  <div>
                    <span>Reported At</span>
                    <strong>
                      {formatDate(selectedReport.created_at)}
                    </strong>
                  </div>

                </div>

                {/* Incident Description */}
                <div className="emergency-detail-description">
                  <span>Incident Description</span>
                  <p>{selectedReport.description}</p>
                </div>

                {/* Coordinates */}
                {selectedReport.latitude !== null &&
                  selectedReport.longitude !== null && (
                    <div className="emergency-detail-description">
                      <span>Coordinates</span>
                      <p>
                        {selectedReport.latitude},{" "}
                        {selectedReport.longitude}
                      </p>
                    </div>
                  )}

                {/* Admin Response */}
                <div className="emergency-admin-update">
                  <h3>Admin Response</h3>

                  <label htmlFor="emergency-update-status">
                    Update Report Status
                  </label>

                  <select
                    id="emergency-update-status"
                    value={updatedStatus}
                    onChange={(event) => {
                      setUpdatedStatus(
                        event.target.value as EmergencyStatus
                      );
                      setUpdateSuccess("");
                      setUpdateError("");
                    }}
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status.replace("_", " ")}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="emergency-admin-note">
                    Admin Note
                  </label>

                  <textarea
                    id="emergency-admin-note"
                    value={adminNote}
                    onChange={(event) => {
                      setAdminNote(event.target.value);
                      setUpdateSuccess("");
                      setUpdateError("");
                    }}
                    placeholder="Enter investigation details or response..."
                    rows={4}
                    maxLength={2000}
                  />

                  {/* Error Message */}
                  {updateError && (
                    <p
                      className="emergency-update-error"
                      role="alert"
                    >
                      <AlertCircle size={16} />
                      {updateError}
                    </p>
                  )}

                  {/* Success Message */}
                  {updateSuccess && (
                    <p
                      role="status"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "12px 14px",
                        margin: "12px 0",
                        borderRadius: "8px",
                        backgroundColor: "#e8f7ee",
                        color: "#187744",
                        fontSize: "14px",
                        fontWeight: 600,
                      }}
                    >
                      <CheckCircle2 size={18} />
                      {updateSuccess}
                    </p>
                  )}

                  {/* Save Button */}
                  <button
                    type="button"
                    className="emergency-save-button"
                    onClick={() => void handleUpdateReport()}
                    disabled={saving}
                  >
                    {saving ? (
                      <RefreshCw
                        size={17}
                        className="emergency-spinning"
                      />
                    ) : (
                      <Save size={17} />
                    )}

                    {saving
                      ? "Saving..."
                      : "Save Admin Response"}
                  </button>

                </div>
              </div>
            </section>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

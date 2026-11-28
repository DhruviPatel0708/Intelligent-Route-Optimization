
import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  MapPinned,
  Phone,
  ShieldAlert,
  Truck,
  ShieldCheck,
  Info,
  ChevronRight,
  Send,
  MapPin,
  RefreshCw,
  Clock,
  CheckCircle2,
  Navigation,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import DashboardLayout from "../../components/DashboardLayout";
import api from "../../services/api";

import "../../styles/driver-dashboard.css";
import "../../styles/driver-emergency.css";

type EmergencyType =
  | "ACCIDENT"
  | "VEHICLE_BREAKDOWN"
  | "ROUTE_BLOCKAGE"
  | "MEDICAL_EMERGENCY"
  | "OTHER";

type EmergencySeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

interface EmergencyReport {
  emergency_id: string;
  emergency_type: EmergencyType;
  severity: EmergencySeverity;
  description: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  status: "REPORTED" | "ACKNOWLEDGED" | "INVESTIGATING" | "RESOLVED";
  admin_note: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

const emergencyTypeLabels: Record<EmergencyType, string> = {
  ACCIDENT: "Road Accident",
  VEHICLE_BREAKDOWN: "Vehicle Breakdown",
  ROUTE_BLOCKAGE: "Route Blockage",
  MEDICAL_EMERGENCY: "Medical Emergency",
  OTHER: "Other",
};

const statusLabels: Record<EmergencyReport["status"], string> = {
  REPORTED: "Reported",
  ACKNOWLEDGED: "Acknowledged",
  INVESTIGATING: "Investigating",
  RESOLVED: "Resolved",
};

function formatDate(dateValue: string) {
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

export default function DriverEmergencyPage() {
  const navigate = useNavigate();

  const [emergencyType, setEmergencyType] =
    useState<EmergencyType>("VEHICLE_BREAKDOWN");

  const [severity, setSeverity] =
    useState<EmergencySeverity>("MEDIUM");

  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [reports, setReports] = useState<EmergencyReport[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchReports = async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/emergencies/my-reports");

      setReports(response.data.reports || []);
      setError("");
    } catch (err: any) {
      console.error("Failed to load emergency reports:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load your emergency reports. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError("Location services are not supported by this browser.");
      return;
    }

    setGettingLocation(true);
    setError("");
    setSuccess("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);

        if (!location.trim()) {
          setLocation(
            `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`,
          );
        }

        setGettingLocation(false);
        setSuccess("Your GPS coordinates have been captured.");
      },
      (geoError) => {
        console.error("Location error:", geoError);

        setGettingLocation(false);

        if (geoError.code === geoError.PERMISSION_DENIED) {
          setError("Location permission was denied. Please enter your location manually.");
        } else if (geoError.code === geoError.TIMEOUT) {
          setError("Location request timed out. Please try again.");
        } else {
          setError("Unable to get your current location. Please enter it manually.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (description.trim().length < 10) {
      setError("Please enter at least 10 characters in the description.");
      return;
    }

    if (location.trim().length < 3) {
      setError("Please enter a valid incident location.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        emergency_type: emergencyType,
        severity,
        description: description.trim(),
        location: location.trim(),
        latitude,
        longitude,
      };

      const response = await api.post(
        "/api/emergencies/reports",
        payload,
      );

      setSuccess(
        response.data.message || "Emergency report submitted successfully.",
      );

      setDescription("");
      setLocation("");
      setLatitude(null);
      setLongitude(null);
      setEmergencyType("VEHICLE_BREAKDOWN");
      setSeverity("MEDIUM");

      await fetchReports();
    } catch (err: any) {
      console.error("Emergency submission failed:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to submit your emergency report. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="driver-dashboard-page driver-emergency-page">

        {/* BACK BUTTON */}
        <button
          type="button"
          className="driver-emergency-back"
          onClick={() => navigate("/driver/dashboard")}
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </button>

        {/* PAGE HEADER */}
        <header className="driver-emergency-header">
          <div>
            <span className="driver-emergency-eyebrow">
              DRIVER SAFETY
            </span>

            <h1>Emergency Support</h1>

            <p>
              Important emergency contacts, incident reporting and
              quick access to route support when you need assistance.
            </p>
          </div>

          <div className="driver-emergency-header-icon">
            <ShieldCheck size={30} />
          </div>
        </header>

        {/* EMERGENCY CALL SECTION */}
        <section className="driver-emergency-alert">
          <div className="driver-emergency-alert-top">
            <div className="driver-emergency-main-icon">
              <ShieldAlert size={30} />
            </div>

            <span className="driver-emergency-label">
              EMERGENCY ASSISTANCE
            </span>
          </div>

          <div className="driver-emergency-alert-content">
            <h2>Need immediate help?</h2>

            <p>
              If you are facing an emergency while driving, move to a
              safe location if possible and contact the appropriate
              emergency service.
            </p>

            <a
              className="driver-emergency-call"
              href="tel:112"
              aria-label="Call emergency number 112"
            >
              <Phone size={19} />
              Call emergency services
              <span>112</span>
            </a>

            <small>
              <Info size={14} />
              Available emergency number in India
            </small>
          </div>
        </section>

        {/* EMERGENCY REPORT FORM */}
        <section className="driver-emergency-form-section">
          <div className="driver-emergency-section-heading">
            <div>
              <span>INCIDENT MANAGEMENT</span>
              <h2>Report an Emergency</h2>
              <p>
                Submit an incident report to the operations administrator.
              </p>
            </div>

            <div className="driver-emergency-form-icon">
              <Send size={21} />
            </div>
          </div>

          {error && (
            <div className="driver-emergency-message error" role="alert">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="driver-emergency-message success" role="status">
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          <form
            className="driver-emergency-form"
            onSubmit={handleSubmit}
          >
            <div className="driver-emergency-form-grid">

              {/* EMERGENCY TYPE */}
              <div className="driver-emergency-field">
                <label htmlFor="emergency-type">
                  Emergency Type <span>*</span>
                </label>

                <select
                  id="emergency-type"
                  value={emergencyType}
                  onChange={(event) =>
                    setEmergencyType(event.target.value as EmergencyType)
                  }
                  required
                >
                  {Object.entries(emergencyTypeLabels).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ),
                  )}
                </select>
              </div>

              {/* SEVERITY */}
              <div className="driver-emergency-field">
                <label htmlFor="emergency-severity">
                  Severity <span>*</span>
                </label>

                <select
                  id="emergency-severity"
                  value={severity}
                  onChange={(event) =>
                    setSeverity(event.target.value as EmergencySeverity)
                  }
                  required
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>

              {/* LOCATION */}
              <div className="driver-emergency-field full-width">
                <label htmlFor="emergency-location">
                  Incident Location <span>*</span>
                </label>

                <div className="driver-emergency-location-input">
                  <MapPin size={18} />

                  <input
                    id="emergency-location"
                    type="text"
                    placeholder="Enter your current location or nearby landmark"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    required
                    minLength={3}
                    maxLength={250}
                  />
                </div>

                <button
                  type="button"
                  className="driver-emergency-gps-button"
                  onClick={handleGetLocation}
                  disabled={gettingLocation}
                >
                  <Navigation size={15} />
                  {gettingLocation
                    ? "Getting location..."
                    : "Use my current GPS location"}
                </button>

                {latitude !== null && longitude !== null && (
                  <small className="driver-emergency-gps-success">
                    GPS coordinates captured: {latitude.toFixed(5)},{" "}
                    {longitude.toFixed(5)}
                  </small>
                )}
              </div>

              {/* DESCRIPTION */}
              <div className="driver-emergency-field full-width">
                <label htmlFor="emergency-description">
                  Incident Description <span>*</span>
                </label>

                <textarea
                  id="emergency-description"
                  placeholder="Describe what happened and what assistance is required..."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                />

                <small className="driver-emergency-character-count">
                  {description.length}/2000 characters
                </small>
              </div>
            </div>

            <div className="driver-emergency-submit-row">
              <p>
                <Info size={15} />
                Your report will be visible to the operations administrator.
              </p>

              <button
                type="submit"
                className="driver-emergency-submit"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <RefreshCw size={17} className="emergency-spinning" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Submit Emergency Report
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* MY EMERGENCY REPORTS */}
        <section className="driver-emergency-history">
          <div className="driver-emergency-history-heading">
            <div>
              <span>REPORT TRACKING</span>
              <h2>My Emergency Reports</h2>
              <p>
                Track the status of incidents you have submitted.
              </p>
            </div>

            <button
              type="button"
              className="driver-emergency-refresh"
              onClick={fetchReports}
              disabled={loading}
            >
              <RefreshCw
                size={16}
                className={loading ? "emergency-spinning" : ""}
              />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="driver-emergency-empty">
              <RefreshCw size={23} className="emergency-spinning" />
              <p>Loading your emergency reports...</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="driver-emergency-empty">
              <ShieldCheck size={30} />
              <strong>No emergency reports yet</strong>
              <p>
                Your submitted emergency reports will appear here.
              </p>
            </div>
          ) : (
            <div className="driver-emergency-report-list">
              {reports.map((report) => (
                <article
                  className="driver-emergency-report-card"
                  key={report.emergency_id}
                >
                  <div className="driver-emergency-report-top">
                    <div>
                      <span className="driver-emergency-report-id">
                        {report.emergency_id}
                      </span>

                      <h3>
                        {emergencyTypeLabels[report.emergency_type] ||
                          report.emergency_type}
                      </h3>
                    </div>

                    <span
                      className={`driver-emergency-status status-${report.status.toLowerCase()}`}
                    >
                      {statusLabels[report.status] || report.status}
                    </span>
                  </div>

                  <div className="driver-emergency-report-details">
                    <span>
                      <MapPin size={15} />
                      {report.location}
                    </span>

                    <span>
                      <Clock size={15} />
                      {formatDate(report.created_at)}
                    </span>
                  </div>

                  <p className="driver-emergency-report-description">
                    {report.description}
                  </p>

                  <div className="driver-emergency-report-footer">
                    <span
                      className={`driver-emergency-severity severity-${report.severity.toLowerCase()}`}
                    >
                      {report.severity} SEVERITY
                    </span>

                    {report.admin_note && (
                      <div className="driver-emergency-admin-note">
                        <strong>Admin response:</strong>
                        <p>{report.admin_note}</p>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* ROUTE SUPPORT */}
        <section className="driver-emergency-support">
          <div className="driver-emergency-section-heading">
            <div>
              <span>ROUTE SUPPORT</span>
              <h2>Useful actions</h2>
              <p>
                Access important information related to your delivery
                route and assigned vehicle.
              </p>
            </div>
          </div>

          <div className="driver-emergency-action-grid">
            <button
              type="button"
              className="driver-emergency-action"
              onClick={() => navigate("/map")}
            >
              <div className="driver-emergency-action-icon map">
                <MapPinned size={22} />
              </div>

              <div className="driver-emergency-action-content">
                <strong>Open route map</strong>
                <span>
                  View your current route and delivery stops.
                </span>
              </div>

              <ChevronRight
                size={19}
                className="driver-emergency-chevron"
              />
            </button>

            <button
              type="button"
              className="driver-emergency-action"
              onClick={() => navigate("/driver/vehicle")}
            >
              <div className="driver-emergency-action-icon vehicle">
                <Truck size={22} />
              </div>

              <div className="driver-emergency-action-content">
                <strong>Vehicle information</strong>
                <span>
                  Check your assigned vehicle details and capacity.
                </span>
              </div>

              <ChevronRight
                size={19}
                className="driver-emergency-chevron"
              />
            </button>
          </div>
        </section>

        {/* SAFETY NOTICE */}
        <section className="driver-emergency-notice">
          <div className="driver-emergency-notice-icon">
            <AlertTriangle size={21} />
          </div>

          <div>
            <strong>Emergency route controls</strong>
            <p>
              Emergency rerouting and automatic route recalculation
              are not currently active. Submitting an incident report
              informs the operations administrator through this system.
            </p>
          </div>
        </section>

        {/* SAFETY NOTE */}
        <section className="driver-emergency-safety-note">
          <ShieldCheck size={19} />
          <p>
            Your safety comes first. Do not use your phone while
            driving. Stop in a safe place before accessing these options.
          </p>
        </section>

      </div>
    </DashboardLayout>
  );
}

import { useEffect, useState } from "react";

import {
  Bell,
  Map,
  Navigation,
  Save,
  Shield,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";

interface StoredSettings {
  notifications: boolean;
  routeUpdates: boolean;
  mapTraffic: boolean;
}

const DEFAULT_SETTINGS: StoredSettings = {
  notifications: true,
  routeUpdates: true,
  mapTraffic: false,
};

export default function SettingsPage() {
  const [notifications, setNotifications] =
    useState(
      DEFAULT_SETTINGS.notifications
    );

  const [routeUpdates, setRouteUpdates] =
    useState(
      DEFAULT_SETTINGS.routeUpdates
    );

  const [mapTraffic, setMapTraffic] =
    useState(
      DEFAULT_SETTINGS.mapTraffic
    );

  const [saved, setSaved] =
    useState(false);

  useEffect(() => {
    try {
      const stored =
        localStorage.getItem(
          "iro_settings"
        );

      if (!stored) {
        return;
      }

      const parsed = JSON.parse(
        stored
      ) as Partial<StoredSettings>;

      if (
        typeof parsed.notifications ===
        "boolean"
      ) {
        setNotifications(
          parsed.notifications
        );
      }

      if (
        typeof parsed.routeUpdates ===
        "boolean"
      ) {
        setRouteUpdates(
          parsed.routeUpdates
        );
      }

      if (
        typeof parsed.mapTraffic ===
        "boolean"
      ) {
        setMapTraffic(
          parsed.mapTraffic
        );
      }
    } catch (error) {
      console.error(
        "Unable to load saved settings:",
        error
      );
    }
  }, []);

  const handleSave = () => {
    const settings: StoredSettings = {
      notifications,
      routeUpdates,
      mapTraffic,
    };

    localStorage.setItem(
      "iro_settings",
      JSON.stringify(settings)
    );

    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 2200);
  };

  return (
    <DashboardLayout>
      {/* HEADER */}

      <div className="page-header">
        <div>
          <span className="eyebrow">
            PREFERENCES
          </span>

          <h1>
            Settings
          </h1>

          <p>
            Customize your route management
            experience.
          </p>
        </div>
      </div>

      {/* SETTINGS */}

      <div className="settings-grid">
        {/* NOTIFICATIONS */}

        <section className="settings-card">
          <div className="settings-title">
            <span className="settings-icon">
              <Bell size={19} />
            </span>

            <div>
              <h2>
                Notifications
              </h2>

              <p>
                Choose which operational
                updates you want to receive.
              </p>
            </div>
          </div>

          <SettingToggle
            title="General notifications"
            description="Receive important account and system updates."
            checked={notifications}
            onChange={
              setNotifications
            }
          />

          <SettingToggle
            title="Route updates"
            description="Receive updates when route status changes."
            checked={routeUpdates}
            onChange={
              setRouteUpdates
            }
          />
        </section>

        {/* MAP */}

        <section className="settings-card">
          <div className="settings-title">
            <span className="settings-icon">
              <Map size={19} />
            </span>

            <div>
              <h2>
                Map Preferences
              </h2>

              <p>
                Control how route information
                is displayed.
              </p>
            </div>
          </div>

          <SettingToggle
            title="Traffic information"
            description="Display traffic information when supported by the map service."
            checked={mapTraffic}
            onChange={
              setMapTraffic
            }
          />

          <div className="settings-info">
            <Navigation size={17} />

            <span>
              Routes are calculated using
              road-network routing through
              OSRM.
            </span>
          </div>
        </section>

        {/* SECURITY */}

        <section className="settings-card">
          <div className="settings-title">
            <span className="settings-icon">
              <Shield size={19} />
            </span>

            <div>
              <h2>
                Privacy & Security
              </h2>

              <p>
                Basic information about your
                application session.
              </p>
            </div>
          </div>

          <div className="security-row">
            <div>
              <strong>
                Authentication
              </strong>

              <p>
                JWT-based authenticated
                session.
              </p>
            </div>

            <span className="security-status">
              Enabled
            </span>
          </div>

          <div className="security-row">
            <div>
              <strong>
                Role access
              </strong>

              <p>
                Access is enforced by the
                backend.
              </p>
            </div>

            <span className="security-status">
              Protected
            </span>
          </div>
        </section>
      </div>

      {/* SAVE */}

      <div className="settings-save-area">
        {saved && (
          <span className="settings-saved">
            Settings saved successfully.
          </span>
        )}

        <button
          type="button"
          className="primary-action-button"
          onClick={handleSave}
        >
          <Save size={17} />
          Save Preferences
        </button>
      </div>
    </DashboardLayout>
  );
}

interface SettingToggleProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (
    value: boolean
  ) => void;
}

function SettingToggle({
  title,
  description,
  checked,
  onChange,
}: SettingToggleProps) {
  return (
    <div className="setting-toggle-row">
      <div>
        <strong>
          {title}
        </strong>

        <p>
          {description}
        </p>
      </div>

      <button
        type="button"
        className={`toggle-switch ${
          checked ? "on" : ""
        }`}
        onClick={() =>
          onChange(!checked)
        }
        aria-label={`Toggle ${title}`}
        aria-pressed={checked}
      >
        <span />
      </button>
    </div>
  );
}
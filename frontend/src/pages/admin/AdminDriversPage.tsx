
import {
  Activity,
  CheckCircle2,
  CircleUserRound,
  Search,
  Truck,
  UserCheck,
  UserPlus,
  Users,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import DashboardLayout from "../../components/DashboardLayout";
import LoadingState from "../../components/LoadingState";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";

import {
  getVehicles,
  getDrivers,
  assignVehicleToDriver,
} from "../../services/vehicleService";

import type {
  DriverAccount,
} from "../../services/vehicleService";

import type {
  Vehicle,
} from "../../types/vehicle";

import "./AdminDriversPage.css";

interface DriverRecord {
  driverId: string;
  driver?: DriverAccount;
  vehicles: Vehicle[];
}

export default function AdminDriversPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [driverAccounts, setDriverAccounts] = useState<DriverAccount[]>([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [assignmentVehicleId, setAssignmentVehicleId] = useState("");
  const [assignmentDriverId, setAssignmentDriverId] = useState("");

  const [assigning, setAssigning] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState("");
  const [assignmentError, setAssignmentError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [vehicleData, driverData] = await Promise.all([
        getVehicles(),
        getDrivers(),
      ]);

      setVehicles(vehicleData);
      setDriverAccounts(driverData);

      setAssignmentVehicleId((current) =>
        current && vehicleData.some(
          (vehicle) => vehicle.vehicle_id === current
        )
          ? current
          : vehicleData[0]?.vehicle_id ?? ""
      );

      setAssignmentDriverId((current) =>
        current && driverData.some(
          (driver) => driver.user_id === current
        )
          ? current
          : driverData[0]?.user_id ?? ""
      );
    } catch (err) {
      console.error("Admin drivers error:", err);

      setError(
        "Unable to load drivers and vehicles. Check your admin login and backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const drivers = useMemo<DriverRecord[]>(() => {
    const grouped = new Map<string, Vehicle[]>();

    vehicles.forEach((vehicle) => {
      const id = vehicle.driver_id?.trim();

      if (!id) return;

      const existing = grouped.get(id) ?? [];
      existing.push(vehicle);
      grouped.set(id, existing);
    });

    // Include actual driver accounts even when no vehicle is assigned.
    driverAccounts.forEach((driver) => {
      if (!grouped.has(driver.user_id)) {
        grouped.set(driver.user_id, []);
      }
    });

    return Array.from(grouped.entries()).map(
      ([driverId, driverVehicles]) => ({
        driverId,
        driver: driverAccounts.find(
          (account) => account.user_id === driverId
        ),
        vehicles: driverVehicles,
      })
    );
  }, [vehicles, driverAccounts]);

  const filteredDrivers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return drivers;

    return drivers.filter((driver) => {
      const matchesDriver = [
        driver.driverId,
        driver.driver?.full_name ?? "",
        driver.driver?.email ?? "",
      ].some((value) =>
        String(value).toLowerCase().includes(query)
      );

      const matchesVehicle = driver.vehicles.some((vehicle) =>
        vehicle.vehicle_number.toLowerCase().includes(query)
      );

      return matchesDriver || matchesVehicle;
    });
  }, [drivers, search]);

  const summary = useMemo(() => {
    const assignedDrivers = drivers.filter(
      (driver) => driver.vehicles.length > 0
    ).length;

    const unassignedDrivers = drivers.length - assignedDrivers;

    const activeVehicles = vehicles.filter(
      (vehicle) => vehicle.status === "IN_USE"
    ).length;

    return {
      total: drivers.length,
      assigned: assignedDrivers,
      unassigned: unassignedDrivers,
      activeVehicles,
    };
  }, [drivers, vehicles]);

  const availableVehicles = useMemo(
    () => vehicles.filter(
      (vehicle) => vehicle.status !== "INACTIVE"
    ),
    [vehicles]
  );

  const handleAssignment = async () => {
    if (!assignmentVehicleId || !assignmentDriverId) {
      setAssignmentError("Select both a vehicle and a driver.");
      setAssignmentMessage("");
      return;
    }

    const selectedVehicle = vehicles.find(
      (vehicle) => vehicle.vehicle_id === assignmentVehicleId
    );

    if (!selectedVehicle) {
      setAssignmentError("The selected vehicle could not be found.");
      setAssignmentMessage("");
      return;
    }

    if (selectedVehicle.driver_id === assignmentDriverId) {
      setAssignmentError(
        "This vehicle is already assigned to that driver."
      );
      setAssignmentMessage("");
      return;
    }

    try {
      setAssigning(true);
      setAssignmentError("");
      setAssignmentMessage("");

      await assignVehicleToDriver(
        assignmentVehicleId,
        assignmentDriverId
      );

      setAssignmentMessage("Vehicle assigned successfully.");

      await loadData();
    } catch (err: any) {
      console.error("Vehicle assignment error:", err);

      setAssignmentError(
        err?.response?.data?.detail ??
          "Unable to assign this vehicle. Please try again."
      );
    } finally {
      setAssigning(false);
    }
  };

  return (
    <DashboardLayout>
      <main className="admin-drivers-page">

        {/* Page Header */}
        <section className="admin-drivers-header">
          <div>
            <span className="admin-drivers-eyebrow">
              USER MANAGEMENT
            </span>

            <h1>Driver Management</h1>

            <p>
              Manage driver accounts, monitor fleet assignments
              and organize your delivery operations.
            </p>
          </div>

          <button
            type="button"
            className="admin-drivers-refresh"
            onClick={() => void loadData()}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "admin-drivers-spinning" : ""}
            />
            {loading ? "Refreshing..." : "Refresh Data"}
          </button>
        </section>

        {/* Summary Cards */}
        <section className="admin-driver-summary">

          <article className="admin-driver-summary-card">
            <div className="admin-driver-summary-icon total">
              <Users size={21} />
            </div>

            <div>
              <span>Total Drivers</span>
              <h2>{summary.total}</h2>
              <small>Registered driver accounts</small>
            </div>
          </article>

          <article className="admin-driver-summary-card">
            <div className="admin-driver-summary-icon assigned">
              <UserCheck size={21} />
            </div>

            <div>
              <span>Assigned Drivers</span>
              <h2>{summary.assigned}</h2>
              <small>With assigned vehicles</small>
            </div>
          </article>

          <article className="admin-driver-summary-card">
            <div className="admin-driver-summary-icon unassigned">
              <CircleUserRound size={21} />
            </div>

            <div>
              <span>Unassigned Drivers</span>
              <h2>{summary.unassigned}</h2>
              <small>Without assigned vehicles</small>
            </div>
          </article>

          <article className="admin-driver-summary-card">
            <div className="admin-driver-summary-icon active">
              <Activity size={21} />
            </div>

            <div>
              <span>Vehicles In Use</span>
              <h2>{summary.activeVehicles}</h2>
              <small>Currently operating</small>
            </div>
          </article>

        </section>

        {/* Vehicle Assignment */}
        {!loading && !error && (
          <section className="admin-driver-assignment-section">

            <div className="admin-driver-assignment-heading">
              <div className="admin-driver-assignment-icon">
                <Truck size={21} />
              </div>

              <div>
                <span>FLEET ALLOCATION</span>
                <h2>Assign Vehicle to Driver</h2>
                <p>
                  Connect an existing fleet vehicle with a registered driver.
                </p>
              </div>
            </div>

            <div className="admin-driver-assignment-form">

              <div className="admin-driver-form-field">
                <label htmlFor="assignment-vehicle">
                  Select Vehicle
                </label>

                <select
                  id="assignment-vehicle"
                  value={assignmentVehicleId}
                  onChange={(event) =>
                    setAssignmentVehicleId(event.target.value)
                  }
                  disabled={
                    assigning || availableVehicles.length === 0
                  }
                >
                  <option value="">Choose a vehicle</option>

                  {availableVehicles.map((vehicle) => (
                    <option
                      key={vehicle.vehicle_id}
                      value={vehicle.vehicle_id}
                    >
                      {vehicle.vehicle_number} — {vehicle.vehicle_type}
                      {vehicle.driver_id
                        ? ` (Current: ${vehicle.driver_id})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-driver-form-field">
                <label htmlFor="assignment-driver">
                  Select Driver
                </label>

                <select
                  id="assignment-driver"
                  value={assignmentDriverId}
                  onChange={(event) =>
                    setAssignmentDriverId(event.target.value)
                  }
                  disabled={
                    assigning || driverAccounts.length === 0
                  }
                >
                  <option value="">Choose a driver</option>

                  {driverAccounts.map((driver) => (
                    <option
                      key={driver.user_id}
                      value={driver.user_id}
                    >
                      {driver.full_name} — {driver.email || driver.user_id}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="admin-driver-assign-button"
                onClick={() => void handleAssignment()}
                disabled={
                  assigning ||
                  !assignmentVehicleId ||
                  !assignmentDriverId
                }
              >
                <UserPlus size={17} />
                {assigning ? "Assigning..." : "Assign Vehicle"}
              </button>

            </div>

            {assignmentMessage && (
              <div
                role="status"
                className="admin-driver-feedback success"
              >
                <CheckCircle2 size={17} />
                {assignmentMessage}
              </div>
            )}

            {assignmentError && (
              <div
                role="alert"
                className="admin-driver-feedback error"
              >
                <ShieldCheck size={17} />
                {assignmentError}
              </div>
            )}

            {driverAccounts.length === 0 && (
              <p className="admin-driver-notice">
                No active driver accounts were returned by the backend.
              </p>
            )}

            {availableVehicles.length === 0 && (
              <p className="admin-driver-notice">
                No assignable vehicles are currently available.
              </p>
            )}

          </section>
        )}

        {/* Search */}
        <section className="admin-driver-search-section">

          <div className="admin-driver-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search driver name, email, ID or vehicle..."
              aria-label="Search drivers"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
              >
                Clear
              </button>
            )}
          </div>

        </section>

        {/* Driver List Heading */}
        <section className="admin-driver-list-heading">
          <div>
            <h2>Registered Drivers</h2>
            <p>
              View driver accounts and their current vehicle allocations.
            </p>
          </div>

          <span>
            {filteredDrivers.length} of {drivers.length} drivers
          </span>
        </section>

        {/* Driver Content */}
        {loading ? (
          <LoadingState message="Loading drivers and vehicles..." />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => void loadData()}
          />
        ) : filteredDrivers.length === 0 ? (
          <EmptyState
            icon={<Users size={23} />}
            title="No drivers found"
            message={
              drivers.length === 0
                ? "No driver accounts are currently available."
                : "Try another search to find a registered driver."
            }
          />
        ) : (
          <section className="admin-driver-list">

            {filteredDrivers.map((driver) => {
              const availableCount = driver.vehicles.filter(
                (vehicle) => vehicle.status === "AVAILABLE"
              ).length;

              const activeCount = driver.vehicles.filter(
                (vehicle) => vehicle.status === "IN_USE"
              ).length;

              const isAssigned = driver.vehicles.length > 0;

              const displayName =
                driver.driver?.full_name ?? driver.driverId;

              return (
                <article
                  className="admin-driver-profile-card"
                  key={driver.driverId}
                >

                  <div className="admin-driver-profile-top">

                    <div className="admin-driver-profile-identity">

                      <div className="admin-driver-profile-avatar">
                        <CircleUserRound size={25} />
                      </div>

                      <div className="admin-driver-profile-details">
                        <span>DRIVER ACCOUNT</span>

                        <h3>{displayName}</h3>

                        <p>
                          {driver.driver?.email ?? driver.driverId}
                        </p>
                      </div>

                    </div>

                    <span
                      className={`admin-driver-assignment-badge ${
                        isAssigned ? "assigned" : "unassigned"
                      }`}
                    >
                      {isAssigned ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <CircleUserRound size={14} />
                      )}

                      {isAssigned ? "Vehicle Assigned" : "Unassigned"}
                    </span>

                  </div>

                  <div className="admin-driver-profile-id">
                    <span>Driver ID</span>
                    <strong>{driver.driverId}</strong>
                  </div>

                  <div className="admin-driver-metrics">

                    <div className="admin-driver-metric">
                      <Truck size={17} />
                      <span>Vehicles</span>
                      <strong>{driver.vehicles.length}</strong>
                    </div>

                    <div className="admin-driver-metric">
                      <CheckCircle2 size={17} />
                      <span>Available</span>
                      <strong>{availableCount}</strong>
                    </div>

                    <div className="admin-driver-metric">
                      <Activity size={17} />
                      <span>In Use</span>
                      <strong>{activeCount}</strong>
                    </div>

                  </div>

                  <div className="admin-driver-vehicle-section">

                    <div className="admin-driver-vehicle-heading">
                      <Truck size={16} />
                      <h4>Assigned Vehicles</h4>
                    </div>

                    {driver.vehicles.length === 0 ? (
                      <div className="admin-driver-no-vehicles">
                        <CircleUserRound size={17} />
                        <span>
                          No vehicles are currently assigned to this driver.
                        </span>
                      </div>
                    ) : (
                      <div className="admin-driver-vehicle-list">
                        {driver.vehicles.map((vehicle) => (
                          <div
                            className="admin-driver-vehicle-item"
                            key={vehicle.vehicle_id}
                          >
                            <div className="admin-driver-vehicle-icon">
                              <Truck size={17} />
                            </div>

                            <div className="admin-driver-vehicle-info">
                              <strong>{vehicle.vehicle_number}</strong>
                              <span>{vehicle.vehicle_type}</span>
                            </div>

                            <span
                              className={`admin-driver-vehicle-status ${vehicle.status.toLowerCase().replace("_", "-")}`}
                            >
                              {vehicle.status.replace("_", " ")}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>

                </article>
              );
            })}

          </section>
        )}

      </main>
    </DashboardLayout>
  );
}

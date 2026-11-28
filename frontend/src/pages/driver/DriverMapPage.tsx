import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  Activity,
  ArrowLeft,
  Clock3,
  MapPinned,
  PackageCheck,
  Route as RouteIcon,
  Truck,
} from "lucide-react";

import DashboardLayout from "../../components/DashboardLayout";
import DriverGujaratMap from "../../components/DriverGujaratMap";
import EmptyState from "../../components/EmptyState";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";

import useAuth from "../../hooks/useAuth";

import { getOrders } from "../../services/orderService";
import { getMyRoutes } from "../../services/routeService";

import {
  getVehicles,
  updateDriverVehicleLocation,
} from "../../services/vehicleService";

import type { Order } from "../../types/order";
import type { Route } from "../../types/route";
import type { Vehicle } from "../../types/vehicle";
import type { MapPoint } from "../../types/map";

import "../../styles/driver-route.css";

const isValidCoordinate = (
  latitude: number,
  longitude: number,
) =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  latitude >= 20.05 &&
  latitude <= 24.75 &&
  longitude >= 68.10 &&
  longitude <= 74.50;

export default function DriverMapPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const userId = user?.user_id ?? "";

  const [orders, setOrders] = useState<Order[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gpsMessage, setGpsMessage] = useState(
    "GPS tracking will start when your route is in progress.",
  );

  // Load data for the logged-in driver.
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        ordersData,
        routesData,
        vehiclesData,
      ] = await Promise.all([
        getOrders(),
        getMyRoutes(),
        getVehicles(),
      ]);

      setOrders(ordersData);
      setRoutes(routesData);
      setVehicles(vehiclesData);
    } catch (err) {
      console.error("Driver map loading error:", err);
      setError(
        "Unable to load your map information. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Only show vehicles assigned to the logged-in driver.
  const driverVehicles = useMemo(
    () =>
      vehicles.filter(
        (vehicle) => vehicle.driver_id === userId,
      ),
    [vehicles, userId],
  );

  const vehicleIds = useMemo(
    () =>
      new Set(
        driverVehicles.map(
          (vehicle) => vehicle.vehicle_id,
        ),
      ),
    [driverVehicles],
  );

  // Only use routes belonging to the driver's vehicles.
  const driverRoutes = useMemo(
    () =>
      routes.filter((route) =>
        vehicleIds.has(route.vehicle_id),
      ),
    [routes, vehicleIds],
  );

  // Prefer the route currently in progress.
  const activeRoute = useMemo(
    () =>
      driverRoutes.find(
        (route) => route.status === "IN_PROGRESS",
      ) ??
      driverRoutes.find(
        (route) =>
          route.status === "PLANNED" ||
          route.status === "ASSIGNED",
      ) ??
      driverRoutes[0],
    [driverRoutes],
  );

  const orderMap = useMemo(
    () =>
      new Map(
        orders.map((order) => [
          order.order_id,
          order,
        ]),
      ),
    [orders],
  );

  // Find the vehicle assigned to the selected route.
  const activeVehicle = useMemo(
    () =>
      activeRoute
        ? driverVehicles.find(
            (vehicle) =>
              vehicle.vehicle_id === activeRoute.vehicle_id,
          )
        : driverVehicles[0],
    [activeRoute, driverVehicles],
  );

  // Delivery stop markers.
  const routePoints: MapPoint[] = useMemo(() => {
    if (!activeRoute) {
      return [];
    }

    return [...activeRoute.stops]
      .sort((a, b) => a.sequence - b.sequence)
      .filter((stop) =>
        isValidCoordinate(
          stop.latitude,
          stop.longitude,
        ),
      )
      .map((stop) => {
        const order = orderMap.get(stop.order_id);

        return {
          id: stop.order_id,
          latitude: stop.latitude,
          longitude: stop.longitude,
          title: stop.order_id,
          label: order?.city_or_district,
          type: "STOP",
          status: order?.status,
          priority: order?.priority,
          sequence: stop.sequence,
        };
      });
  }, [activeRoute, orderMap]);

  // Vehicle markers use the latest coordinates in state.
  const vehiclePoints: MapPoint[] = useMemo(
    () =>
      driverVehicles
        .filter((vehicle) =>
          isValidCoordinate(
            vehicle.current_latitude,
            vehicle.current_longitude,
          ),
        )
        .map((vehicle) => ({
          id: vehicle.vehicle_id,
          latitude: vehicle.current_latitude,
          longitude: vehicle.current_longitude,
          title: vehicle.vehicle_number,
          label: vehicle.vehicle_type,
          type: "VEHICLE",
          status: vehicle.status,
        })),
    [driverVehicles],
  );

  // Coordinates used to request the road route.
  const routeCoordinates:
    | [number, number][]
    | undefined = useMemo(() => {
    if (
      !activeRoute ||
      activeRoute.stops.length === 0
    ) {
      return undefined;
    }

    const coordinates: [number, number][] = [];

    if (
      activeVehicle &&
      isValidCoordinate(
        activeVehicle.current_latitude,
        activeVehicle.current_longitude,
      )
    ) {
      coordinates.push([
        activeVehicle.current_latitude,
        activeVehicle.current_longitude,
      ]);
    }

    const sortedStops = [...activeRoute.stops].sort(
      (a, b) => a.sequence - b.sequence,
    );

    sortedStops.forEach((stop) => {
      if (
        isValidCoordinate(
          stop.latitude,
          stop.longitude,
        )
      ) {
        coordinates.push([
          stop.latitude,
          stop.longitude,
        ]);
      }
    });

    return coordinates.length >= 2
      ? coordinates
      : undefined;
  }, [activeRoute, activeVehicle]);

  // Start browser GPS tracking only when the route is IN_PROGRESS.
  useEffect(() => {
    if (
      !activeRoute ||
      activeRoute.status !== "IN_PROGRESS"
    ) {
      setGpsMessage(
        "GPS tracking will start when your route is in progress.",
      );
      return;
    }

    if (!activeVehicle) {
      setGpsMessage(
        "No vehicle is assigned to your active route.",
      );
      return;
    }

    if (!navigator.geolocation) {
      setGpsMessage(
        "GPS is not supported by this browser.",
      );
      return;
    }

    let lastSentAt = 0;
    let requestInProgress = false;

    setGpsMessage(
      "Requesting permission to access your location...",
    );

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const now = Date.now();

        // Limit backend updates to one request every 10 seconds.
        if (
          requestInProgress ||
          now - lastSentAt < 10000
        ) {
          return;
        }

        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        if (
          !isValidCoordinate(latitude, longitude)
        ) {
          setGpsMessage(
            "Your current location is outside the supported Gujarat map area.",
          );
          return;
        }

        requestInProgress = true;
        lastSentAt = now;

        try {
          const updatedVehicle =
            await updateDriverVehicleLocation(
              activeVehicle.vehicle_id,
              latitude,
              longitude,
            );

          // Update local state so the vehicle marker moves.
          setVehicles((currentVehicles) =>
            currentVehicles.map((vehicle) =>
              vehicle.vehicle_id ===
              updatedVehicle.vehicle_id
                ? updatedVehicle
                : vehicle,
            ),
          );

          setGpsMessage(
            "Live GPS location is being shared with the system.",
          );
        } catch (err) {
          console.error(
            "Driver GPS update error:",
            err,
          );

          setGpsMessage(
            "Unable to update your location. Check your connection and try again.",
          );
        } finally {
          requestInProgress = false;
        }
      },
      (geoError) => {
        console.error(
          "Browser GPS error:",
          geoError,
        );

        if (geoError.code === 1) {
          setGpsMessage(
            "Location permission was denied. Allow location access in your browser to share your GPS position.",
          );
        } else if (geoError.code === 2) {
          setGpsMessage(
            "Your current location is unavailable. Please check your device GPS.",
          );
        } else if (geoError.code === 3) {
          setGpsMessage(
            "Location request timed out. Waiting for another GPS reading.",
          );
        } else {
          setGpsMessage(
            "Unable to access your current location.",
          );
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      },
    );

    // Stop tracking when the driver leaves this page
    // or when the active route/vehicle changes.
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [
    activeRoute?.route_id,
    activeRoute?.status,
    activeVehicle?.vehicle_id,
  ]);

  if (loading) {
    return (
      <DashboardLayout>
        <main className="driver-map-page">
          <LoadingState message="Loading your driver map..." />
        </main>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <main className="driver-map-page">
          <ErrorState
            message={error}
            onRetry={() => void loadData()}
          />
        </main>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <main className="driver-map-page">
        {/* Page heading */}
        <div className="driver-map-heading">
          <button
            type="button"
            className="driver-map-back-button"
            onClick={() =>
              navigate("/driver/dashboard")
            }
          >
            <ArrowLeft size={16} />
            <span>Driver dashboard</span>
          </button>

          <div className="driver-map-heading-content">
            <span className="driver-map-eyebrow">
              DRIVER OPERATIONS
            </span>

            <h1>My Gujarat route map</h1>

            <p>
              Explore Gujarat locations, view your vehicle
              and track your assigned delivery stops.
            </p>
          </div>
        </div>

        {/* GPS status */}
        <p
          role="status"
          aria-live="polite"
          style={{
            margin: "0 0 16px",
            color: "#475569",
            fontSize: "14px",
          }}
        >
          <Activity
            size={15}
            style={{
              display: "inline",
              verticalAlign: "middle",
              marginRight: "7px",
            }}
          />
          {gpsMessage}
        </p>

        {/* Main map and information panel */}
        <section className="driver-map-content">
          <div className="driver-map-main">
            <DriverGujaratMap
              routePoints={routePoints}
              vehiclePoints={vehiclePoints}
              routeCoordinates={routeCoordinates}
            />
          </div>

          <aside className="driver-map-sidebar">
            {/* Current route */}
            {activeRoute ? (
              <>
                <section className="driver-map-card">
                  <div className="driver-map-card-heading">
                    <div>
                      <span>CURRENT ROUTE</span>
                      <h2>{activeRoute.route_id}</h2>
                    </div>

                    <RouteIcon size={20} />
                  </div>

                  <div className="driver-map-stats">
                    <div>
                      <RouteIcon size={17} />
                      <span>Distance</span>
                      <strong>
                        {Number(
                          activeRoute.total_distance_km,
                        ).toFixed(1)} km
                      </strong>
                    </div>

                    <div>
                      <Clock3 size={17} />
                      <span>Duration</span>
                      <strong>
                        {Math.round(
                          Number(
                            activeRoute.total_duration_min,
                          ),
                        )} min
                      </strong>
                    </div>

                    <div>
                      <PackageCheck size={17} />
                      <span>Stops</span>
                      <strong>
                        {activeRoute.stops.length}
                      </strong>
                    </div>
                  </div>
                </section>

                {/* Assigned delivery stops */}
                <section className="driver-map-card">
                  <div className="driver-map-card-heading">
                    <div>
                      <span>DELIVERY STOPS</span>
                      <h2>My assigned stops</h2>
                    </div>

                    <MapPinned size={20} />
                  </div>

                  {routePoints.length === 0 ? (
                    <p className="driver-map-muted">
                      No valid delivery stop coordinates
                      are available for this route.
                    </p>
                  ) : (
                    <div className="driver-map-stop-list">
                      {routePoints.map((point) => (
                        <div
                          className="driver-map-stop-item"
                          key={point.id}
                        >
                          <div className="driver-map-stop-icon">
                            <MapPinned size={17} />
                          </div>

                          <div>
                            <strong>
                              Stop {point.sequence}:{" "}
                              {point.title}
                            </strong>

                            <span>
                              {point.label ??
                                "Location unavailable"}
                            </span>

                            <span>
                              Status:{" "}
                              {point.status ??
                                "Not available"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            ) : (
              <section className="driver-map-card">
                <EmptyState
                  icon={<Activity size={22} />}
                  title="No active route"
                  message="Your Gujarat map is available. Your delivery route and stops will appear here when assigned."
                  action={
                    <button
                      type="button"
                      className="dashboard-primary-button"
                      onClick={() =>
                        navigate("/driver/route")
                      }
                    >
                      View my route
                    </button>
                  }
                />
              </section>
            )}

            {/* Assigned vehicle */}
            <section className="driver-map-card">
              <div className="driver-map-card-heading">
                <div>
                  <span>VEHICLE</span>
                  <h2>My assigned vehicle</h2>
                </div>

                <Truck size={20} />
              </div>

              {driverVehicles.length === 0 ? (
                <p className="driver-map-muted">
                  No vehicle is currently assigned to you.
                </p>
              ) : (
                <div className="driver-map-vehicle-list">
                  {driverVehicles.map((vehicle) => {
                    const displayStatus =
                      activeRoute?.vehicle_id ===
                        vehicle.vehicle_id &&
                      activeRoute.status === "IN_PROGRESS"
                        ? "ON ROUTE"
                        : activeRoute?.vehicle_id ===
                              vehicle.vehicle_id &&
                            activeRoute.status === "PLANNED"
                          ? "ASSIGNED"
                          : vehicle.status;

                    return (
                      <div
                        className="driver-map-vehicle-item"
                        key={vehicle.vehicle_id}
                      >
                        <div className="driver-map-vehicle-icon">
                          <Truck size={18} />
                        </div>

                        <div>
                          <strong>
                            {vehicle.vehicle_number}
                          </strong>

                          <span>
                            {vehicle.vehicle_type}
                          </span>

                          <span>
                            Status: {displayStatus}
                          </span>

                          <span>
                            Latitude:{" "}
                            {vehicle.current_latitude.toFixed(6)}
                          </span>

                          <span>
                            Longitude:{" "}
                            {vehicle.current_longitude.toFixed(6)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </aside>
        </section>
      </main>
    </DashboardLayout>
  );
}
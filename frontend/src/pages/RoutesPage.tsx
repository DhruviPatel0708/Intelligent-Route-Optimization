import {
  RefreshCw,
  Route as RouteIcon,
  Sparkles,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import RouteCard from "../components/RouteCard";

import {
  getRoutes,
  optimizeRoutes,
  updateRouteStatus,
} from "../services/routeService";

import type {
  Route,
  RouteStatus,
} from "../types/route";

export default function RoutesPage() {
  const [routes, setRoutes] =
    useState<Route[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [optimizing, setOptimizing] =
    useState(false);

  const [error, setError] =
    useState("");

  const loadRoutes = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getRoutes();

      setRoutes(data);
    } catch (error) {
      console.error(
        "Failed to load routes:",
        error
      );

      setError(
        "Unable to load routes. Please check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRoutes();
  }, []);

  const handleOptimize = async () => {
    try {
      setOptimizing(true);
      setError("");

      await optimizeRoutes({});

      await loadRoutes();
    } catch (error) {
      console.error(
        "Route optimization failed:",
        error
      );

      setError(
        "Route optimization failed. Please try again."
      );
    } finally {
      setOptimizing(false);
    }
  };

  const handleStatusChange = async (
    routeId: string,
    status: RouteStatus
  ) => {
    try {
      setError("");

      const response =
        await updateRouteStatus(
          routeId,
          status
        );

      /*
       * updateRouteStatus currently exposes
       * the backend response as unknown.
       * The route-status endpoint is expected
       * to return the updated Route.
       */
      const updatedRoute =
        response as Route;

      setRoutes((currentRoutes) =>
        currentRoutes.map((route) =>
          route.route_id === routeId
            ? updatedRoute
            : route
        )
      );
    } catch (error) {
      console.error(
        "Failed to update route status:",
        error
      );

      setError(
        "Unable to update route status."
      );
    }
  };

  const totalDistance =
    routes.reduce(
      (total, route) =>
        total +
        route.total_distance_km,
      0
    );

  const totalLoad =
    routes.reduce(
      (total, route) =>
        total +
        route.total_load_kg,
      0
    );

  const totalCost =
    routes.reduce(
      (total, route) =>
        total +
        route.estimated_cost,
      0
    );

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="section-eyebrow">
            GREEDY ROUTE ENGINE
          </span>

          <h2>
            Route Planning
          </h2>

          <p>
            Generate and manage optimized
            delivery routes for your fleet.
          </p>
        </div>

        <div className="page-header-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() =>
              void loadRoutes()
            }
            disabled={
              loading || optimizing
            }
          >
            <RefreshCw
              size={16}
              className={
                loading
                  ? "spin-animation"
                  : ""
              }
            />

            Refresh
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={() =>
              void handleOptimize()
            }
            disabled={optimizing}
          >
            <Sparkles
              size={16}
              className={
                optimizing
                  ? "spin-animation"
                  : ""
              }
            />

            {optimizing
              ? "Optimizing..."
              : "Optimize Routes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="page-error-inline">
          {error}
        </div>
      )}

      <div className="route-overview-grid">
        <div className="overview-card glass-panel">
          <span>
            Active Routes
          </span>

          <strong>
            {routes.length}
          </strong>
        </div>

        <div className="overview-card glass-panel">
          <span>
            Total Distance
          </span>

          <strong>
            {totalDistance.toFixed(1)} km
          </strong>
        </div>

        <div className="overview-card glass-panel">
          <span>
            Total Load
          </span>

          <strong>
            {totalLoad.toFixed(1)} kg
          </strong>
        </div>

        <div className="overview-card glass-panel">
          <span>
            Estimated Cost
          </span>

          <strong>
            ₹{totalCost.toFixed(2)}
          </strong>
        </div>
      </div>

      {loading ? (
        <div className="page-loading glass-panel">
          <div className="loading-spinner" />

          <span>
            Loading routes...
          </span>
        </div>
      ) : routes.length === 0 ? (
        <div className="empty-state glass-panel">
          <RouteIcon size={34} />

          <h3>
            No routes available
          </h3>

          <p>
            Click "Optimize Routes" to
            generate routes using the
            Greedy algorithm.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={() =>
              void handleOptimize()
            }
            disabled={optimizing}
          >
            <Sparkles size={16} />

            {optimizing
              ? "Optimizing..."
              : "Optimize Routes"}
          </button>
        </div>
      ) : (
        <div className="routes-grid">
          {routes.map((route) => (
            <RouteCard
              key={route.route_id}
              route={route}
              onStatusChange={(
                status
              ) =>
                void handleStatusChange(
                  route.route_id,
                  status
                )
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
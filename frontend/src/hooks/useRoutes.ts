import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getRoutes,
  optimizeRoutes,
  updateRouteStatus,
} from "../services/routeService";

import type {
  Route,
  RouteOptimizationRequest,
  RouteStatus,
} from "../types/route";

export default function useRoutes() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRoutes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getRoutes();

      setRoutes(data);
    } catch (err) {
      console.error(
        "Failed to fetch routes:",
        err
      );

      setError("Unable to load routes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRoutes();
  }, [fetchRoutes]);

  const runOptimization = async (
    request: RouteOptimizationRequest = {}
  ) => {
    try {
      setOptimizing(true);
      setError(null);

      await optimizeRoutes(request);

      await fetchRoutes();
    } catch (err) {
      console.error(
        "Route optimization failed:",
        err
      );

      setError("Route optimization failed.");

      throw err;
    } finally {
      setOptimizing(false);
    }
  };

  const changeRouteStatus = async (
    routeId: string,
    status: RouteStatus
  ) => {
    try {
      setError(null);

      const response = await updateRouteStatus(
        routeId,
        status
      );

      /*
       * routeService currently exposes this response
       * as unknown. The route status endpoint is expected
       * to return the updated Route object.
       */
      const updatedRoute = response as Route;

      setRoutes((currentRoutes) =>
        currentRoutes.map((route) =>
          route.route_id === routeId
            ? updatedRoute
            : route
        )
      );

      return updatedRoute;
    } catch (err) {
      console.error(
        "Failed to update route status:",
        err
      );

      setError(
        "Unable to update route status."
      );

      throw err;
    }
  };

  return {
    routes,
    loading,
    optimizing,
    error,
    refreshRoutes: fetchRoutes,
    runOptimization,
    changeRouteStatus,
  };
}
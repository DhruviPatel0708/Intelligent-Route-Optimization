
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  ZoomControl,
} from "react-leaflet";

import L from "leaflet";

import type {
  MapPoint,
  RoadRoute,
} from "../types/map";

import { getRoadRoute } from "../services/mapService";

/* ==========================================
   MAP PROPS
========================================== */

interface MapViewProps {
  points?: MapPoint[];
  routeCoordinates?: [number, number][];
  showRoadRoute?: boolean;
  height?: string;
  center?: [number, number];
  zoom?: number;
  fitPoints?: boolean;
  className?: string;
}

/* ==========================================
   GUJARAT MAP CONFIGURATION
========================================== */

const GUJARAT_CENTER: [number, number] = [
  22.2587,
  71.1924,
];

const GUJARAT_BOUNDS: [
  [number, number],
  [number, number]
] = [
  [20.05, 68.10],
  [24.75, 74.50],
];

/* ==========================================
   ORDER PRIORITY CONFIGURATION
========================================== */

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: "#DC2626",
  URGENT: "#DC2626",
  HIGH: "#F97316",
  MEDIUM: "#EAB308",
  LOW: "#16A34A",
  DEFAULT: "#2878D0",
};

function getPriorityColor(priority?: string): string {
  if (!priority) {
    return PRIORITY_COLORS.DEFAULT;
  }

  const normalized = priority.trim().toUpperCase();

  return (
    PRIORITY_COLORS[normalized] ??
    PRIORITY_COLORS.DEFAULT
  );
}

function getPriorityClass(priority?: string): string {
  if (!priority) {
    return "priority-default";
  }

  const normalized = priority.trim().toUpperCase();

  if (
    normalized === "CRITICAL" ||
    normalized === "URGENT"
  ) {
    return "priority-critical";
  }

  if (normalized === "HIGH") {
    return "priority-high";
  }

  if (normalized === "MEDIUM") {
    return "priority-medium";
  }

  if (normalized === "LOW") {
    return "priority-low";
  }

  return "priority-default";
}

/* ==========================================
   CUSTOM MAP MARKERS
========================================== */

function createMarkerIcon(
  type: MapPoint["type"] = "ORDER",
  status?: string,
  priority?: string
) {
  const normalizedStatus = status?.trim().toUpperCase();

  let markerClass = "iro-map-marker order-marker";
  let markerHTML = "";

  if (type === "VEHICLE") {
    markerClass = "iro-map-marker vehicle-marker";

    markerHTML = `
      <div
        style="
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #1D4ED8;
          border: 3px solid #FFFFFF;
          border-radius: 50%;
          box-shadow: 0 3px 12px rgba(15, 23, 42, 0.35);
          font-size: 21px;
        "
        title="Fleet Vehicle"
      >
        🚚
      </div>
    `;
  } else if (type === "CURRENT") {
    markerClass = "iro-map-marker current-marker";

    markerHTML = `
      <div
        style="
          width: 20px;
          height: 20px;
          border: 4px solid #FFFFFF;
          border-radius: 50%;
          background: #2563EB;
          box-shadow: 0 0 0 7px rgba(37, 99, 235, 0.25);
        "
      ></div>
    `;
  } else if (type === "STOP") {
    markerClass = "iro-map-marker stop-marker";

    markerHTML = `
      <div
        style="
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid #FFFFFF;
          border-radius: 50%;
          background: #7C3AED;
          color: #FFFFFF;
          font-size: 16px;
          font-weight: 800;
          box-shadow: 0 3px 10px rgba(15, 23, 42, 0.3);
        "
      >!</div>
    `;
  } else {
    const isDelivered = normalizedStatus === "DELIVERED";

    const markerColor = isDelivered
      ? "#64748B"
      : getPriorityColor(priority);

    markerClass = `iro-map-marker order-marker ${getPriorityClass(priority)}`;

    if (isDelivered) {
      markerClass += " delivered-marker";
    }

    markerHTML = `
      <div
        style="
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 3px solid #FFFFFF;
          border-radius: 50%;
          background: ${markerColor};
          box-shadow: 0 3px 10px rgba(15, 23, 42, 0.30);
          color: #FFFFFF;
          font-size: 12px;
          font-weight: 900;
        "
        title="${isDelivered ? "Delivered Order" : `${priority || "Normal"} Priority Order`}"
      >
        ${isDelivered ? "✓" : "●"}
      </div>
    `;
  }

  return L.divIcon({
    className: "iro-marker-container",

    html: `
      <div class="${markerClass}">
        ${markerHTML}
      </div>
    `,

    iconSize: [46, 46],
    iconAnchor: [23, 23],
    popupAnchor: [0, -22],
  });
}

/* ==========================================
   MAP LEGEND
========================================== */

function MapLegend() {
  const legendItems = [
    {
      label: "Critical",
      description: "Immediate attention",
      color: "#DC2626",
    },
    {
      label: "High",
      description: "High priority delivery",
      color: "#F97316",
    },
    {
      label: "Medium",
      description: "Normal scheduled priority",
      color: "#EAB308",
    },
    {
      label: "Low",
      description: "Lower priority delivery",
      color: "#16A34A",
    },
    {
      label: "Other / Not specified",
      description: "Priority not provided",
      color: "#2878D0",
    },
  ];

  return (
    <div
      className="iro-map-legend"
      style={{
        position: "absolute",
        zIndex: 1000,
        top: "14px",
        left: "14px",
        width: "205px",
        padding: "15px",
        border: "1px solid #E2E8F0",
        borderRadius: "13px",
        background: "rgba(255,255,255,0.97)",
        boxShadow: "0 4px 18px rgba(15,23,42,0.16)",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          marginBottom: "12px",
          color: "#1E293B",
          fontSize: "13px",
          fontWeight: 800,
        }}
      >
        MAP LEGEND
      </div>

      {/* VEHICLE */}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "13px",
          paddingBottom: "12px",
          borderBottom: "1px solid #E8EDF5",
        }}
      >
        <div
          style={{
            width: "32px",
            height: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "9px",
            background: "#E8F0FF",
            fontSize: "19px",
          }}
        >
          🚚
        </div>

        <div>
          <div
            style={{
              color: "#243650",
              fontSize: "12px",
              fontWeight: 800,
            }}
          >
            Vehicle
          </div>

          <div
            style={{
              marginTop: "3px",
              color: "#8996A8",
              fontSize: "10px",
            }}
          >
            Fleet truck location
          </div>
        </div>
      </div>

      {/* ORDER PRIORITIES */}

      <div
        style={{
          marginBottom: "10px",
          color: "#64748B",
          fontSize: "10px",
          fontWeight: 800,
          letterSpacing: "0.8px",
        }}
      >
        ORDER PRIORITY
      </div>

      {legendItems.map((item) => (
        <div
          key={item.label}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            marginBottom: "10px",
          }}
        >
          <div
            style={{
              width: "13px",
              height: "13px",
              flexShrink: 0,
              border: "2px solid #FFFFFF",
              borderRadius: "50%",
              background: item.color,
              boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
            }}
          />

          <div>
            <div
              style={{
                color: "#334155",
                fontSize: "11px",
                fontWeight: 750,
              }}
            >
              {item.label}
            </div>

            <div
              style={{
                marginTop: "2px",
                color: "#94A3B8",
                fontSize: "9px",
              }}
            >
              {item.description}
            </div>
          </div>
        </div>
      ))}

      {/* DELIVERED ORDER */}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginTop: "10px",
          paddingTop: "10px",
          borderTop: "1px solid #E8EDF5",
        }}
      >
        <div
          style={{
            width: "13px",
            height: "13px",
            borderRadius: "50%",
            background: "#64748B",
          }}
        />

        <span
          style={{
            color: "#64748B",
            fontSize: "10px",
            fontWeight: 700,
          }}
        >
          Delivered order
        </span>
      </div>
    </div>
  );
}

/* ==========================================
   MAIN MAP COMPONENT
========================================== */

export default function MapView({
  points = [],
  routeCoordinates,
  showRoadRoute = false,
  height = "560px",
  center = GUJARAT_CENTER,
  zoom = 7,
  fitPoints = false,
  className = "",
}: MapViewProps) {
  const [roadRoute, setRoadRoute] =
    useState<RoadRoute | null>(null);

  const [routeLoading, setRouteLoading] =
    useState(false);

  const [routeError, setRouteError] =
    useState("");

  /* ========================================
     VALIDATE MAP COORDINATES
  ======================================== */

  const visiblePoints = useMemo(() => {
    return points.filter((point) => {
      return (
        Number.isFinite(point.latitude) &&
        Number.isFinite(point.longitude) &&
        point.latitude >= -90 &&
        point.latitude <= 90 &&
        point.longitude >= -180 &&
        point.longitude <= 180
      );
    });
  }, [points]);

  /* ========================================
     PREPARE ROAD ROUTE COORDINATES
  ======================================== */

  const roadCoordinates = useMemo(() => {
    if (
      routeCoordinates &&
      routeCoordinates.length >= 2
    ) {
      return routeCoordinates;
    }

    const sortedPoints = [...visiblePoints].sort(
      (a, b) =>
        (a.sequence ?? 0) -
        (b.sequence ?? 0)
    );

    if (sortedPoints.length < 2) {
      return [];
    }

    return sortedPoints.map(
      (point) =>
        [
          point.latitude,
          point.longitude,
        ] as [number, number]
    );
  }, [routeCoordinates, visiblePoints]);

  /* ========================================
     FETCH ROAD ROUTE FROM OSRM
  ======================================== */

  useEffect(() => {
    if (
      !showRoadRoute ||
      roadCoordinates.length < 2
    ) {
      setRoadRoute(null);
      setRouteError("");
      setRouteLoading(false);

      return;
    }

    let cancelled = false;

    const loadRoute = async () => {
      setRouteLoading(true);
      setRouteError("");
      setRoadRoute(null);

      try {
        const result = await getRoadRoute({
          coordinates: roadCoordinates,
        });

        if (!cancelled) {
          setRoadRoute(result);
        }
      } catch (error) {
        console.error("OSRM route error:", error);

        if (!cancelled) {
          setRoadRoute(null);

          setRouteError(
            "Road route could not be loaded. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setRouteLoading(false);
        }
      }
    };

    void loadRoute();

    return () => {
      cancelled = true;
    };
  }, [showRoadRoute, roadCoordinates]);

  /* ========================================
     MAP RENDERING
  ======================================== */

  return (
    <div
      className={`iro-map-wrapper ${className}`}
      style={{
        height,
        position: "relative",
      }}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        minZoom={6}
        maxZoom={18}
        maxBounds={GUJARAT_BOUNDS}
        maxBoundsViscosity={0.65}
        scrollWheelZoom={true}
        zoomControl={false}
        className="iro-leaflet-map"
      >
        {/* OPENSTREETMAP TILES */}

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* ZOOM CONTROLS */}

        <ZoomControl position="topright" />

        {/* FIX MAP SIZE */}

        <MapResizeHandler />

        {/* AUTOMATIC MAP POSITION */}

        {fitPoints && (
          <FitMapToPoints points={visiblePoints} />
        )}

        {/* ORDER AND VEHICLE MARKERS */}

        {visiblePoints.map((point) => (
          <Marker
            key={`${point.type ?? "ORDER"}-${point.id}`}
            position={[
              point.latitude,
              point.longitude,
            ]}
            icon={createMarkerIcon(
              point.type,
              point.status,
              point.priority
            )}
          >
            <Popup>
              <div className="map-popup">
                <strong>
                  {point.title ||
                    point.label ||
                    point.id}
                </strong>

                {point.type === "VEHICLE" && (
                  <span>
                    Type: Fleet Vehicle 🚚
                  </span>
                )}

                {point.type !== "VEHICLE" && (
                  <span>
                    Type: Delivery Order
                  </span>
                )}

                {point.label && (
                  <span>
                    {point.label}
                  </span>
                )}

                {point.status && (
                  <span>
                    Status: {point.status}
                  </span>
                )}

                {point.priority && (
                  <span>
                    Priority: {point.priority}
                  </span>
                )}

                {point.sequence !== undefined && (
                  <span>
                    Stop #{point.sequence}
                  </span>
                )}

                <small>
                  {point.latitude.toFixed(5)}
                  ,{" "}
                  {point.longitude.toFixed(5)}
                </small>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* ROAD ROUTE */}

        {roadRoute && (
          <Polyline
            positions={roadRoute.coordinates}
            pathOptions={{
              color: "#2878d0",
              weight: 5,
              opacity: 0.85,
            }}
          />
        )}
      </MapContainer>

      {/* MAP LEGEND */}

      <MapLegend />

      {/* EMPTY MAP MESSAGE */}

      {visiblePoints.length === 0 && (
        <div className="iro-map-empty">
          <strong>
            No mapped locations yet
          </strong>

          <span>
            The Gujarat map is ready. Valid order and
            vehicle coordinates will appear here.
          </span>
        </div>
      )}

      {/* ROUTE LOADING */}

      {routeLoading && (
        <div className="map-status-card">
          Calculating road route...
        </div>
      )}

      {/* ROUTE ERROR */}

      {routeError && (
        <div className="map-status-card map-error">
          {routeError}
        </div>
      )}

      {/* ROUTE DISTANCE */}

      {roadRoute && (
        <div className="map-route-summary">
          <span>Road distance</span>

          <strong>
            {roadRoute.distance_km.toFixed(1)} km
          </strong>

          <span>Estimated driving</span>

          <strong>
            {Math.round(roadRoute.duration_min)} min
          </strong>
        </div>
      )}
    </div>
  );
}

/* ==========================================
   MAP RESIZE HANDLER
========================================== */

function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      window.clearTimeout(timer);
    };
  }, [map]);

  return null;
}

/* ==========================================
   AUTOMATIC FIT TO MAP POINTS
========================================== */

function FitMapToPoints({
  points,
}: {
  points: MapPoint[];
}) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) {
      map.setView(GUJARAT_CENTER, 7);
      return;
    }

    if (points.length === 1) {
      map.setView(
        [
          points[0].latitude,
          points[0].longitude,
        ],
        12
      );

      return;
    }

    const bounds = L.latLngBounds(
      points.map((point) => [
        point.latitude,
        point.longitude,
      ] as [number, number])
    );

    map.fitBounds(bounds, {
      padding: [45, 45],
      maxZoom: 13,
    });
  }, [map, points]);

  return null;
}

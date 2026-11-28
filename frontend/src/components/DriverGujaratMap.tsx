
import { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import L from "leaflet";

import {
  MapContainer,
  Marker,
  Popup,
  Polyline,
  TileLayer,
  useMap,
} from "react-leaflet";

import MarkerClusterGroup from "react-leaflet-cluster";

import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

import type { MapPoint } from "../types/map";
import { getRoadRoute } from "../services/mapService";

type GujaratLocation = {
  circlename: string;
  regionname: string;
  divisionname: string;
  officename: string;
  pincode: string;
  officetype: string;
  delivery: string;
  district: string;
  statename: string;
  latitude: number;
  longitude: number;
};

type DriverGujaratMapProps = {
  routePoints?: MapPoint[];
  vehiclePoints?: MapPoint[];
  routeCoordinates?: [number, number][];
};

const GUJARAT_CENTER: [number, number] = [
  22.2587,
  71.1924,
];

const AHMEDABAD_CENTER: [number, number] = [
  23.0225,
  72.5714,
];

const GUJARAT_BOUNDS: L.LatLngBoundsExpression = [
  [20.05, 68.10],
  [24.75, 74.50],
];

const normalizeText = (value: unknown): string =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const createIcon = (
  type: "office" | "stop" | "vehicle"
) => {
  const colors = {
    office: "#2878d0",
    stop: "#e58b27",
    vehicle: "#16865b",
  };

  const symbols = {
    office: "●",
    stop: "S",
    vehicle: "V",
  };

  return L.divIcon({
    className: "driver-gujarat-marker",
    html: `
      <div style="
        width: 25px;
        height: 25px;
        border: 2px solid white;
        border-radius: 50%;
        background: ${colors[type]};
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 700;
        box-shadow: 0 2px 7px rgba(0,0,0,.3);
      ">${symbols[type]}</div>
    `,
    iconSize: [25, 25],
    iconAnchor: [12, 12],
  });
};

const officeIcon = createIcon("office");
const stopIcon = createIcon("stop");
const vehicleIcon = createIcon("vehicle");

// Moves the map when a search is entered.
function SearchMapController({
  locations,
  search,
}: {
  locations: GujaratLocation[];
  search: string;
}) {
  const map = useMap();

  useEffect(() => {
    const query = normalizeText(search);

    if (!query) {
      return;
    }

    // Ahmedabad and its alternative spelling.
    const isAhmedabad =
      query.includes("ahmedabad") ||
      query.includes("ahmadabad");

    if (locations.length > 0) {
      const bounds = L.latLngBounds(
        locations.map((location) => [
          location.latitude,
          location.longitude,
        ] as L.LatLngTuple)
      );

      if (locations.length === 1) {
        map.flyTo(
          [
            locations[0].latitude,
            locations[0].longitude,
          ],
          13,
          { duration: 0.8 }
        );
      } else {
        map.flyToBounds(bounds, {
          padding: [45, 45],
          maxZoom: 12,
          duration: 0.8,
        });
      }

      return;
    }

    // Fallback to the Ahmedabad city location.
    if (isAhmedabad) {
      map.flyTo(AHMEDABAD_CENTER, 11, {
        duration: 0.8,
      });
    }
  }, [locations, search, map]);

  return null;
}

export default function DriverGujaratMap({
  routePoints = [],
  vehiclePoints = [],
  routeCoordinates,
}: DriverGujaratMapProps) {
  const [locations, setLocations] = useState<
    GujaratLocation[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [roadCoordinates, setRoadCoordinates] = useState<
    [number, number][]
  >([]);

  // Load Gujarat location CSV.
  useEffect(() => {
    let cancelled = false;

    async function loadLocations() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/data/gujarat_locations.csv"
        );

        if (!response.ok) {
          throw new Error(
            "Unable to load Gujarat location data."
          );
        }

        const csvText = await response.text();

        const result = Papa.parse<GujaratLocation>(
          csvText,
          {
            header: true,
            skipEmptyLines: true,
            transformHeader: (header) => header.trim(),
            transform: (value) => value.trim(),
          }
        );

        if (result.errors.length > 0) {
          console.warn(
            "CSV parsing warnings:",
            result.errors
          );
        }

        const validLocations = result.data
          .map((row) => ({
            ...row,
            latitude: Number(row.latitude),
            longitude: Number(row.longitude),
          }))
          .filter(
            (row) =>
              Number.isFinite(row.latitude) &&
              Number.isFinite(row.longitude) &&
              row.latitude >= 20.05 &&
              row.latitude <= 24.75 &&
              row.longitude >= 68.10 &&
              row.longitude <= 74.50
          );

        if (!cancelled) {
          setLocations(validLocations);
        }
      } catch (err) {
        console.error(
          "Gujarat map loading error:",
          err
        );

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load Gujarat locations."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadLocations();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load road route when assigned route coordinates change.
  useEffect(() => {
    let cancelled = false;

    async function loadRoadRoute() {
      setRoadCoordinates([]);

      if (
        !routeCoordinates ||
        routeCoordinates.length < 2
      ) {
        return;
      }

      try {
        const result = await getRoadRoute({
          coordinates: routeCoordinates,
        });

        if (!cancelled && result) {
          setRoadCoordinates(result.coordinates);
        }
      } catch (err) {
        console.error(
          "Driver road route error:",
          err
        );
      }
    }

    void loadRoadRoute();

    return () => {
      cancelled = true;
    };
  }, [routeCoordinates]);

  // Search offices, districts, PIN codes and divisions.
  const filteredLocations = useMemo(() => {
    const query = normalizeText(search);

    if (!query) {
      return locations;
    }

    const isAhmedabad =
      query.includes("ahmedabad") ||
      query.includes("ahmadabad");

    return locations.filter((location) => {
      const searchableFields = [
        location.officename,
        location.district,
        location.pincode,
        location.divisionname,
        location.regionname,
        location.circlename,
        location.officetype,
        location.delivery,
      ];

      const matchesNormalSearch =
        searchableFields.some((value) =>
          normalizeText(value).includes(query)
        );

      const matchesAhmedabad =
        isAhmedabad &&
        (
          normalizeText(location.district).includes(
            "ahmedabad"
          ) ||
          normalizeText(location.district).includes(
            "ahmadabad"
          ) ||
          normalizeText(location.officename).includes(
            "ahmedabad"
          ) ||
          normalizeText(location.officename).includes(
            "ahmadabad"
          )
        );

      return matchesNormalSearch || matchesAhmedabad;
    });
  }, [locations, search]);

  const isAhmedabadSearch =
    normalizeText(search).includes("ahmedabad") ||
    normalizeText(search).includes("ahmadabad");

  return (
    <div className="driver-gujarat-map">
      <div className="driver-gujarat-toolbar">
        <div className="driver-gujarat-toolbar-info">
          <strong>Gujarat location map</strong>

          <span>
            {loading
              ? "Loading locations..."
              : search.trim()
                ? `${filteredLocations.length.toLocaleString()} matching locations`
                : `${locations.length.toLocaleString()} locations available`}
          </span>
        </div>

        <div className="driver-gujarat-search">
          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search Ahmedabad, office, district or PIN code"
            aria-label="Search Gujarat locations"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="driver-gujarat-error">
          {error}
        </div>
      )}

      {!loading &&
        search.trim() &&
        filteredLocations.length === 0 && (
          <div className="driver-gujarat-no-results">
            <strong>No matching offices found.</strong>

            <span>
              {isAhmedabadSearch
                ? "The map will show the Ahmedabad city area. Check the spelling or try an office PIN code."
                : "Try another office name, district or PIN code."}
            </span>
          </div>
        )}

      <div className="driver-gujarat-map-canvas">
        <MapContainer
          center={GUJARAT_CENTER}
          zoom={7}
          minZoom={6}
          maxZoom={18}
          maxBounds={GUJARAT_BOUNDS}
          maxBoundsViscosity={0.85}
          scrollWheelZoom
          style={{
            width: "100%",
            height: "100%",
            minHeight: "600px",
          }}
        >
          <SearchMapController
            locations={filteredLocations}
            search={search}
          />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MarkerClusterGroup
            chunkedLoading
            showCoverageOnHover={false}
            spiderfyOnMaxZoom
            removeOutsideVisibleBounds
          >
            {filteredLocations.map((location, index) => (
              <Marker
                key={`${location.pincode}-${location.officename}-${index}`}
                position={[
                  location.latitude,
                  location.longitude,
                ]}
                icon={officeIcon}
              >
                <Popup>
                  <div className="driver-office-popup">
                    <strong>{location.officename}</strong>
                    <span>
                      District: {location.district}
                    </span>
                    <span>
                      PIN code: {location.pincode}
                    </span>
                    <span>
                      Office type: {location.officetype}
                    </span>
                    <span>
                      Delivery: {location.delivery}
                    </span>
                    <span>
                      Division: {location.divisionname}
                    </span>
                    <span>
                      Region: {location.regionname}
                    </span>
                    <span>
                      Coordinates: {location.latitude},{" "}
                      {location.longitude}
                    </span>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>

          {routePoints.map((point) => (
            <Marker
              key={`stop-${point.id}`}
              position={[
                point.latitude,
                point.longitude,
              ]}
              icon={stopIcon}
            >
              <Popup>
                <strong>
                  Delivery stop {point.sequence ?? ""}
                </strong>
                <br />
                {point.title ?? point.id}
                <br />
                {point.label ?? ""}
                <br />
                Status: {point.status ?? "Not available"}
              </Popup>
            </Marker>
          ))}

          {vehiclePoints.map((point) => (
            <Marker
              key={`vehicle-${point.id}`}
              position={[
                point.latitude,
                point.longitude,
              ]}
              icon={vehicleIcon}
            >
              <Popup>
                <strong>
                  {point.title ?? "Driver vehicle"}
                </strong>
                <br />
                {point.label ?? ""}
                <br />
                Status: {point.status ?? "Not available"}
              </Popup>
            </Marker>
          ))}

          {roadCoordinates.length >= 2 && (
            <Polyline
              positions={roadCoordinates}
              pathOptions={{
                color: "#16865b",
                weight: 5,
                opacity: 0.85,
              }}
            />
          )}
        </MapContainer>
      </div>

      <div className="driver-gujarat-map-footer">
        <span>
          <i className="office-dot" />
          Gujarat post offices
        </span>

        <span>
          <i className="stop-dot" />
          Assigned delivery stops
        </span>

        <span>
          <i className="vehicle-dot" />
          Your vehicle
        </span>

        <span>
          <i className="route-line" />
          Road route
        </span>
      </div>
    </div>
  );
}

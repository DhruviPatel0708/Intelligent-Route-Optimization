import type {
  MapRouteRequest,
  RoadRoute,
} from "../types/map";

const OSRM_BASE_URL =
  import.meta.env.VITE_OSRM_BASE_URL ||
  "https://router.project-osrm.org";

export async function getRoadRoute(
  request: MapRouteRequest
): Promise<RoadRoute | null> {
  if (
    !request.coordinates ||
    request.coordinates.length < 2
  ) {
    return null;
  }

  const coordinateString =
    request.coordinates
      .map(
        ([latitude, longitude]) =>
          `${longitude},${latitude}`
      )
      .join(";");

  const url =
    `${OSRM_BASE_URL}/route/v1/driving/` +
    `${coordinateString}` +
    `?overview=full&geometries=geojson&steps=true`;

  const response =
    await fetch(url);

  if (!response.ok) {
    throw new Error(
      "Unable to retrieve road route."
    );
  }

  const data =
    await response.json();

  if (
    !data.routes ||
    data.routes.length === 0
  ) {
    return null;
  }

  const route =
    data.routes[0];

  const coordinates =
    route.geometry.coordinates.map(
      (coordinate: [
        number,
        number
      ]) => [
        coordinate[1],
        coordinate[0],
      ] as [number, number]
    );

  return {
    coordinates,
    distance_km:
      route.distance / 1000,
    duration_min:
      route.duration / 60,
  };
}
import requests


OSRM_BASE_URL = "https://router.project-osrm.org"


class OSRMService:
    """
    Service responsible for obtaining road distance and
    estimated travel time from OSRM.

    OSRM provides routing information only.
    The final route decision will be made by our
    Greedy DSA algorithm in a later phase.
    """

    def __init__(self, base_url: str = OSRM_BASE_URL):
        self.base_url = base_url.rstrip("/")

    def get_route(
        self,
        start_latitude: float,
        start_longitude: float,
        end_latitude: float,
        end_longitude: float,
    ) -> dict:

        coordinates = (
            f"{start_longitude},{start_latitude};"
            f"{end_longitude},{end_latitude}"
        )

        url = f"{self.base_url}/route/v1/driving/{coordinates}"

        params = {
            "overview": "false",
            "steps": "false",
        }

        response = requests.get(
            url,
            params=params,
            timeout=15,
        )

        response.raise_for_status()

        data = response.json()

        if data.get("code") != "Ok":
            raise ValueError(
                f"OSRM routing failed: {data.get('message', 'Unknown error')}"
            )

        if not data.get("routes"):
            raise ValueError("OSRM returned no route")

        route = data["routes"][0]

        return {
            "distance_km": round(route["distance"] / 1000, 2),
            "duration_min": round(route["duration"] / 60, 2),
        }


osrm_service = OSRMService()
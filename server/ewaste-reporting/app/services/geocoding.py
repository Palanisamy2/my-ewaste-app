import httpx

from app.core.config import Settings
from app.schemas.report import GeocodeResponse

NOMINATIM_HEADERS = {"User-Agent": "eWasteCare/2.0"}


async def reverse_geocode(lat: float, lon: float, settings: Settings) -> GeocodeResponse:
    """Resolve latitude/longitude into a human-readable address."""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            if settings.opencage_api_key:
                resp = await client.get(
                    "https://api.opencagedata.com/geocode/v1/json",
                    params={"q": f"{lat},{lon}", "key": settings.opencage_api_key},
                )
                resp.raise_for_status()
                results = resp.json().get("results") or []
                if results:
                    return GeocodeResponse(
                        success=True,
                        latitude=lat,
                        longitude=lon,
                        full_address=results[0].get("formatted"),
                    )

            resp = await client.get(
                "https://nominatim.openstreetmap.org/reverse",
                params={
                    "format": "json",
                    "lat": lat,
                    "lon": lon,
                    "addressdetails": 1,
                    "accept-language": "en",
                },
                headers=NOMINATIM_HEADERS,
            )
            resp.raise_for_status()
            data = resp.json()
            address = data.get("display_name") or f"Lat: {lat}, Lon: {lon}"
            return GeocodeResponse(
                success=True,
                latitude=lat,
                longitude=lon,
                full_address=address,
            )
    except httpx.HTTPError as exc:
        return GeocodeResponse(success=False, error=f"Reverse geocoding failed: {exc}")


async def forward_geocode(
    street: str,
    city: str,
    state: str,
    country: str,
    settings: Settings,
) -> GeocodeResponse:
    """Resolve a structured street/city/state address into coordinates and formatted address."""
    query = ", ".join(part.strip() for part in (street, city, state, country) if part.strip())
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            if settings.opencage_api_key:
                resp = await client.get(
                    "https://api.opencagedata.com/geocode/v1/json",
                    params={"q": query, "key": settings.opencage_api_key},
                )
                resp.raise_for_status()
                results = resp.json().get("results") or []
                if results:
                    top = results[0]
                    geom = top.get("geometry") or {}
                    return GeocodeResponse(
                        success=True,
                        latitude=geom.get("lat"),
                        longitude=geom.get("lng"),
                        full_address=top.get("formatted") or query,
                    )

            resp = await client.get(
                "https://nominatim.openstreetmap.org/search",
                params={"format": "json", "q": query, "limit": 1},
                headers=NOMINATIM_HEADERS,
            )
            resp.raise_for_status()
            results = resp.json()
            if results:
                top = results[0]
                return GeocodeResponse(
                    success=True,
                    latitude=float(top["lat"]),
                    longitude=float(top["lon"]),
                    full_address=top.get("display_name") or query,
                )
            return GeocodeResponse(success=False, error="Location not found")
    except httpx.HTTPError as exc:
        return GeocodeResponse(success=False, error=f"Geocoding failed: {exc}")

from fastapi.testclient import TestClient

from app.schemas.report import GeocodeResponse


def test_geocode_endpoints(client: TestClient, monkeypatch) -> None:
    async def fake_reverse(lat: float, lon: float, settings):
        return GeocodeResponse(
            success=True,
            latitude=lat,
            longitude=lon,
            full_address="Anna Salai, Chennai, Tamil Nadu, India",
        )

    async def fake_forward(street: str, city: str, state: str, country: str, settings):
        return GeocodeResponse(
            success=True,
            latitude=13.0827,
            longitude=80.2707,
            full_address=f"{street}, {city}, {state}, {country}",
        )

    monkeypatch.setattr("app.routers.geocode.reverse_geocode", fake_reverse)
    monkeypatch.setattr("app.routers.geocode.forward_geocode", fake_forward)

    rev_resp = client.get("/api/geocode/reverse", params={"lat": 13.08, "lon": 80.27})
    assert rev_resp.status_code == 200
    assert rev_resp.json()["full_address"] == "Anna Salai, Chennai, Tamil Nadu, India"

    fwd_resp = client.post(
        "/api/geocode/forward",
        json={"street": "Anna Salai", "city": "Chennai", "state": "Tamil Nadu"},
    )
    assert fwd_resp.status_code == 200
    assert fwd_resp.json()["latitude"] == 13.0827

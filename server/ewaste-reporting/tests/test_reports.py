from fastapi.testclient import TestClient

from app.models.user import User
from app.schemas.report import ImageDetectionResult


def test_reports_require_authentication(client: TestClient) -> None:
    resp = client.get("/api/send/reports")
    assert resp.status_code == 401


def test_analyze_and_create_report_flow(
    client: TestClient,
    auth_headers: dict[str, str],
    staff_headers: dict[str, str],
    test_user: User,
    staff_user: User,
    monkeypatch,
) -> None:
    async def fake_detect(filename: str, content: bytes, content_type: str, settings):
        return ImageDetectionResult(
            filename=filename,
            predictions=[{"class": "Washing Machine", "confidence": 0.92}],
            predicted_class="Washing Machine",
            is_ewaste=True,
            confidence=0.92,
            co2_kg=5.0,
        )

    monkeypatch.setattr("app.routers.reports.detect_ewaste_bytes", fake_detect)

    analyze_resp = client.post(
        "/api/reports",
        headers=auth_headers,
        data={"location": "Chennai, India", "description": "Old washing machine"},
        files={"images": ("washer.jpg", b"fake-jpeg-bytes", "image/jpeg")},
    )
    assert analyze_resp.status_code == 200
    body = analyze_resp.json()
    img_result = body["data"]["images"][0]
    assert img_result["predicted_class"] == "Washing Machine"
    assert img_result["is_ewaste"] is True
    assert img_result["co2_kg"] == 5.0

    create_resp = client.post(
        "/api/send/reports",
        headers=auth_headers,
        data={
            "location": "Chennai, India",
            "description": "Old washing machine",
            "predictions": "Washing Machine",
            "latitude": "13.0827",
            "longitude": "80.2707",
        },
        files={"images": ("washer.jpg", b"fake-jpeg-bytes", "image/jpeg")},
    )
    assert create_resp.status_code == 201
    created = create_resp.json()
    assert created["status"] == "pending"
    assert created["co2_saved_kg"] == 5.0
    assert created["images"][0].startswith("/uploads/")

    profile_resp = client.get(
        f"/api/reports/profile/{test_user.id}",
        headers=auth_headers,
    )
    assert profile_resp.status_code == 200
    rows = profile_resp.json()
    assert len(rows) == 1
    assert "password" not in rows[0]
    assert rows[0]["prediction"] == "Washing Machine"

    # Another non-staff user cannot access someone else's profile reports
    forbidden_resp = client.get(
        f"/api/reports/profile/{staff_user.id}",
        headers=auth_headers,
    )
    assert forbidden_resp.status_code == 403

    # Regular user cannot mark report completed; collector/staff can
    report_id = created["report_id"]
    user_status_resp = client.patch(
        f"/api/reports/{report_id}/status",
        headers=auth_headers,
        json={"status": "completed"},
    )
    assert user_status_resp.status_code == 403

    staff_status_resp = client.patch(
        f"/api/reports/{report_id}/status",
        headers=staff_headers,
        json={"status": "completed"},
    )
    assert staff_status_resp.status_code == 200
    assert staff_status_resp.json()["status"] == "completed"

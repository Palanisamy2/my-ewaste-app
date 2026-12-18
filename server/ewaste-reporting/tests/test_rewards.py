from fastapi.testclient import TestClient

from app.models.report import Report
from app.models.user import User


def test_rewards_summary_with_normalized_labels(
    client: TestClient,
    auth_headers: dict[str, str],
    db_session,
    test_user: User,
) -> None:
    db_session.add_all(
        [
            Report(
                userid=test_user.id,
                location="Chennai",
                description="Broken washing machine",
                images=["/uploads/a.jpg"],
                prediction="Washing Machine",
                status="completed",
                co2_saved_kg=5.0,
            ),
            Report(
                userid=test_user.id,
                location="Chennai",
                description="Old keyboard",
                images=["/uploads/b.jpg"],
                prediction="Keyboard",
                status="pending",
                co2_saved_kg=0.3,
            ),
            Report(
                userid=test_user.id,
                location="Chennai",
                description="Old phone",
                images=["/uploads/c.jpg"],
                prediction="Mobile",
                status="scheduled",
                co2_saved_kg=0.5,
            ),
        ]
    )
    db_session.commit()

    resp = client.get("/api/rewards/me", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_reports"] == 3
    assert data["completed_pickups"] == 1
    assert data["pending_reports"] == 2
    assert data["total_co2_saved_kg"] == 5.8

    unlocked = {b["title"]: b["unlocked"] for b in data["badges"]}
    assert unlocked["Bronze Badge"] is True
    assert unlocked["Silver Saver"] is True
    assert unlocked["Eco Hero"] is False

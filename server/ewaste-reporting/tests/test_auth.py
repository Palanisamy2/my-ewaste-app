from fastapi.testclient import TestClient


def test_signup_and_login_flow(client: TestClient) -> None:
    signup_resp = client.post(
        "/api/auth/signup",
        json={
            "username": "alice",
            "email": "alice@example.com",
            "password": "password123",
            "phone": "9876543210",
            "location": "Bengaluru",
        },
    )
    assert signup_resp.status_code == 201
    data = signup_resp.json()
    assert data["userId"] > 0
    assert data["username"] == "alice"

    dup_resp = client.post(
        "/api/auth/signup",
        json={
            "username": "alice",
            "email": "alice@example.com",
            "password": "password123",
        },
    )
    assert dup_resp.status_code == 409

    login_resp = client.post(
        "/api/auth/login",
        json={"username": "alice", "password": "password123"},
    )
    assert login_resp.status_code == 200
    login_data = login_resp.json()
    assert "token" in login_data
    assert login_data["userId"] == data["userId"]
    assert login_data["role"] == "user"


def test_login_invalid_credentials(client: TestClient) -> None:
    resp = client.post(
        "/api/auth/login",
        json={"username": "nonexistent", "password": "wrong"},
    )
    assert resp.status_code == 401


def test_profile_me_update_and_password_change(
    client: TestClient,
    auth_headers: dict[str, str],
) -> None:
    me_resp = client.get("/api/auth/me", headers=auth_headers)
    assert me_resp.status_code == 200
    me_data = me_resp.json()
    assert me_data["username"] == "eco_citizen"
    assert "password" not in me_data

    patch_resp = client.patch(
        "/api/auth/me",
        headers=auth_headers,
        json={"location": "Coimbatore", "phone": "+919000011111"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["location"] == "Coimbatore"

    bad_pw_resp = client.post(
        "/api/auth/change-password",
        headers=auth_headers,
        json={"current_password": "wrong", "new_password": "newpassword123"},
    )
    assert bad_pw_resp.status_code == 400

    pw_resp = client.post(
        "/api/auth/change-password",
        headers=auth_headers,
        json={"current_password": "secret123", "new_password": "newpassword123"},
    )
    assert pw_resp.status_code == 200

    relogin = client.post(
        "/api/auth/login",
        json={"username": "eco_citizen", "password": "newpassword123"},
    )
    assert relogin.status_code == 200

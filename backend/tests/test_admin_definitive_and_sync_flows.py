import os
import time
import uuid

import pytest
import requests


# Definitive admin auth + admin panel + sync events regression flows
BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")


@pytest.fixture(scope="session")
def base_url():
    if not BASE_URL:
        pytest.skip("REACT_APP_BACKEND_URL is not set")
    return BASE_URL.rstrip("/")


@pytest.fixture
def api_client():
    session = requests.Session()
    session.headers.update({"Accept": "application/json"})
    return session


@pytest.fixture(scope="session")
def definitive_admin_credentials():
    return [
        {"username": "ALEX", "password": "ALEX1"},
        {"username": "PABLO", "password": "PABLO1"},
        {"username": "ADMIN", "password": "ADMIN1"},
    ]


@pytest.fixture(scope="session")
def temp_admin_credentials():
    return {"username": "admin-zitro", "password": "ZitroAdmin2026!"}


def _admin_login(api_client, base_url, credentials):
    return api_client.post(f"{base_url}/api/auth/admin/login", json=credentials)


def _admin_headers(api_client, base_url, credentials):
    login_response = _admin_login(api_client, base_url, credentials)
    assert login_response.status_code == 200
    payload = login_response.json()
    assert payload["user"]["role"] == "admin"
    assert payload["user"]["username"] == credentials["username"]
    assert isinstance(payload.get("token"), str) and len(payload["token"]) > 10
    return {"Authorization": f"Bearer {payload['token']}"}


@pytest.mark.parametrize(
    "credentials",
    [
        {"username": "ALEX", "password": "ALEX1"},
        {"username": "PABLO", "password": "PABLO1"},
        {"username": "ADMIN", "password": "ADMIN1"},
    ],
)
def test_definitive_admin_login_works(api_client, base_url, credentials):
    response = _admin_login(api_client, base_url, credentials)
    assert response.status_code == 200
    payload = response.json()
    assert payload["user"]["username"] == credentials["username"]
    assert payload["user"]["role"] == "admin"


def test_temporary_admin_login_is_blocked(api_client, base_url, temp_admin_credentials):
    response = _admin_login(api_client, base_url, temp_admin_credentials)
    assert response.status_code == 401
    payload = response.json()
    assert "detail" in payload


def test_admin_overview_and_admin_list_show_multiple_admins(api_client, base_url):
    headers = _admin_headers(api_client, base_url, {"username": "ADMIN", "password": "ADMIN1"})

    overview_response = api_client.get(f"{base_url}/api/admin/overview", headers=headers)
    assert overview_response.status_code == 200
    overview = overview_response.json()
    assert isinstance(overview["admins_count"], int)
    assert overview["admins_count"] >= 3
    assert isinstance(overview["pending_syncs_count"], int)
    assert overview["sheets"]["configured"] is True

    admins_response = api_client.get(f"{base_url}/api/admin/admins", headers=headers)
    assert admins_response.status_code == 200
    admins = admins_response.json()
    usernames = {item["username"] for item in admins}
    assert {"ALEX", "PABLO", "ADMIN"}.issubset(usernames)
    assert len(admins) >= 3


def test_admin_can_create_new_admin_and_persist_in_list(api_client, base_url):
    headers = _admin_headers(api_client, base_url, {"username": "ADMIN", "password": "ADMIN1"})

    unique = uuid.uuid4().hex[:8]
    payload = {"username": f"TEST_ADMIN_{unique}", "password": "TESTPASS123"}

    create_response = api_client.post(f"{base_url}/api/admin/admins", json=payload, headers=headers)
    assert create_response.status_code == 200
    created = create_response.json()
    assert created["username"] == payload["username"]
    assert created["source"] == "manual"

    list_response = api_client.get(f"{base_url}/api/admin/admins", headers=headers)
    assert list_response.status_code == 200
    admins = list_response.json()
    persisted = next((item for item in admins if item["id"] == created["id"]), None)
    assert persisted is not None
    assert persisted["username"] == payload["username"]


def test_sync_events_include_valid_status_and_attempt_metadata(api_client, base_url):
    headers = _admin_headers(api_client, base_url, {"username": "ADMIN", "password": "ADMIN1"})

    unique = uuid.uuid4().hex[:8]
    contact_payload = {
        "name": f"TEST Sync {unique}",
        "institution": "TEST Sync Institution",
        "email": f"test.sync.{unique}@example.com",
        "profile": "Directivo",
        "interest_area": "Seguimiento",
        "message": "Mensaje de prueba para validar sincronización con reintentos automáticos.",
    }
    create_contact = api_client.post(f"{base_url}/api/contact", json=contact_payload)
    assert create_contact.status_code == 200

    time.sleep(3)
    sync_response = api_client.get(f"{base_url}/api/admin/sync-events", headers=headers)
    assert sync_response.status_code == 200
    events = sync_response.json()
    assert isinstance(events, list)
    assert len(events) > 0

    latest = events[0]
    assert latest["status"] in ["success", "pending"]
    assert isinstance(latest["attempts"], int)
    assert latest["max_attempts"] == 5

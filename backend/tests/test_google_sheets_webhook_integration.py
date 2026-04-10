import os
import time
import uuid
from pathlib import Path

import pytest
import requests


# Google Sheets (Apps Script webhook) + core backend regression flows
BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
CREDENTIALS_FILE = Path("/app/memory/test_credentials.md")
BACKEND_ERR_LOG = Path("/var/log/supervisor/backend.err.log")


def _read_credentials_from_memory() -> tuple[dict, dict]:
    if not CREDENTIALS_FILE.exists():
        pytest.skip("Missing /app/memory/test_credentials.md")

    content = CREDENTIALS_FILE.read_text(encoding="utf-8")
    admin_user = None
    admin_pass = None
    user_email = None
    user_pass = None

    for line in content.splitlines():
        normalized = line.strip().lower()
        raw = line.strip()
        if normalized.startswith("- usuario:") and admin_user is None:
            admin_user = raw.split(":", 1)[1].strip()
        elif normalized.startswith("- contraseña:") and admin_pass is None and admin_user:
            admin_pass = raw.split(":", 1)[1].strip()
        elif normalized.startswith("- correo:") and user_email is None:
            user_email = raw.split(":", 1)[1].strip()
        elif normalized.startswith("- contraseña:") and user_pass is None and user_email:
            user_pass = raw.split(":", 1)[1].strip()

    if not all([admin_user, admin_pass, user_email, user_pass]):
        pytest.skip("Could not parse required credentials from /app/memory/test_credentials.md")

    return (
        {"username": admin_user, "password": admin_pass},
        {"email": user_email, "password": user_pass},
    )


def _sync_ok_count(kind: str) -> int:
    if not BACKEND_ERR_LOG.exists():
        return 0
    data = BACKEND_ERR_LOG.read_text(encoding="utf-8", errors="ignore")
    return data.count(f"Apps Script sync ok: {kind}")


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
def admin_credentials():
    admin, _ = _read_credentials_from_memory()
    return admin


@pytest.fixture(scope="session")
def existing_user_credentials():
    _, user = _read_credentials_from_memory()
    return user


def _login_admin_token(api_client, base_url, admin_credentials) -> str:
    response = api_client.post(f"{base_url}/api/auth/admin/login", json=admin_credentials)
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["role"] == "admin"
    return data["token"]


def test_admin_overview_reports_google_sheets_connected(api_client, base_url, admin_credentials):
    token = _login_admin_token(api_client, base_url, admin_credentials)
    response = api_client.get(f"{base_url}/api/admin/overview", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["sheets"]["configured"] is True
    assert "Google Sheets" in payload["sheets"]["message"]


def test_user_registration_triggers_apps_script_sync_ok_log(api_client, base_url):
    before = _sync_ok_count("users")

    unique = uuid.uuid4().hex[:8]
    phone = f"57310{int(time.time()) % 1000000:06d}"
    register_payload = {
        "name": f"TEST GS User {unique}",
        "email": f"test.gs.user.{unique}@example.com",
        "institution": "TEST GS Institution",
        "phone": phone,
    }

    register_response = api_client.post(f"{base_url}/api/auth/register", json=register_payload)
    assert register_response.status_code == 200
    register_data = register_response.json()
    assert register_data["user"]["email"] == register_payload["email"].lower()
    assert register_data["user"]["phone"] == phone

    time.sleep(3)
    after = _sync_ok_count("users")
    assert after >= before + 1


def test_contact_form_triggers_apps_script_sync_ok_log(api_client, base_url):
    before = _sync_ok_count("contacts")

    unique = uuid.uuid4().hex[:8]
    payload = {
        "name": f"TEST Contact {unique}",
        "institution": "TEST Contact Institution",
        "email": f"test.gs.contact.{unique}@example.com",
        "profile": "Directivo",
        "interest_area": "Evaluación",
        "message": "Mensaje de prueba para validar sincronización real a Google Sheets.",
    }

    response = api_client.post(f"{base_url}/api/contact", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == payload["email"].lower()
    assert data["status"] == "received"

    time.sleep(3)
    after = _sync_ok_count("contacts")
    assert after >= before + 1


def test_authenticated_download_triggers_apps_script_sync_ok_log(api_client, base_url, existing_user_credentials):
    before = _sync_ok_count("downloads")

    login_response = api_client.post(f"{base_url}/api/auth/login", json=existing_user_credentials)
    assert login_response.status_code == 200
    user_token = login_response.json()["token"]

    resources_response = api_client.get(f"{base_url}/api/resources")
    assert resources_response.status_code == 200
    resources = resources_response.json()
    assert isinstance(resources, list) and len(resources) > 0

    slug = resources[0]["slug"]
    download_response = api_client.get(
        f"{base_url}/api/resources/{slug}/download",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert download_response.status_code == 200
    assert "attachment" in download_response.headers.get("content-disposition", "").lower()

    time.sleep(3)
    after = _sync_ok_count("downloads")
    assert after >= before + 1


def test_core_public_endpoints_remain_operational(api_client, base_url):
    portal_response = api_client.get(f"{base_url}/api/portal")
    assert portal_response.status_code == 200
    portal = portal_response.json()
    assert "hero" in portal
    assert isinstance(portal.get("featured_resources"), list)

    resources_response = api_client.get(f"{base_url}/api/resources", params={"audience": "todos"})
    assert resources_response.status_code == 200
    resources = resources_response.json()
    assert isinstance(resources, list)

    status_response = api_client.get(f"{base_url}/api/status")
    assert status_response.status_code == 200
    assert isinstance(status_response.json(), list)

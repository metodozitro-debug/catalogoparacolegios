import os
import time
import uuid
from pathlib import Path

import pytest
import requests


# Multimedia + Christian resources critical API flows
BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
CREDENTIALS_FILE = Path("/app/memory/test_credentials.md")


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
def user_credentials():
    _, user = _read_credentials_from_memory()
    return user


def _login_admin_token(api_client, base_url, admin_credentials):
    response = api_client.post(f"{base_url}/api/auth/admin/login", json=admin_credentials)
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["role"] == "admin"
    assert isinstance(data["token"], str) and len(data["token"]) > 10
    return data["token"]


def _login_user_token(api_client, base_url, user_credentials):
    response = api_client.post(f"{base_url}/api/auth/login", json=user_credentials)
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["role"] == "user"
    assert isinstance(data["token"], str) and len(data["token"]) > 10
    return data["token"]


def _resolve_christian_category_key(api_client, base_url, admin_headers):
    categories_response = api_client.get(f"{base_url}/api/admin/categories", headers=admin_headers)
    assert categories_response.status_code == 200
    categories = categories_response.json()
    assert isinstance(categories, list) and len(categories) > 0

    christian = next((item for item in categories if item.get("key") == "cristiano"), None)
    if christian:
        return christian["key"]
    return categories[0]["key"]


def _create_admin_media_resource(api_client, base_url, admin_headers, category_key, fmt, mime, body_bytes):
    unique = f"{fmt.lower()}-{int(time.time())}-{uuid.uuid4().hex[:6]}"
    payload = {
        "title": f"TEST multimedia {fmt} {unique}",
        "description": f"TEST recurso multimedia {fmt} para validacion de stream y descarga.",
        "category_key": category_key,
        "resource_type": "Podcast" if fmt != "MP4" else "Video",
        "format_value": fmt,
        "featured": "false",
    }
    files = {
        "file": (f"test-{unique}.{fmt.lower()}", body_bytes, mime),
    }

    create_response = api_client.post(
        f"{base_url}/api/admin/resources",
        data=payload,
        files=files,
        headers=admin_headers,
    )
    assert create_response.status_code == 200
    created = create_response.json()

    assert created["format"] == fmt
    assert created["has_custom_file"] is True
    assert isinstance(created["slug"], str) and len(created["slug"]) > 0
    if fmt == "MP4":
        assert created["media_kind"] == "video"
    else:
        assert created["media_kind"] == "audio"

    return created


@pytest.mark.parametrize(
    "fmt,mime,file_bytes,expected_content_type",
    [
        ("WAV", "audio/wav", b"RIFF\x24\x00\x00\x00WAVEfmt ", "audio/wav"),
        ("MP4", "video/mp4", b"\x00\x00\x00\x18ftypmp42", "video/mp4"),
    ],
)
def test_admin_create_multimedia_then_stream_with_content_type(
    api_client,
    base_url,
    admin_credentials,
    fmt,
    mime,
    file_bytes,
    expected_content_type,
):
    admin_token = _login_admin_token(api_client, base_url, admin_credentials)
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    category_key = _resolve_christian_category_key(api_client, base_url, admin_headers)

    created = _create_admin_media_resource(api_client, base_url, admin_headers, category_key, fmt, mime, file_bytes)

    resources_response = api_client.get(f"{base_url}/api/resources", params={"audience": category_key})
    assert resources_response.status_code == 200
    resources = resources_response.json()
    persisted = next((item for item in resources if item["id"] == created["id"]), None)
    assert persisted is not None
    assert persisted["has_custom_file"] is True
    assert persisted["format"] == fmt

    stream_response = api_client.get(f"{base_url}/api/resources/{created['slug']}/stream")
    assert stream_response.status_code == 200
    assert expected_content_type in stream_response.headers.get("content-type", "")
    assert len(stream_response.content) > 0


def test_authenticated_user_can_download_multimedia_file(
    api_client,
    base_url,
    admin_credentials,
    user_credentials,
):
    admin_token = _login_admin_token(api_client, base_url, admin_credentials)
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    category_key = _resolve_christian_category_key(api_client, base_url, admin_headers)

    created = _create_admin_media_resource(
        api_client,
        base_url,
        admin_headers,
        category_key,
        "MP3",
        "audio/mpeg",
        b"ID3\x04\x00\x00\x00\x00\x00\x21",
    )

    user_token = _login_user_token(api_client, base_url, user_credentials)
    user_headers = {"Authorization": f"Bearer {user_token}"}

    download_response = api_client.get(f"{base_url}/api/resources/{created['slug']}/download", headers=user_headers)
    assert download_response.status_code == 200
    content_disposition = download_response.headers.get("content-disposition", "")
    assert "attachment" in content_disposition.lower()
    assert len(download_response.content) > 0

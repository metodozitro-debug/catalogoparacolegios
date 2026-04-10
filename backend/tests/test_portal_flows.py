import os
import time
import uuid

import pytest
import requests


# Core portal + admin integration flow tests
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
def admin_credentials():
    return {
        "username": "admin-zitro",
        "password": "ZitroAdmin2026!",
    }


@pytest.fixture(scope="session")
def existing_user_credentials():
    return {
        "email": "laura.admin@example.com",
        "password": "573001112233",
    }


def login_admin_token(api_client, base_url, admin_credentials):
    response = api_client.post(f"{base_url}/api/auth/admin/login", json=admin_credentials)
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["role"] == "admin"
    assert isinstance(data["token"], str) and len(data["token"]) > 10
    return data["token"]


def test_admin_login_and_dashboard_endpoints(api_client, base_url, admin_credentials):
    admin_token = login_admin_token(api_client, base_url, admin_credentials)
    auth_headers = {"Authorization": f"Bearer {admin_token}"}

    me_response = api_client.get(f"{base_url}/api/auth/me", headers=auth_headers)
    assert me_response.status_code == 200
    me_data = me_response.json()
    assert me_data["role"] == "admin"
    assert me_data["username"] == admin_credentials["username"]

    overview_response = api_client.get(f"{base_url}/api/admin/overview", headers=auth_headers)
    assert overview_response.status_code == 200
    overview = overview_response.json()
    assert isinstance(overview["users_count"], int)
    assert isinstance(overview["downloads_count"], int)
    assert "sheets" in overview
    assert "configured" in overview["sheets"]
    assert "message" in overview["sheets"]

    resources_response = api_client.get(f"{base_url}/api/admin/resources", headers=auth_headers)
    categories_response = api_client.get(f"{base_url}/api/admin/categories", headers=auth_headers)
    users_response = api_client.get(f"{base_url}/api/admin/users", headers=auth_headers)
    downloads_response = api_client.get(f"{base_url}/api/admin/downloads", headers=auth_headers)
    contacts_response = api_client.get(f"{base_url}/api/admin/contacts", headers=auth_headers)

    assert resources_response.status_code == 200
    assert categories_response.status_code == 200
    assert users_response.status_code == 200
    assert downloads_response.status_code == 200
    assert contacts_response.status_code == 200

    assert isinstance(resources_response.json(), list)
    assert isinstance(categories_response.json(), list)
    assert isinstance(users_response.json(), list)
    assert isinstance(downloads_response.json(), list)
    assert isinstance(contacts_response.json(), list)


def test_create_category_and_verify_list(api_client, base_url, admin_credentials):
    admin_token = login_admin_token(api_client, base_url, admin_credentials)
    auth_headers = {"Authorization": f"Bearer {admin_token}"}

    suffix = str(int(time.time()))
    payload = {
        "label": f"TEST Categoria {suffix}",
        "profile": "TEST Perfil",
        "description": "TEST descripcion para validar creacion de categoria en panel.",
    }

    create_response = api_client.post(f"{base_url}/api/admin/categories", json=payload, headers=auth_headers)
    assert create_response.status_code == 200
    created = create_response.json()
    assert created["label"] == payload["label"]
    assert created["profile"] == payload["profile"]
    assert created["key"].startswith("test-categoria")

    list_response = api_client.get(f"{base_url}/api/admin/categories", headers=auth_headers)
    assert list_response.status_code == 200
    categories = list_response.json()
    found = next((item for item in categories if item["id"] == created["id"]), None)
    assert found is not None
    assert found["description"] == payload["description"]


def test_create_and_update_resource_without_file(api_client, base_url, admin_credentials):
    admin_token = login_admin_token(api_client, base_url, admin_credentials)
    auth_headers = {"Authorization": f"Bearer {admin_token}"}

    categories_response = api_client.get(f"{base_url}/api/admin/categories", headers=auth_headers)
    assert categories_response.status_code == 200
    categories = categories_response.json()
    assert len(categories) > 0
    category_key = categories[0]["key"]

    unique = str(uuid.uuid4())[:8]
    create_payload = {
        "title": f"TEST recurso {unique}",
        "description": "TEST recurso creado desde pytest sin archivo real.",
        "category_key": category_key,
        "resource_type": "Guía",
        "format_value": "PDF",
        "featured": "false",
    }

    create_response = api_client.post(
        f"{base_url}/api/admin/resources",
        data=create_payload,
        headers=auth_headers,
    )
    assert create_response.status_code == 200
    created = create_response.json()
    assert created["title"] == create_payload["title"]
    assert created["has_custom_file"] is False

    update_payload = {
        "title": f"TEST recurso actualizado {unique}",
        "description": "TEST descripcion actualizada para recurso sin archivo.",
        "category_key": category_key,
        "resource_type": "Plantilla",
        "format_value": "DOCX",
        "featured": "true",
    }
    update_response = api_client.put(
        f"{base_url}/api/admin/resources/{created['id']}",
        data=update_payload,
        headers=auth_headers,
    )
    assert update_response.status_code == 200
    updated = update_response.json()
    assert updated["id"] == created["id"]
    assert updated["title"] == update_payload["title"]
    assert updated["resource_type"] == update_payload["resource_type"]
    assert updated["format"] == "DOCX"

    list_response = api_client.get(f"{base_url}/api/admin/resources", headers=auth_headers)
    assert list_response.status_code == 200
    resources = list_response.json()
    persisted = next((item for item in resources if item["id"] == created["id"]), None)
    assert persisted is not None
    assert persisted["title"] == update_payload["title"]


def test_user_register_then_login_with_phone_password(api_client, base_url):
    unique = str(uuid.uuid4())[:8]
    phone = f"57300{int(time.time()) % 1000000:06d}"
    register_payload = {
        "name": f"TEST Usuario {unique}",
        "email": f"test.user.{unique}@example.com",
        "institution": "TEST Institucion",
        "phone": phone,
    }

    register_response = api_client.post(f"{base_url}/api/auth/register", json=register_payload)
    assert register_response.status_code == 200
    register_data = register_response.json()
    assert register_data["user"]["email"] == register_payload["email"].lower()
    assert register_data["user"]["phone"] == phone
    assert isinstance(register_data["token"], str)

    login_payload = {"email": register_payload["email"], "password": phone}
    login_response = api_client.post(f"{base_url}/api/auth/login", json=login_payload)
    assert login_response.status_code == 200
    login_data = login_response.json()
    assert login_data["user"]["email"] == register_payload["email"].lower()
    assert login_data["user"]["name"] == register_payload["name"]


def test_download_requires_auth(api_client, base_url):
    resources_response = api_client.get(f"{base_url}/api/resources")
    assert resources_response.status_code == 200
    resources = resources_response.json()
    assert len(resources) > 0
    slug = resources[0]["slug"]

    download_response = api_client.get(f"{base_url}/api/resources/{slug}/download")
    assert download_response.status_code == 401
    detail = download_response.json().get("detail")
    assert isinstance(detail, str)


def test_authenticated_download_registers_log(api_client, base_url, existing_user_credentials, admin_credentials):
    user_login = api_client.post(f"{base_url}/api/auth/login", json=existing_user_credentials)
    assert user_login.status_code == 200
    user_token = user_login.json()["token"]

    admin_token = login_admin_token(api_client, base_url, admin_credentials)
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    before_logs = api_client.get(f"{base_url}/api/admin/downloads", headers=admin_headers)
    assert before_logs.status_code == 200
    before_count = len(before_logs.json())

    resources_response = api_client.get(f"{base_url}/api/resources")
    assert resources_response.status_code == 200
    resources = resources_response.json()
    assert len(resources) > 0
    slug = resources[0]["slug"]

    user_headers = {"Authorization": f"Bearer {user_token}"}
    download_response = api_client.get(f"{base_url}/api/resources/{slug}/download", headers=user_headers)
    assert download_response.status_code == 200
    assert download_response.headers.get("content-disposition")

    after_logs = api_client.get(f"{base_url}/api/admin/downloads", headers=admin_headers)
    assert after_logs.status_code == 200
    downloads = after_logs.json()
    assert len(downloads) >= before_count + 1
    latest = downloads[0]
    assert "resource_title" in latest
    assert "email" in latest

import asyncio
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
from typing import List, Literal, Optional
from unicodedata import normalize
from urllib.parse import quote
from urllib.request import Request, urlopen
import logging
import os
import re
import shutil
import uuid

import jwt
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse, PlainTextResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from starlette.middleware.cors import CORSMiddleware

from catalog_data import IMPLEMENTATION_STEPS, NEWS_EVENTS, PORTAL_OVERVIEW, RESOURCES, SECTIONS, SPOTLIGHT_SECTIONS


ROOT_DIR = Path(__file__).parent
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
db_name = os.environ["DB_NAME"]
jwt_secret = os.environ["JWT_SECRET"]
temp_admin_username = os.environ["TEMP_ADMIN_USERNAME"]
temp_admin_password = os.environ["TEMP_ADMIN_PASSWORD"]
apps_script_webhook_url = os.environ.get("APPS_SCRIPT_WEBHOOK_URL")
apps_script_webhook_secret = os.environ.get("APPS_SCRIPT_WEBHOOK_SECRET")
definitive_admins_raw = os.environ.get("DEFINITIVE_ADMINS_JSON", "[]")
temp_admin_active = os.environ.get("TEMP_ADMIN_ACTIVE", "true").lower() == "true"

client = AsyncIOMotorClient(mongo_url)
db = client[db_name]
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

JWT_ALGORITHM = "HS256"
USER_ROLE = "user"
ADMIN_ROLE = "admin"
MEDIA_FORMATS = {"MP4": "video", "MP3": "audio", "WAV": "audio", "OGG": "audio"}

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


class CategoryItem(BaseModel):
    id: str
    key: str
    label: str
    profile: str
    description: str
    resource_count: int


class ResourceItem(BaseModel):
    id: str
    title: str
    slug: str
    description: str
    audience_key: str
    audience_label: str
    profile_label: str
    area_label: str
    resource_type: str
    format: str
    file_size: str
    featured: bool
    has_custom_file: bool = False
    media_kind: Optional[str] = None


class StatItem(BaseModel):
    label: str
    value: str


class ProfileItem(BaseModel):
    key: str
    label: str
    profile: str
    description: str
    resource_count: int


class SpotlightItem(BaseModel):
    title: str
    description: str


class StepItem(BaseModel):
    step: str
    title: str
    description: str


class NewsEventItem(BaseModel):
    id: str
    type: str
    title: str
    date: str
    summary: str


class HeroItem(BaseModel):
    eyebrow: str
    title: str
    subtitle: str


class PortalOverviewResponse(BaseModel):
    hero: HeroItem
    stats: List[StatItem]
    profiles: List[ProfileItem]
    spotlights: List[SpotlightItem]
    implementation_steps: List[StepItem]
    news_events: List[NewsEventItem]
    featured_resources: List[ResourceItem]


class ContactRequestCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    institution: str = Field(min_length=2, max_length=160)
    email: EmailStr
    profile: str = Field(min_length=2, max_length=120)
    interest_area: str = Field(min_length=2, max_length=120)
    message: str = Field(min_length=10, max_length=1200)


class ContactRequestResponse(BaseModel):
    id: str
    name: str
    institution: str
    email: EmailStr
    profile: str
    interest_area: str
    message: str
    status: Literal["received"]
    created_at: datetime


class UserRegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    institution: str = Field(min_length=2, max_length=160)
    phone: str = Field(min_length=7, max_length=30)


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=7, max_length=30)


class AdminLoginRequest(BaseModel):
    username: str = Field(min_length=3, max_length=80)
    password: str = Field(min_length=4, max_length=120)


class SessionUser(BaseModel):
    id: str
    role: str
    name: str
    email: Optional[EmailStr] = None
    institution: Optional[str] = None
    phone: Optional[str] = None
    username: Optional[str] = None


class AuthResponse(BaseModel):
    token: str
    user: SessionUser


class SheetStatus(BaseModel):
    configured: bool
    message: str


class AdminOverviewResponse(BaseModel):
    admins_count: int
    users_count: int
    downloads_count: int
    contacts_count: int
    resources_count: int
    categories_count: int
    pending_syncs_count: int
    sheets: SheetStatus


class DownloadRecord(BaseModel):
    id: str
    downloaded_at: str
    user_id: str
    name: str
    email: str
    institution: str
    phone: str
    resource_id: str
    resource_title: str
    category: str
    file_name: str
    file_url: str


class UserRecord(BaseModel):
    id: str
    created_at: str
    name: str
    email: str
    institution: str
    phone: str
    role: str
    status: str
    last_login_at: Optional[str] = None


class ContactRecord(BaseModel):
    id: str
    created_at: str
    name: str
    institution: str
    email: str
    profile: str
    interest_area: str
    message: str
    status: str


class CategoryCreateRequest(BaseModel):
    label: str = Field(min_length=2, max_length=120)
    profile: str = Field(min_length=2, max_length=120)
    description: str = Field(min_length=10, max_length=500)


class AdminCreateRequest(BaseModel):
    username: str = Field(min_length=3, max_length=80)
    password: str = Field(min_length=4, max_length=120)


class AdminRecord(BaseModel):
    id: str
    username: str
    name: str
    created_at: str
    source: str


class SyncEventRecord(BaseModel):
    id: str
    kind: str
    action: str
    status: str
    attempts: int
    max_attempts: int
    last_error: str
    target_id: str
    target_label: str
    created_at: str
    updated_at: str


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def iso_now() -> str:
    return now_utc().isoformat()


def normalize_key(value: str) -> str:
    normalized = normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    normalized = re.sub(r"[^a-zA-Z0-9]+", "-", normalized).strip("-")
    return normalized.lower()


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(subject_id: str, role: str, name: str) -> str:
    payload = {
        "sub": subject_id,
        "role": role,
        "name": name,
        "exp": now_utc() + timedelta(days=7),
    }
    return jwt.encode(payload, jwt_secret, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> dict:
    try:
        return jwt.decode(token, jwt_secret, algorithms=[JWT_ALGORITHM])
    except jwt.InvalidTokenError as error:
        raise HTTPException(status_code=401, detail="Sesión inválida") from error


def get_sheet_status() -> SheetStatus:
    if apps_script_webhook_url and apps_script_webhook_secret:
        return SheetStatus(configured=True, message="Google Sheets conectado mediante Apps Script.")

    return SheetStatus(
        configured=False,
        message="Pendiente de APPS_SCRIPT_WEBHOOK_URL y APPS_SCRIPT_WEBHOOK_SECRET para activar la sincronización.",
    )


def parse_definitive_admins() -> List[dict]:
    try:
        parsed = json.loads(definitive_admins_raw)
        return parsed if isinstance(parsed, list) else []
    except json.JSONDecodeError:
        logger.warning("DEFINITIVE_ADMINS_JSON no es un JSON válido")
        return []


def build_sheet_sync_payload(kind: str, data: dict) -> tuple[str, dict]:
    if kind == "users":
        return (
            "sync_user",
            {
                "created_at": data.get("created_at", ""),
                "user_id": data.get("id", ""),
                "nombre": data.get("name", ""),
                "correo": data.get("email", ""),
                "institucion": data.get("institution", ""),
                "telefono": data.get("phone", ""),
                "rol": data.get("role", USER_ROLE),
                "estado": data.get("status", "active"),
                "ultimo_acceso": data.get("last_login_at", ""),
            },
        )

    if kind == "downloads":
        return (
            "sync_download",
            {
                "downloaded_at": data.get("downloaded_at", ""),
                "download_id": data.get("id", ""),
                "user_id": data.get("user_id", ""),
                "nombre": data.get("name", ""),
                "correo": data.get("email", ""),
                "institucion": data.get("institution", ""),
                "telefono": data.get("phone", ""),
                "recurso_id": data.get("resource_id", ""),
                "recurso_titulo": data.get("resource_title", ""),
                "categoria": data.get("category", ""),
                "archivo_nombre": data.get("file_name", ""),
                "archivo_url": data.get("file_url", ""),
            },
        )

    if kind == "contacts":
        return (
            "sync_contact",
            {
                "created_at": data.get("created_at", ""),
                "contact_id": data.get("id", ""),
                "nombre": data.get("name", ""),
                "correo": data.get("email", ""),
                "institucion": data.get("institution", ""),
                "telefono": data.get("phone", ""),
                "area_interes": data.get("interest_area", ""),
                "mensaje": data.get("message", ""),
                "estado": data.get("status", "received"),
            },
        )

    if kind == "resources":
        return (
            "sync_resource",
            {
                "recurso_id": data.get("id", ""),
                "titulo": data.get("title", ""),
                "categoria": data.get("area_label", ""),
                "descripcion": data.get("description", ""),
                "file_id": "",
                "file_name": data.get("file_name", "") or data.get("title", ""),
                "file_url": data.get("public_download_url", ""),
                "view_url": data.get("public_download_url", ""),
                "activo": True,
                "created_at": data.get("created_at", ""),
                "updated_at": data.get("updated_at", ""),
            },
        )

    raise ValueError(f"Tipo de sincronización no soportado: {kind}")


def post_to_apps_script(action: str, payload: dict) -> dict:
    request_body = json.dumps(
        {
            "secret": apps_script_webhook_secret,
            "action": action,
            "payload": payload,
        }
    ).encode("utf-8")

    request = Request(
        apps_script_webhook_url,
        data=request_body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(request, timeout=20) as response:
        raw = response.read().decode("utf-8")
    parsed = json.loads(raw)
    if not parsed.get("ok"):
        raise RuntimeError(parsed.get("error") or f"Falló la acción {action} en Apps Script")
    return parsed


async def maybe_sync_sheet(kind: str, data: dict) -> None:
    if not (apps_script_webhook_url and apps_script_webhook_secret):
        return None

    action, payload = build_sheet_sync_payload(kind, data)
    target_id = str(
        payload.get("user_id")
        or payload.get("download_id")
        or payload.get("contact_id")
        or payload.get("recurso_id")
        or ""
    )
    target_label = str(
        payload.get("nombre")
        or payload.get("recurso_titulo")
        or payload.get("titulo")
        or payload.get("correo")
        or kind
    )
    max_attempts = 5
    last_error = ""

    for attempt in range(1, max_attempts + 1):
        try:
            result = await asyncio.to_thread(post_to_apps_script, action, payload)
            await db.sync_events.insert_one(
                {
                    "id": str(uuid.uuid4()),
                    "kind": kind,
                    "action": action,
                    "status": "success",
                    "attempts": attempt,
                    "max_attempts": max_attempts,
                    "last_error": "",
                    "target_id": target_id,
                    "target_label": target_label,
                    "created_at": iso_now(),
                    "updated_at": iso_now(),
                }
            )
            logger.info("Apps Script sync ok: %s -> %s", kind, result.get("action", action))
            return None
        except Exception as error:
            last_error = str(error)
            if attempt < max_attempts:
                await asyncio.sleep(0.5 * attempt)

    await db.sync_events.insert_one(
        {
            "id": str(uuid.uuid4()),
            "kind": kind,
            "action": action,
            "status": "pending",
            "attempts": max_attempts,
            "max_attempts": max_attempts,
            "last_error": last_error,
            "target_id": target_id,
            "target_label": target_label,
            "created_at": iso_now(),
            "updated_at": iso_now(),
        }
    )
    logger.warning("Apps Script sync failed for %s after %s intentos: %s", kind, max_attempts, last_error)
    return None


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> SessionUser:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Debes iniciar sesión para continuar")

    payload = decode_access_token(credentials.credentials)
    role = payload.get("role")
    subject_id = payload.get("sub")
    collection = db.admins if role == ADMIN_ROLE else db.users
    doc = await collection.find_one({"id": subject_id}, {"_id": 0})
    if doc is None:
        raise HTTPException(status_code=401, detail="La sesión ya no es válida")

    if role == ADMIN_ROLE:
        return SessionUser(id=doc["id"], role=role, name=doc["name"], username=doc["username"])

    return SessionUser(
        id=doc["id"],
        role=role,
        name=doc["name"],
        email=doc["email"],
        institution=doc["institution"],
        phone=doc["phone"],
    )


async def get_current_admin(current_user: SessionUser = Depends(get_current_user)) -> SessionUser:
    if current_user.role != ADMIN_ROLE:
        raise HTTPException(status_code=403, detail="Acceso solo para administradores")
    return current_user


def format_file_size_from_bytes(size_in_bytes: int) -> str:
    if size_in_bytes < 1024:
        return f"{size_in_bytes} B"
    if size_in_bytes < 1024 * 1024:
        return f"{size_in_bytes / 1024:.1f} KB"
    size_in_mb = size_in_bytes / (1024 * 1024)
    return f"{size_in_mb:.1f} MB"


def build_category_seed() -> List[dict]:
    return [
        {
            "id": str(uuid.uuid5(uuid.NAMESPACE_URL, f"category::{section['key']}")),
            "key": section["key"],
            "label": section["label"],
            "profile": section["profile"],
            "description": section["description"],
            "resource_count": len(section["resources"]),
            "created_at": iso_now(),
            "updated_at": iso_now(),
        }
        for section in SECTIONS
    ]


def build_resource_seed() -> List[dict]:
    seeded_resources = []
    for resource in RESOURCES:
        resource_copy = {**resource}
        resource_copy["file_path"] = None
        resource_copy["file_name"] = None
        resource_copy["created_at"] = iso_now()
        resource_copy["updated_at"] = iso_now()
        seeded_resources.append(resource_copy)
    return seeded_resources


async def ensure_seed_data() -> None:
    if await db.categories.count_documents({}) == 0:
        await db.categories.insert_many(build_category_seed())

    if await db.resources.count_documents({}) == 0:
        await db.resources.insert_many(build_resource_seed())

    definitive_admins = parse_definitive_admins()
    for admin in definitive_admins:
        username = str(admin.get("username", "")).strip()
        password = str(admin.get("password", "")).strip()
        if not username or not password:
            continue
        existing_admin = await db.admins.find_one({"username": username}, {"_id": 0})
        admin_doc = {
            "id": existing_admin["id"] if existing_admin else str(uuid.uuid4()),
            "username": username,
            "name": str(admin.get("name") or username),
            "password_hash": hash_password(password),
            "created_at": existing_admin.get("created_at") if existing_admin else iso_now(),
            "source": "configured",
        }
        if existing_admin:
            await db.admins.update_one({"id": existing_admin["id"]}, {"$set": admin_doc})
        else:
            await db.admins.insert_one(admin_doc)

    if not temp_admin_active:
        await db.admins.delete_many({"username": temp_admin_username})
    else:
        existing_admin = await db.admins.find_one({"username": temp_admin_username}, {"_id": 0})
        if existing_admin is None:
            await db.admins.insert_one(
                {
                    "id": str(uuid.uuid4()),
                    "username": temp_admin_username,
                    "name": "Administrador Temporal",
                    "password_hash": hash_password(temp_admin_password),
                    "created_at": iso_now(),
                    "source": "temporary",
                }
            )


async def get_categories() -> List[dict]:
    categories = await db.categories.find({}, {"_id": 0}).sort("label", 1).to_list(500)
    return categories


async def get_resources_from_db() -> List[dict]:
    return await db.resources.find({}, {"_id": 0}).sort("title", 1).to_list(2000)


def to_resource_response(doc: dict) -> ResourceItem:
    media_kind = MEDIA_FORMATS.get(doc["format"].upper()) if doc.get("file_path") else None
    return ResourceItem(
        id=doc["id"],
        title=doc["title"],
        slug=doc["slug"],
        description=doc["description"],
        audience_key=doc["audience_key"],
        audience_label=doc["audience_label"],
        profile_label=doc["profile_label"],
        area_label=doc["area_label"],
        resource_type=doc["resource_type"],
        format=doc["format"],
        file_size=doc["file_size"],
        featured=bool(doc.get("featured", False)),
        has_custom_file=bool(doc.get("file_path")),
        media_kind=media_kind,
    )


async def build_portal_overview() -> PortalOverviewResponse:
    categories = await get_categories()
    resources = await get_resources_from_db()
    profiles = [
        ProfileItem(
            key=item["key"],
            label=item["label"],
            profile=item["profile"],
            description=item["description"],
            resource_count=sum(1 for resource in resources if resource["audience_key"] == item["key"]),
        )
        for item in categories
    ]
    featured_resources = [to_resource_response(resource) for resource in resources if resource.get("featured")][:8]
    profile_count = len([item for item in categories if item["key"] != "transversal"]) or len(categories)

    return PortalOverviewResponse(
        hero=HeroItem(**PORTAL_OVERVIEW["hero"]),
        stats=[
            StatItem(label="Áreas", value=str(len(categories))),
            StatItem(label="Recursos", value=f"{len(resources)}+"),
            StatItem(label="Perfiles", value=str(profile_count)),
        ],
        profiles=profiles,
        spotlights=[SpotlightItem(**item) for item in SPOTLIGHT_SECTIONS],
        implementation_steps=[StepItem(**item) for item in IMPLEMENTATION_STEPS],
        news_events=[NewsEventItem(**item) for item in NEWS_EVENTS],
        featured_resources=featured_resources,
    )


async def append_download_log(current_user: SessionUser, resource_doc: dict, file_name: str, file_url: str) -> None:
    log_doc = {
        "id": str(uuid.uuid4()),
        "downloaded_at": iso_now(),
        "user_id": current_user.id,
        "name": current_user.name,
        "email": current_user.email or "",
        "institution": current_user.institution or "",
        "phone": current_user.phone or "",
        "resource_id": resource_doc["id"],
        "resource_title": resource_doc["title"],
        "category": resource_doc["area_label"],
        "file_name": file_name,
        "file_url": file_url,
    }
    await db.downloads.insert_one(log_doc)
    await maybe_sync_sheet("downloads", log_doc)


def generated_markdown_for_resource(resource_doc: dict) -> str:
    return "\n".join(
        [
            f"# {resource_doc['title']}",
            "",
            f"Perfil: {resource_doc['profile_label']}",
            f"Área: {resource_doc['area_label']}",
            f"Tipo: {resource_doc['resource_type']}",
            "",
            resource_doc["description"],
            "",
            "Contenido sugerido:",
            "- Objetivo pedagógico o institucional",
            "- Recomendaciones de aplicación",
            "- Indicadores de seguimiento",
            "- Observaciones y próximos pasos",
        ]
    )


def build_download_headers(file_name: str) -> dict:
    raw_title = file_name.replace("/", "-").strip()
    ascii_title = normalize("NFKD", raw_title).encode("ascii", "ignore").decode("ascii")
    safe_filename = ascii_title or "recurso"
    utf8_filename = quote(raw_title)
    return {"Content-Disposition": f"attachment; filename=\"{safe_filename}\"; filename*=UTF-8''{utf8_filename}"}


async def save_uploaded_file(file: UploadFile, resource_slug: str) -> tuple[str, str, str]:
    extension = Path(file.filename or "archivo.bin").suffix or ".bin"
    stored_name = f"{resource_slug}-{uuid.uuid4().hex}{extension}"
    output_path = UPLOAD_DIR / stored_name
    with output_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    size = output_path.stat().st_size
    return str(output_path), file.filename or stored_name, format_file_size_from_bytes(size)


@api_router.get("/")
async def root():
    return {"message": "Portal educativo activo"}


@api_router.get("/portal", response_model=PortalOverviewResponse)
async def get_portal_overview():
    return await build_portal_overview()


@api_router.get("/resources", response_model=List[ResourceItem])
async def get_resources(
    audience: str | None = Query(default=None),
    format_type: str | None = Query(default=None),
    search: str | None = Query(default=None),
    featured_only: bool = Query(default=False),
):
    items = await get_resources_from_db()

    if audience and audience != "todos":
        items = [item for item in items if item["audience_key"] == audience]

    if format_type and format_type != "todos":
        items = [item for item in items if item["format"].lower() == format_type.lower()]

    if featured_only:
        items = [item for item in items if item.get("featured")]

    if search:
        search_text = search.lower().strip()
        items = [
            item
            for item in items
            if search_text in item["title"].lower()
            or search_text in item["description"].lower()
            or search_text in item["profile_label"].lower()
            or search_text in item["area_label"].lower()
        ]

    return [to_resource_response(item) for item in items]


@api_router.get("/categories", response_model=List[CategoryItem])
async def public_categories():
    categories = await get_categories()
    return [CategoryItem(**item) for item in categories]


@api_router.post("/auth/register", response_model=AuthResponse)
async def register_user(payload: UserRegisterRequest):
    email = payload.email.lower().strip()
    existing_user = await db.users.find_one({"email": email}, {"_id": 0})
    if existing_user is not None:
        raise HTTPException(status_code=400, detail="Ya existe un usuario con ese correo")

    created_at = iso_now()
    user_doc = {
        "id": str(uuid.uuid4()),
        "created_at": created_at,
        "name": payload.name,
        "email": email,
        "institution": payload.institution,
        "phone": payload.phone,
        "password_hash": hash_password(payload.phone),
        "role": USER_ROLE,
        "status": "active",
        "last_login_at": created_at,
    }
    await db.users.insert_one(user_doc)
    await maybe_sync_sheet("users", user_doc)

    session_user = SessionUser(
        id=user_doc["id"],
        role=USER_ROLE,
        name=user_doc["name"],
        email=user_doc["email"],
        institution=user_doc["institution"],
        phone=user_doc["phone"],
    )
    token = create_access_token(user_doc["id"], USER_ROLE, user_doc["name"])
    return AuthResponse(token=token, user=session_user)


@api_router.post("/auth/login", response_model=AuthResponse)
async def login_user(payload: UserLoginRequest):
    email = payload.email.lower().strip()
    user_doc = await db.users.find_one({"email": email}, {"_id": 0})
    if user_doc is None or not verify_password(payload.password, user_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Usuario o contraseña incorrectos")

    last_login_at = iso_now()
    await db.users.update_one({"id": user_doc["id"]}, {"$set": {"last_login_at": last_login_at}})
    user_doc["last_login_at"] = last_login_at

    session_user = SessionUser(
        id=user_doc["id"],
        role=USER_ROLE,
        name=user_doc["name"],
        email=user_doc["email"],
        institution=user_doc["institution"],
        phone=user_doc["phone"],
    )
    token = create_access_token(user_doc["id"], USER_ROLE, user_doc["name"])
    return AuthResponse(token=token, user=session_user)


@api_router.post("/auth/admin/login", response_model=AuthResponse)
async def login_admin(payload: AdminLoginRequest):
    username = payload.username.strip()
    admin_doc = await db.admins.find_one({"username": username}, {"_id": 0})
    if admin_doc is None or not verify_password(payload.password, admin_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciales de administrador incorrectas")

    session_user = SessionUser(id=admin_doc["id"], role=ADMIN_ROLE, name=admin_doc["name"], username=admin_doc["username"])
    token = create_access_token(admin_doc["id"], ADMIN_ROLE, admin_doc["name"])
    return AuthResponse(token=token, user=session_user)


@api_router.get("/auth/me", response_model=SessionUser)
async def read_current_user(current_user: SessionUser = Depends(get_current_user)):
    return current_user


@api_router.get("/resources/{resource_slug}/download")
async def download_resource(resource_slug: str, current_user: SessionUser = Depends(get_current_user)):
    resource = await db.resources.find_one({"slug": resource_slug}, {"_id": 0})
    if resource is None:
        raise HTTPException(status_code=404, detail="Recurso no encontrado")

    if current_user.role != USER_ROLE:
        raise HTTPException(status_code=403, detail="Solo los usuarios registrados pueden descargar recursos")

    file_url = f"/api/resources/{resource_slug}/download"
    if resource.get("file_path") and Path(resource["file_path"]).exists():
        file_name = resource.get("file_name") or Path(resource["file_path"]).name
        await append_download_log(current_user, resource, file_name, file_url)
        return FileResponse(path=resource["file_path"], filename=file_name, media_type="application/octet-stream")

    file_name = f"{resource['title']}.md"
    await append_download_log(current_user, resource, file_name, file_url)
    return PlainTextResponse(
        content=generated_markdown_for_resource(resource),
        headers=build_download_headers(file_name),
        media_type="text/markdown",
    )


@api_router.get("/resources/{resource_slug}/stream")
async def stream_resource(resource_slug: str):
    resource = await db.resources.find_one({"slug": resource_slug}, {"_id": 0})
    if resource is None:
        raise HTTPException(status_code=404, detail="Recurso no encontrado")

    if not resource.get("file_path") or not Path(resource["file_path"]).exists():
        raise HTTPException(status_code=404, detail="Este recurso todavía no tiene un archivo multimedia")

    media_kind = MEDIA_FORMATS.get(resource["format"].upper())
    if media_kind is None:
        raise HTTPException(status_code=404, detail="Este recurso no es reproducible en línea")

    media_type = "video/mp4" if media_kind == "video" else {
        "MP3": "audio/mpeg",
        "WAV": "audio/wav",
        "OGG": "audio/ogg",
    }.get(resource["format"].upper(), "application/octet-stream")
    return FileResponse(path=resource["file_path"], filename=resource.get("file_name") or Path(resource["file_path"]).name, media_type=media_type)


@api_router.post("/contact", response_model=ContactRequestResponse)
async def create_contact_request(payload: ContactRequestCreate):
    request_id = str(uuid.uuid4())
    created_at = now_utc()
    contact_request = ContactRequestResponse(
        id=request_id,
        name=payload.name,
        institution=payload.institution,
        email=payload.email,
        profile=payload.profile,
        interest_area=payload.interest_area,
        message=payload.message,
        status="received",
        created_at=created_at,
    )
    doc = contact_request.model_dump()
    doc["created_at"] = created_at.isoformat()
    await db.contact_requests.insert_one(doc)
    await maybe_sync_sheet("contacts", doc)
    return contact_request


@api_router.get("/admin/overview", response_model=AdminOverviewResponse)
async def admin_overview(_: SessionUser = Depends(get_current_admin)):
    return AdminOverviewResponse(
        admins_count=await db.admins.count_documents({}),
        users_count=await db.users.count_documents({}),
        downloads_count=await db.downloads.count_documents({}),
        contacts_count=await db.contact_requests.count_documents({}),
        resources_count=await db.resources.count_documents({}),
        categories_count=await db.categories.count_documents({}),
        pending_syncs_count=await db.sync_events.count_documents({"status": "pending"}),
        sheets=get_sheet_status(),
    )


@api_router.get("/admin/admins", response_model=List[AdminRecord])
async def admin_list(_: SessionUser = Depends(get_current_admin)):
    admins = await db.admins.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", 1).to_list(500)
    for admin in admins:
        admin.setdefault("source", "manual")
    return [AdminRecord(**admin) for admin in admins]


@api_router.post("/admin/admins", response_model=AdminRecord)
async def create_admin(payload: AdminCreateRequest, _: SessionUser = Depends(get_current_admin)):
    username = payload.username.strip()
    existing_admin = await db.admins.find_one({"username": username}, {"_id": 0})
    if existing_admin is not None:
        raise HTTPException(status_code=400, detail="Ya existe un administrador con ese usuario")

    admin_doc = {
        "id": str(uuid.uuid4()),
        "username": username,
        "name": username,
        "password_hash": hash_password(payload.password),
        "created_at": iso_now(),
        "source": "manual",
    }
    await db.admins.insert_one(admin_doc)
    return AdminRecord(**{key: value for key, value in admin_doc.items() if key != "password_hash"})


@api_router.delete("/admin/admins/{admin_id}")
async def delete_admin(admin_id: str, current_admin: SessionUser = Depends(get_current_admin)):
    target_admin = await db.admins.find_one({"id": admin_id}, {"_id": 0})
    if target_admin is None:
        raise HTTPException(status_code=404, detail="Administrador no encontrado")
    if target_admin["id"] == current_admin.id:
        raise HTTPException(status_code=400, detail="No puedes eliminar tu propia sesión administradora")
    await db.admins.delete_one({"id": admin_id})
    return {"ok": True}


@api_router.get("/admin/sync-events", response_model=List[SyncEventRecord])
async def admin_sync_events(_: SessionUser = Depends(get_current_admin)):
    events = await db.sync_events.find({}, {"_id": 0}).sort("updated_at", -1).to_list(500)
    return [SyncEventRecord(**event) for event in events]


@api_router.get("/admin/resources", response_model=List[ResourceItem])
async def admin_resources(_: SessionUser = Depends(get_current_admin)):
    return [to_resource_response(item) for item in await get_resources_from_db()]


@api_router.get("/admin/categories", response_model=List[CategoryItem])
async def admin_categories(_: SessionUser = Depends(get_current_admin)):
    categories = await get_categories()
    return [CategoryItem(**item) for item in categories]


@api_router.get("/admin/users", response_model=List[UserRecord])
async def admin_users(_: SessionUser = Depends(get_current_admin)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).to_list(1000)
    return [UserRecord(**user) for user in users]


@api_router.get("/admin/downloads", response_model=List[DownloadRecord])
async def admin_downloads(_: SessionUser = Depends(get_current_admin)):
    downloads = await db.downloads.find({}, {"_id": 0}).sort("downloaded_at", -1).to_list(1000)
    return [DownloadRecord(**item) for item in downloads]


@api_router.get("/admin/contacts", response_model=List[ContactRecord])
async def admin_contacts(_: SessionUser = Depends(get_current_admin)):
    contacts = await db.contact_requests.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [ContactRecord(**item) for item in contacts]


@api_router.post("/admin/categories", response_model=CategoryItem)
async def create_category(payload: CategoryCreateRequest, _: SessionUser = Depends(get_current_admin)):
    key = normalize_key(payload.label)
    existing = await db.categories.find_one({"key": key}, {"_id": 0})
    if existing is not None:
        raise HTTPException(status_code=400, detail="Ya existe una categoría con ese nombre")

    category_doc = {
        "id": str(uuid.uuid4()),
        "key": key,
        "label": payload.label,
        "profile": payload.profile,
        "description": payload.description,
        "resource_count": 0,
        "created_at": iso_now(),
        "updated_at": iso_now(),
    }
    await db.categories.insert_one(category_doc)
    return CategoryItem(**category_doc)


async def upsert_resource_document(
    title: str,
    description: str,
    category_key: str,
    resource_type: str,
    format_value: str,
    featured: bool,
    file: Optional[UploadFile],
    resource_id: Optional[str] = None,
) -> ResourceItem:
    category = await db.categories.find_one({"key": category_key}, {"_id": 0})
    if category is None:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")

    existing_doc = None
    if resource_id:
        existing_doc = await db.resources.find_one({"id": resource_id}, {"_id": 0})
        if existing_doc is None:
            raise HTTPException(status_code=404, detail="Recurso no encontrado")

    slug = existing_doc["slug"] if existing_doc else normalize_key(title)
    file_path = existing_doc.get("file_path") if existing_doc else None
    file_name = existing_doc.get("file_name") if existing_doc else None
    file_size = existing_doc.get("file_size", "1.0 MB") if existing_doc else "1.0 MB"

    if file is not None and file.filename:
        if file_path and Path(file_path).exists():
            Path(file_path).unlink(missing_ok=True)
        file_path, file_name, file_size = await save_uploaded_file(file, slug)

    resource_doc = {
        "id": existing_doc["id"] if existing_doc else str(uuid.uuid4()),
        "title": title,
        "slug": slug,
        "description": description,
        "audience_key": category["key"],
        "audience_label": category["label"],
        "profile_label": category["profile"],
        "area_label": category["label"],
        "resource_type": resource_type,
        "format": format_value.upper(),
        "file_size": file_size,
        "featured": featured,
        "file_path": file_path,
        "file_name": file_name,
        "public_download_url": f"/api/resources/{slug}/download",
        "created_at": existing_doc.get("created_at") if existing_doc else iso_now(),
        "updated_at": iso_now(),
    }

    if existing_doc:
        await db.resources.update_one({"id": resource_id}, {"$set": resource_doc})
    else:
        await db.resources.insert_one(resource_doc)

    resource_count = await db.resources.count_documents({"audience_key": category["key"]})
    await db.categories.update_one({"key": category["key"]}, {"$set": {"resource_count": resource_count, "updated_at": iso_now()}})
    await maybe_sync_sheet("resources", resource_doc)
    return to_resource_response(resource_doc)


@api_router.post("/admin/resources", response_model=ResourceItem)
async def create_resource(
    title: str = Form(...),
    description: str = Form(...),
    category_key: str = Form(...),
    resource_type: str = Form(...),
    format_value: str = Form(...),
    featured: bool = Form(False),
    file: Optional[UploadFile] = File(default=None),
    _: SessionUser = Depends(get_current_admin),
):
    return await upsert_resource_document(title, description, category_key, resource_type, format_value, featured, file)


@api_router.put("/admin/resources/{resource_id}", response_model=ResourceItem)
async def update_resource(
    resource_id: str,
    title: str = Form(...),
    description: str = Form(...),
    category_key: str = Form(...),
    resource_type: str = Form(...),
    format_value: str = Form(...),
    featured: bool = Form(False),
    file: Optional[UploadFile] = File(default=None),
    _: SessionUser = Depends(get_current_admin),
):
    return await upsert_resource_document(title, description, category_key, resource_type, format_value, featured, file, resource_id)


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc["timestamp"] = doc["timestamp"].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check["timestamp"], str):
            check["timestamp"] = datetime.fromisoformat(check["timestamp"])
    return status_checks


@app.on_event("startup")
async def startup_tasks():
    await ensure_seed_data()


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
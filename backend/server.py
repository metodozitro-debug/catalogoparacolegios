from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Literal
import uuid
from datetime import datetime, timezone
from urllib.parse import quote
from unicodedata import normalize

from catalog_data import PORTAL_OVERVIEW, RESOURCES


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str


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

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Portal educativo activo"}


@api_router.get("/portal", response_model=PortalOverviewResponse)
async def get_portal_overview():
    return PORTAL_OVERVIEW


@api_router.get("/resources", response_model=List[ResourceItem])
async def get_resources(
    audience: str | None = Query(default=None),
    format_type: str | None = Query(default=None),
    search: str | None = Query(default=None),
    featured_only: bool = Query(default=False),
):
    items = RESOURCES

    if audience and audience != "todos":
        items = [item for item in items if item["audience_key"] == audience]

    if format_type and format_type != "todos":
        items = [item for item in items if item["format"].lower() == format_type.lower()]

    if featured_only:
        items = [item for item in items if item["featured"]]

    if search:
        search_text = search.lower().strip()
        items = [
            item
            for item in items
            if search_text in item["title"].lower()
            or search_text in item["description"].lower()
            or search_text in item["profile_label"].lower()
        ]

    return items


@api_router.get("/resources/{resource_slug}/download")
async def download_resource(resource_slug: str):
    resource = next((item for item in RESOURCES if item["slug"] == resource_slug), None)
    if resource is None:
        raise HTTPException(status_code=404, detail="Recurso no encontrado")

    content = "\n".join(
        [
            f"# {resource['title']}",
            "",
            f"Perfil: {resource['profile_label']}",
            f"Área: {resource['area_label']}",
            f"Tipo: {resource['resource_type']}",
            "",
            resource["description"],
            "",
            "Contenido sugerido:",
            "- Objetivo pedagógico o institucional",
            "- Recomendaciones de aplicación",
            "- Indicadores de seguimiento",
            "- Observaciones y próximos pasos",
        ]
    )
    raw_title = resource["title"].replace("/", "-").strip()
    ascii_title = normalize("NFKD", raw_title).encode("ascii", "ignore").decode("ascii")
    safe_filename = f"{ascii_title.lower().replace(' ', '-')}".replace("--", "-") + ".md"
    utf8_filename = quote(f"{raw_title}.md")
    headers = {
        "Content-Disposition": f"attachment; filename=\"{safe_filename}\"; filename*=UTF-8''{utf8_filename}"
    }
    return PlainTextResponse(content=content, headers=headers, media_type="text/markdown")


@api_router.post("/contact", response_model=ContactRequestResponse)
async def create_contact_request(payload: ContactRequestCreate):
    request_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc)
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
    return contact_request

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
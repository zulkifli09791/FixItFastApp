from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Dict, Any
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db_name = os.environ.get('DB_NAME', 'fixitfast')
db = client[db_name]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# -----------------------------
# Models
# -----------------------------
class Poster(BaseModel):
    name: str
    avatar: Optional[str] = None

class Provider(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    avatar: Optional[str] = None

class Job(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    category: str
    budget: int = 0
    urgency: Literal['Rendah', 'Sedang', 'Tinggi'] = 'Sedang'
    distance_km: float = 1.0
    rating: float = 4.0
    poster: Poster
    provider: Optional[Provider] = None
    location: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class JobCreate(BaseModel):
    title: str
    category: str
    budget: int = 0
    urgency: Optional[Literal['Rendah', 'Sedang', 'Tinggi']] = 'Sedang'
    location: Optional[str] = None
    whatsapp: Optional[str] = None
    poster: Optional[Poster] = None

class Application(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    job_id: str
    applicant_name: str
    phone: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ApplyCreate(BaseModel):
    applicant_name: str
    phone: Optional[str] = None

class SaveToggle(BaseModel):
    user_id: str

class Notification(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    body: Optional[str] = None
    type: Optional[str] = None
    meta: Optional[Dict[str, Any]] = None
    time: datetime = Field(default_factory=datetime.utcnow)

class NotificationCreate(BaseModel):
    title: str
    body: Optional[str] = None
    type: Optional[str] = None
    meta: Optional[Dict[str, Any]] = None

class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    thread_id: str
    from_user: str
    text: str
    time: datetime = Field(default_factory=datetime.utcnow)

class MessageCreate(BaseModel):
    from_user: str
    text: str

# -----------------------------
# Helpers
# -----------------------------
async def seed_jobs_if_empty():
    count = await db.jobs.count_documents({})
    if count == 0:
        seed = [
            Job(
                title="Perbaikan AC tidak dingin",
                category="AC & Refrigerasi",
                budget=350000,
                urgency="Tinggi",
                distance_km=3.2,
                rating=4.7,
                poster=Poster(name="Budi Santoso", avatar="https://i.pravatar.cc/100?img=12"),
                provider=Provider(name="Adi Service", phone="+6281234567890", avatar="https://i.pravatar.cc/100?img=32"),
                location="Kemang, Jakarta Selatan",
            ).model_dump(),
            Job(
                title="Saluran air mampet",
                category="Plumbing",
                budget=250000,
                urgency="Sedang",
                distance_km=6.1,
                rating=4.2,
                poster=Poster(name="Sari Dewi", avatar="https://i.pravatar.cc/100?img=21"),
                provider=Provider(name="Mitra Karya Air", phone="+6285212345678", avatar="https://i.pravatar.cc/100?img=49"),
                location="BSD, Tangerang",
            ).model_dump(),
            Job(
                title="Instalasi jaringan Wi‑Fi kantor",
                category="IT & Networking",
                budget=1250000,
                urgency="Rendah",
                distance_km=11.4,
                rating=4.9,
                poster=Poster(name="PT Maju Lancar", avatar="https://i.pravatar.cc/100?img=7"),
                provider=Provider(name="NetPro ID", phone="+6281311122233", avatar="https://i.pravatar.cc/100?img=15"),
                location="Kuningan, Jakarta Selatan",
            ).model_dump(),
        ]
        await db.jobs.insert_many(seed)
        # seed a welcome notification
        await db.notifications.insert_one(Notification(title="Selamat datang di FixitFast", body="Data awal berhasil dimuat", type="info").model_dump())

# -----------------------------
# Routes
# -----------------------------
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

# Jobs
@api_router.post("/jobs", response_model=Job)
async def create_job(input: JobCreate):
    distance = round(max(0.5, (uuid.uuid4().int % 120) / 10.0), 1)  # pseudo-random 0.5..12.0
    rating = round(3.0 + ((uuid.uuid4().int % 20) / 10.0), 1)  # 3.0..5.0
    job = Job(
        title=input.title,
        category=input.category,
        budget=int(input.budget or 0),
        urgency=input.urgency or 'Sedang',
        location=input.location,
        distance_km=distance,
        rating=rating,
        poster=input.poster or Poster(name="Anda", avatar="https://i.pravatar.cc/100?img=68"),
        provider=Provider(name="Belum ditetapkan", phone=input.whatsapp or "+6280000000000", avatar="https://i.pravatar.cc/100?img=5"),
    )
    await db.jobs.insert_one(job.model_dump())
    # create a notification
    await db.notifications.insert_one(Notification(title="Job diposting", body=f"\"{job.title}\" berhasil dipublikasikan", type="success", meta={"jobId": job.id}).model_dump())
    return job

@api_router.get("/jobs", response_model=List[Job])
async def list_jobs(q: Optional[str] = None, category: Optional[str] = None, urgency: Optional[str] = None,
                    min_rating: Optional[float] = None, max_distance: Optional[float] = None,
                    limit: int = 50, offset: int = 0):
    filters: Dict[str, Any] = {}
    if category:
        filters["category"] = {"$regex": category, "$options": "i"}
    if urgency:
        filters["urgency"] = urgency
    if min_rating is not None:
        filters["rating"] = {"$gte": float(min_rating)}
    if max_distance is not None:
        filters["distance_km"] = {"$lte": float(max_distance)}
    if q:
        filters["title"] = {"$regex": q, "$options": "i"}

    docs = await db.jobs.find(filters).skip(offset).limit(limit).to_list(length=limit)
    return [Job(**doc) for doc in docs]

@api_router.get("/jobs/{job_id}", response_model=Job)
async def get_job(job_id: str):
    doc = await db.jobs.find_one({"id": job_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Job not found")
    return Job(**doc)

# Applications
@api_router.post("/jobs/{job_id}/apply", response_model=Application)
async def apply_job(job_id: str, input: ApplyCreate):
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    app_obj = Application(job_id=job_id, applicant_name=input.applicant_name, phone=input.phone)
    await db.applications.insert_one(app_obj.model_dump())
    await db.notifications.insert_one(Notification(title="Lamaran terkirim", body=f"Lamaran untuk {job['title']}", type="success", meta={"jobId": job_id}).model_dump())
    return app_obj

# Saved jobs (toggle)
@api_router.post("/jobs/{job_id}/save")
async def save_toggle(job_id: str, body: SaveToggle):
    user_id = body.user_id
    existing = await db.saved.find_one({"job_id": job_id, "user_id": user_id})
    if existing:
        await db.saved.delete_one({"_id": existing["_id"]})
        saved = False
    else:
        await db.saved.insert_one({"id": str(uuid.uuid4()), "job_id": job_id, "user_id": user_id, "created_at": datetime.utcnow()})
        saved = True
    return {"saved": saved}

# Notifications
@api_router.get("/notifications", response_model=List[Notification])
async def list_notifications():
    docs = await db.notifications.find({}).sort("time", -1).limit(100).to_list(length=100)
    return [Notification(**d) for d in docs]

@api_router.post("/notifications", response_model=Notification)
async def create_notification(input: NotificationCreate):
    n = Notification(**input.model_dump())
    await db.notifications.insert_one(n.model_dump())
    return n

# Messages
@api_router.get("/messages/{thread_id}", response_model=List[Message])
async def list_messages(thread_id: str):
    docs = await db.messages.find({"thread_id": thread_id}).sort("time", 1).to_list(length=1000)
    if not docs:
        # seed a small welcome thread
        seed = [
            Message(thread_id=thread_id, from_user="provider", text="Halo! Ada yang bisa dibantu?"),
            Message(thread_id=thread_id, from_user="you", text="Halo, saya butuh bantuan segera."),
        ]
        await db.messages.insert_many([m.model_dump() for m in seed])
        return seed
    return [Message(**d) for d in docs]

@api_router.post("/messages/{thread_id}", response_model=Message)
async def post_message(thread_id: str, input: MessageCreate):
    m = Message(thread_id=thread_id, from_user=input.from_user, text=input.text)
    await db.messages.insert_one(m.model_dump())
    return m

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def on_startup():
    await seed_jobs_if_empty()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
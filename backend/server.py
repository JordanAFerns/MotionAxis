from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
import uuid
from datetime import datetime, timezone, timedelta, date

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, UploadFile, File, Form
from fastapi.responses import Response, StreamingResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorGridFSBucket
from bson import ObjectId
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]
fs_bucket = AsyncIOMotorGridFSBucket(db, bucket_name="testimonial_videos")

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = "HS256"

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app = FastAPI(title="Motion Axis Physio API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

# Fixed operating hours -> hourly slots
TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"]

SERVICES = [
    {"id": "neck-back-spine", "name": "Neck, Back & Spine Care", "desc": "Targeted relief for cervical, thoracic and lumbar pain, disc issues and postural strain.", "icon": "spine"},
    {"id": "joint-sports", "name": "Joint, Muscle & Sports Injuries", "desc": "Recovery and performance rehab for sprains, strains and athletic injuries.", "icon": "activity"},
    {"id": "post-surgery", "name": "Post-Surgery Rehabilitation", "desc": "Structured recovery programs after orthopaedic and joint replacement surgery.", "icon": "heart-pulse"},
    {"id": "stroke-rehab", "name": "Stroke Rehabilitation (Adults)", "desc": "Neuro-focused therapy to restore movement, balance and independence.", "icon": "brain"},
    {"id": "pediatric-neuro", "name": "Cerebral Palsy & Neuro Therapy (Kids)", "desc": "Gentle, play-based developmental therapy for children.", "icon": "baby"},
    {"id": "shoulder-knee", "name": "Shoulder, Knee, Ankle & Elbow", "desc": "Restore strength and mobility across the body's key joints.", "icon": "bone"},
]

# ---------------------------------------------------------------------------
# Auth helpers
# ---------------------------------------------------------------------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "type": "access",
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_admin(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> dict:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"email": payload.get("email")})
        if not user or user.get("role") != "admin":
            raise HTTPException(status_code=401, detail="Not authorized")
        return {"email": user["email"], "name": user.get("name", "Admin"), "role": user["role"]}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class BookingCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    service_id: str
    date: str  # YYYY-MM-DD
    time: str  # HH:MM
    notes: Optional[str] = ""


class Booking(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    service_id: str
    service_name: str = ""
    date: str
    time: str
    notes: str = ""
    status: str = "pending"  # pending | confirmed | completed | cancelled
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class BookingStatusUpdate(BaseModel):
    status: str


class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    message: str


class Contact(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    message: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class BlockCreate(BaseModel):
    date: str  # YYYY-MM-DD
    time: str = "all"  # "all" = whole day blocked, else HH:MM


class Block(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    time: str = "all"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class TestimonialCreate(BaseModel):
    name: str
    role: str = ""
    text: str
    rating: int = Field(default=5, ge=1, le=5)


class Testimonial(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    role: str = ""
    text: str = ""
    rating: int = Field(default=5, ge=1, le=5)
    video_id: Optional[str] = None
    video_type: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ---------------------------------------------------------------------------
# Public routes
# ---------------------------------------------------------------------------
@api_router.get("/")
async def root():
    return {"message": "Motion Axis Physio API"}


@api_router.get("/services")
async def get_services():
    return SERVICES


@api_router.get("/availability")
async def get_availability(date: str):
    booked = await db.bookings.find(
        {"date": date, "status": {"$ne": "cancelled"}}, {"_id": 0, "time": 1}
    ).to_list(200)
    taken = {b["time"] for b in booked}
    blocks = await db.blocks.find({"date": date}, {"_id": 0}).to_list(200)
    day_blocked = any(b.get("time", "all") == "all" for b in blocks)
    blocked_times = {b["time"] for b in blocks if b.get("time", "all") != "all"}
    slots = [
        {"time": t, "available": (not day_blocked) and t not in taken and t not in blocked_times}
        for t in TIME_SLOTS
    ]
    return {"date": date, "slots": slots, "day_blocked": day_blocked}


@api_router.post("/bookings", response_model=Booking)
async def create_booking(payload: BookingCreate):
    # validate slot
    if payload.time not in TIME_SLOTS:
        raise HTTPException(status_code=400, detail="Invalid time slot")
    block = await db.blocks.find_one(
        {"date": payload.date, "time": {"$in": ["all", payload.time]}}
    )
    if block:
        raise HTTPException(status_code=409, detail="This date/time is not available. Please pick another.")
    existing = await db.bookings.find_one(
        {"date": payload.date, "time": payload.time, "status": {"$ne": "cancelled"}}
    )
    if existing:
        raise HTTPException(status_code=409, detail="This slot has just been booked. Please pick another time.")
    service = next((s for s in SERVICES if s["id"] == payload.service_id), None)
    booking = Booking(**payload.model_dump(), service_name=service["name"] if service else payload.service_id)
    await db.bookings.insert_one(booking.model_dump())
    return booking


@api_router.get("/testimonials")
async def get_testimonials():
    docs = await db.testimonials.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for d in docs:
        d["video_url"] = f"/api/testimonials/{d['id']}/video" if d.get("video_id") else None
    return docs


@api_router.get("/testimonials/{testimonial_id}/video")
async def stream_testimonial_video(testimonial_id: str, request: Request):
    doc = await db.testimonials.find_one({"id": testimonial_id})
    if not doc or not doc.get("video_id"):
        raise HTTPException(status_code=404, detail="Video not found")

    file_id = ObjectId(doc["video_id"])
    finfo = await db["testimonial_videos.files"].find_one({"_id": file_id})
    if not finfo:
        raise HTTPException(status_code=404, detail="Video file missing")

    file_size = finfo["length"]
    content_type = doc.get("video_type") or "video/mp4"
    range_header = request.headers.get("range")

    if range_header:
        # e.g. "bytes=0-" or "bytes=1000-2000"
        try:
            units, rng = range_header.split("=")
            start_s, end_s = rng.split("-")
            start = int(start_s) if start_s else 0
            end = int(end_s) if end_s else file_size - 1
        except Exception:
            start, end = 0, file_size - 1
        end = min(end, file_size - 1)
        start = min(start, end)
        length = end - start + 1
        stream = await fs_bucket.open_download_stream(file_id)
        try:
            stream.seek(start)
            data = await stream.read(length)
        finally:
            pass
        headers = {
            "Content-Range": f"bytes {start}-{end}/{file_size}",
            "Accept-Ranges": "bytes",
            "Content-Length": str(len(data)),
            "Cache-Control": "public, max-age=86400",
        }
        return Response(content=data, status_code=206, headers=headers, media_type=content_type)

    stream = await fs_bucket.open_download_stream(file_id)
    data = await stream.read()
    headers = {"Accept-Ranges": "bytes", "Cache-Control": "public, max-age=86400"}
    return Response(content=data, headers=headers, media_type=content_type)


@api_router.post("/contact", response_model=Contact)
async def create_contact(payload: ContactCreate):
    contact = Contact(**payload.model_dump())
    await db.contacts.insert_one(contact.model_dump())
    return contact


# ---------------------------------------------------------------------------
# Auth routes
# ---------------------------------------------------------------------------
@api_router.post("/auth/login")
async def login(payload: LoginRequest):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(str(user.get("_id")), email)
    return {"token": token, "user": {"email": email, "name": user.get("name", "Admin"), "role": user.get("role")}}


@api_router.get("/auth/me")
async def me(admin: dict = Depends(get_current_admin)):
    return admin


# ---------------------------------------------------------------------------
# Admin routes
# ---------------------------------------------------------------------------
@api_router.get("/admin/bookings", response_model=List[Booking])
async def list_bookings(status: Optional[str] = None, admin: dict = Depends(get_current_admin)):
    query = {} if not status else {"status": status}
    docs = await db.bookings.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs


@api_router.patch("/admin/bookings/{booking_id}", response_model=Booking)
async def update_booking(booking_id: str, payload: BookingStatusUpdate, admin: dict = Depends(get_current_admin)):
    if payload.status not in {"pending", "confirmed", "completed", "cancelled"}:
        raise HTTPException(status_code=400, detail="Invalid status")
    result = await db.bookings.find_one_and_update(
        {"id": booking_id}, {"$set": {"status": payload.status}}, return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Booking not found")
    result.pop("_id", None)
    return result


@api_router.delete("/admin/bookings/{booking_id}")
async def delete_booking(booking_id: str, admin: dict = Depends(get_current_admin)):
    res = await db.bookings.delete_one({"id": booking_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"ok": True}


@api_router.get("/admin/contacts", response_model=List[Contact])
async def list_contacts(admin: dict = Depends(get_current_admin)):
    docs = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs


@api_router.get("/admin/stats")
async def stats(admin: dict = Depends(get_current_admin)):
    total = await db.bookings.count_documents({})
    pending = await db.bookings.count_documents({"status": "pending"})
    confirmed = await db.bookings.count_documents({"status": "confirmed"})
    completed = await db.bookings.count_documents({"status": "completed"})
    today = date.today().isoformat()
    today_count = await db.bookings.count_documents({"date": today, "status": {"$ne": "cancelled"}})
    contacts = await db.contacts.count_documents({})
    return {
        "total": total, "pending": pending, "confirmed": confirmed,
        "completed": completed, "today": today_count, "contacts": contacts,
    }


# ---- Availability management (blocked dates / slots) ----
@api_router.get("/admin/blocks", response_model=List[Block])
async def list_blocks(admin: dict = Depends(get_current_admin)):
    docs = await db.blocks.find({}, {"_id": 0}).sort("date", 1).to_list(1000)
    return docs


@api_router.post("/admin/blocks", response_model=Block)
async def create_block(payload: BlockCreate, admin: dict = Depends(get_current_admin)):
    if payload.time != "all" and payload.time not in TIME_SLOTS:
        raise HTTPException(status_code=400, detail="Invalid time slot")
    existing = await db.blocks.find_one({"date": payload.date, "time": payload.time})
    if existing:
        existing.pop("_id", None)
        return existing
    block = Block(**payload.model_dump())
    await db.blocks.insert_one(block.model_dump())
    return block


@api_router.delete("/admin/blocks/{block_id}")
async def delete_block(block_id: str, admin: dict = Depends(get_current_admin)):
    res = await db.blocks.delete_one({"id": block_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Block not found")
    return {"ok": True}


# ---- Testimonials management ----
@api_router.post("/admin/testimonials", response_model=Testimonial)
async def create_testimonial(
    name: str = Form(...),
    role: str = Form(""),
    text: str = Form(""),
    rating: int = Form(5),
    video: Optional[UploadFile] = File(None),
    admin: dict = Depends(get_current_admin),
):
    video_id = None
    video_type = None
    if video is not None:
        if not (video.content_type or "").startswith("video/"):
            raise HTTPException(status_code=400, detail="Please upload a valid video file")
        data = await video.read()
        if len(data) > 100 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Video too large (max 100MB)")
        gid = await fs_bucket.upload_from_stream(video.filename or "reel.mp4", data)
        video_id = str(gid)
        video_type = video.content_type
    rating = max(1, min(5, int(rating)))
    t = Testimonial(name=name, role=role, text=text, rating=rating, video_id=video_id, video_type=video_type)
    await db.testimonials.insert_one(t.model_dump())
    return t


@api_router.delete("/admin/testimonials/{testimonial_id}")
async def delete_testimonial(testimonial_id: str, admin: dict = Depends(get_current_admin)):
    doc = await db.testimonials.find_one({"id": testimonial_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    if doc.get("video_id"):
        try:
            await fs_bucket.delete(ObjectId(doc["video_id"]))
        except Exception as e:
            logger.warning(f"GridFS delete failed: {e}")
    await db.testimonials.delete_one({"id": testimonial_id})
    return {"ok": True}


# ---------------------------------------------------------------------------
# App wiring
# ---------------------------------------------------------------------------
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@motionaxis.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Dr. Ninoshka Mascarenhas",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded admin user")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})
        logger.info("Updated admin password")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

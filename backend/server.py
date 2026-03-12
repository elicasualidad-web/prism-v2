from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import httpx
import random
import hashlib
import json
import asyncio
import re
from pathlib import Path
from pydantic import validator, BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from cryptography.fernet import Fernet

# Error tracking (optional)
try:
    import sentry_sdk
    from sentry_sdk.integrations.fastapi import FastApiIntegration
    from sentry_sdk.integrations.starlette import StarletteIntegration
    SENTRY_AVAILABLE = True
except ImportError:
    SENTRY_AVAILABLE = False

from prism_engine import (
    compute_full_profile, compute_full_compatibility, compute_structural_signature, compute_chart,
    compute_compatibility, compute_pillars, classify_match,
    generate_explanations, compute_group_coherence,
    PLANETS, MATCH_TYPE_DESCRIPTIONS, CANON_ORDER,
    CHART_MATH_VERSION, PILLAR_MATH_VERSION, COMPATIBILITY_MATH_VERSION,
    CLASSIFICATION_VERSION, GROUP_MATH_VERSION
)
from cities import search_cities
from engine_i18n import t_match_type, t_vibe, t_attachment, t_loop, t_wave
from plutchik import compute_plutchik_pair_emotion, EMOTION_COLORS, DYAD_LABELS, EMOTION_DRIVERS
from interpretation import render_report
from personal_reading import render_personal_reading as _render_personal_reading
from pair_reading import render_pair_reading as _render_pair_reading
from safe_compute import safe_compute_full_profile, validate_birth_data

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Load compatibility content translations
import json as _json
_COMPAT_TRANS_PATH = ROOT_DIR / "compat_translations.json"
_COMPAT_TRANS = {}
if _COMPAT_TRANS_PATH.exists():
    with open(_COMPAT_TRANS_PATH, encoding="utf-8") as _f:
        _COMPAT_TRANS = _json.load(_f)

def _ct(lang: str, section: str, key: str, fallback: str = "") -> str:
    """Get a compatibility translation string."""
    return _COMPAT_TRANS.get(lang, {}).get(section, {}).get(key, fallback)


def _translate_honest(text: str, lang: str) -> str:
    """Try to find a translated version of the honest_truth via substring matching."""
    if lang == "en" or not text:
        return text
    honest = _COMPAT_TRANS.get(lang, {}).get("honest", {})
    # Pattern matching against known English phrases
    EN_PATTERNS = {
        "heat_held": ["real heat here", "enough underneath to hold"],
        "pull_structure": ["real potential", "real thing", "have the pull"],
        "energy_no_ground": ["energy between", "survive a real test"],
        "friction_no_repair": ["tension between", "isn't going to resolve"],
        "high_similarity": ["understand each other easily", "avoid the same hard"],
        "solid_quiet": ["solid but quiet", "slowly stop reaching"],
        "ground_no_spark": ["spark isn't", "needs to be lit"],
        "power_imbalance": ["carrying more", "carrying more than"],
        "fallback": ["enough here", "run on autopilot", "could work"],
    }
    text_lower = text.lower()
    for k, patterns in EN_PATTERNS.items():
        if any(p.lower() in text_lower for p in patterns):
            translated = honest.get(k, "")
            if translated:
                # Keep {A} and {B} placeholders for name substitution later
                return translated
    return text


def _translate_power(text: str, lang: str) -> str:
    """Try to find a translated version of the power_dynamic text."""
    if lang == "en" or not text:
        return text
    pd = _COMPAT_TRANS.get(lang, {}).get("power_dynamic", {})
    EN_PATTERNS = {
        "even": ["even.", "neither person dominates", "neither dominates"],
        "slight": ["slight tilt", "might lead more often"],
        "uneven": ["uneven.", "one person likely sets", "adapts to keep peace"],
    }
    text_lower = text.lower()
    for k, patterns in EN_PATTERNS.items():
        if any(p.lower() in text_lower for p in patterns):
            translated = pd.get(k, "")
            if translated:
                return translated
    return text

# Fail fast if required env vars are missing
_REQUIRED_ENV = ["MONGO_URL", "DB_NAME", "ENCRYPTION_KEY"]
_missing = [k for k in _REQUIRED_ENV if not os.environ.get(k)]
if _missing:
    raise EnvironmentError(f"Missing required env vars: {', '.join(_missing)}")

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(
    mongo_url,
    serverSelectionTimeoutMS=5000,   # fail fast if MongoDB unreachable (5s)
    connectTimeoutMS=5000,           # TCP connect timeout
    socketTimeoutMS=10000,           # per-operation timeout
    maxPoolSize=50,                  # max concurrent connections
    minPoolSize=2,                   # keep minimum warm connections
    retryWrites=True,
)
db = client[os.environ['DB_NAME']]
ANALYTICS_KEY = os.environ.get('ANALYTICS_KEY', '')

# Initialize Sentry if available and configured
if SENTRY_AVAILABLE and os.environ.get('SENTRY_DSN'):
    sentry_sdk.init(
        dsn=os.environ['SENTRY_DSN'],
        integrations=[
            StarletteIntegration(),
            FastApiIntegration(),
        ],
        traces_sample_rate=0.1,
        profiles_sample_rate=0.1,
    )
    logger.info("Sentry error tracking initialized")

app = FastAPI()
limiter = Limiter(key_func=get_remote_address, headers_enabled=True)

@app.middleware("http")
async def request_logger(request: Request, call_next):
    import time, uuid as _uuid, json as _json
    req_id = _uuid.uuid4().hex[:8]
    start = time.perf_counter()
    response = await call_next(request)
    ms = round((time.perf_counter() - start) * 1000)
    log_entry = {
        "req_id": req_id,
        "method": request.method,
        "path": request.url.path,
        "status": response.status_code,
        "ms": ms,
        "ip": request.headers.get("cf-connecting-ip") or request.headers.get("x-forwarded-for") or request.client.host,
    }
    logger.info(_json.dumps(log_entry))
    response.headers["X-Request-Id"] = req_id
    return response

@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none'"
    return response

@app.middleware("http")
async def limit_request_size(request: Request, call_next):
    max_bytes = 1_048_576  # 1MB
    content_length = request.headers.get("content-length")
    if content_length and int(content_length) > max_bytes:
        from fastapi.responses import JSONResponse
        return JSONResponse(status_code=413, content={"detail": "Request body too large (max 1MB)"})
    return await call_next(request)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch-all: return clean JSON instead of raw Python traceback."""
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
    from fastapi.responses import JSONResponse
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "status": 500}
    )
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

async def run_with_timeout(coro_or_fn, *args, timeout_s: int = 30, label: str = "compute"):
    """Run a sync/async callable with a timeout. Returns result or raises HTTPException 503."""
    import asyncio
    from concurrent.futures import ThreadPoolExecutor
    loop = asyncio.get_event_loop()
    try:
        future = loop.run_in_executor(None, coro_or_fn, *args)
        return await asyncio.wait_for(future, timeout=timeout_s)
    except asyncio.TimeoutError:
        logger.error(f"{label} timed out after {timeout_s}s")
        raise HTTPException(status_code=503, detail=f"{label} timed out. Please try again.")

# ─── ENCRYPTION HELPERS ───

_fernet = Fernet(os.environ['ENCRYPTION_KEY'].encode())

def encrypt_field(value: str) -> str:
    return _fernet.encrypt(value.encode()).decode()

def decrypt_field(value: str) -> str:
    try:
        return _fernet.decrypt(value.encode()).decode()
    except Exception:
        return value  # Return as-is if not encrypted (legacy data)

def encrypt_birth_data(data: dict) -> dict:
    encrypted = {}
    for key in ['birth_date', 'birth_time', 'timezone']:
        if key in data and data[key]:
            encrypted[key] = encrypt_field(str(data[key]))
    for key in ['latitude', 'longitude']:
        if key in data and data[key] is not None:
            encrypted[key] = encrypt_field(str(data[key]))
    for key in ['user_id', 'city', 'updated_at', 'time_note']:
        if key in data:
            encrypted[key] = data[key]
    encrypted['encrypted'] = True
    return encrypted

def decrypt_birth_data(data: dict) -> dict:
    if not data or not data.get('encrypted'):
        return data
    decrypted = dict(data)
    for key in ['birth_date', 'birth_time', 'timezone']:
        if key in decrypted:
            decrypted[key] = decrypt_field(decrypted[key])
    for key in ['latitude', 'longitude']:
        if key in decrypted:
            raw = decrypt_field(decrypted[key])
            try:
                decrypted[key] = float(raw)
            except Exception:
                # Graceful fallback for legacy/mismatched encryption payloads
                # so profile/modes endpoints don't hard-fail.
                decrypted[key] = None
    return decrypted

# ─── MODELS ───

class EmailLogin(BaseModel):
    login: str  # email OR @username
    password: str

    @validator("login", pre=True)
    def strip_login(cls, v):
        if not isinstance(v, str) or not v.strip():
            raise ValueError("login is required")
        if len(v) > 254:
            raise ValueError("login too long")
        return v.strip()

    @validator("password", pre=True)
    def check_password(cls, v):
        if not isinstance(v, str) or not v:
            raise ValueError("password is required")
        if len(v) > 128:
            raise ValueError("password too long")
        return v

class RegisterInput(BaseModel):
    username: str
    email: str
    password: str
    name: str = ""

    @validator("username", pre=True)
    def strip_username(cls, v):
        if not isinstance(v, str) or not v.strip():
            raise ValueError("username is required")
        return v.strip().lower()

    @validator("email", pre=True)
    def strip_email(cls, v):
        if not isinstance(v, str) or not v.strip():
            raise ValueError("email is required")
        return v.strip().lower()

    @validator("password", pre=True)
    def check_password(cls, v):
        if not isinstance(v, str) or not v:
            raise ValueError("password is required")
        if len(v) < 6:
            raise ValueError("password must be at least 6 characters")
        if len(v) > 128:
            raise ValueError("password too long")
        return v

class UsernameSet(BaseModel):
    username: str

def hash_password(pw: str) -> str:
    return hashlib.sha256(pw.encode()).hexdigest()

class OnboardingInput(BaseModel):
    birth_date: str  # ISO format YYYY-MM-DD
    birth_time: str  # HH:MM
    timezone: str
    latitude: float
    longitude: float
    city: str
    display_name: Optional[str] = None
    primary_mode: str = "intimacy"  # intimacy/friendship/collaboration
    exposure_level: str = "dynamics"  # ghost/vibe/dynamics

    @validator("birth_date")
    def validate_birth_date(cls, v):
        import re
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", v):
            raise ValueError("birth_date must be YYYY-MM-DD")
        return v

    @validator("birth_time")
    def validate_birth_time(cls, v):
        import re
        if not re.match(r"^\d{2}:\d{2}(:\d{2})?$", v) and v not in ("unknown", "noon", ""):
            raise ValueError("birth_time must be HH:MM")
        return v

    @validator("latitude")
    def validate_lat(cls, v):
        if not -90 <= v <= 90:
            raise ValueError("latitude must be between -90 and 90")
        return v

    @validator("longitude")
    def validate_lon(cls, v):
        if not -180 <= v <= 180:
            raise ValueError("longitude must be between -180 and 180")
        return v

    @validator("primary_mode")
    def validate_mode(cls, v):
        if v not in ("intimacy", "friendship", "collaboration"):
            raise ValueError("primary_mode must be intimacy/friendship/collaboration")
        return v

class ProfileUpdate(BaseModel):
    display_name: Optional[str] = None
    primary_mode: Optional[str] = None
    exposure_level: Optional[str] = None
    bio: Optional[str] = None
    interests: Optional[List[str]] = None
    picture: Optional[str] = None
    username: Optional[str] = None
    email: Optional[str] = None
    language: Optional[str] = None  # en, es, pt, ar, he, de, ja, zh
    city: Optional[str] = None  # current city of residence

class ConnectionRequest(BaseModel):
    target_user_id: str
    message: Optional[str] = None

class CircleCreate(BaseModel):
    name: str
    member_ids: List[str]

class ThreadCreate(BaseModel):
    circle_id: str
    template: str  # plan/decide/build/resolve/sync/share
    goal: str
    status: str = "active"

class MessageSend(BaseModel):
    content: str

    @validator("content")
    def check_content(cls, v):
        if not v or not v.strip():
            raise ValueError("content cannot be empty")
        if len(v) > 4000:
            raise ValueError("content too long (max 4000 chars)")
        return v

class ThreadMessage(BaseModel):
    content: str

class PollOption(BaseModel):
    text: str

class PollCreate(BaseModel):
    question: str
    options: List[str]
    deadline: Optional[str] = None

class PollVote(BaseModel):
    option_index: int

class TaskCreate(BaseModel):
    title: str
    assignee_id: Optional[str] = None

class TaskUpdate(BaseModel):
    status: Optional[str] = None  # todo, in_progress, done

class DeckCreate(BaseModel):
    name: str

class DeckMember(BaseModel):
    user_id: Optional[str] = None
    name: Optional[str] = None
    birth_date: Optional[str] = None
    birth_time: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    city: Optional[str] = None
    timezone: Optional[str] = None
    role: str
    sub_circle: Optional[str] = None

class GhostProfile(BaseModel):
    name: str
    birth_date: Optional[str] = None

class DeckUpdate(BaseModel):
    name: Optional[str] = None

class SubCircleCreate(BaseModel):
    name: str

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

# ─── AUTH HELPERS ───

async def get_current_user(request: Request):
    # Check cookies first, then Authorization header
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    expires_at = session["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


# ─── HEALTH ENDPOINT ───

@app.get("/health")
async def health_check():
    """Health check for load balancers and monitoring."""
    health = {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "version": "1.0.0",
        "checks": {}
    }
    
    # Check MongoDB
    try:
        await client.admin.command("ping")
        health["checks"]["mongodb"] = {"status": "ok"}
    except Exception as e:
        health["checks"]["mongodb"] = {"status": "error", "message": str(e)}
        health["status"] = "unhealthy"
    
    # Check if we can query users collection
    try:
        await db.users.find_one({}, {"_id": 0, "user_id": 1})
        health["checks"]["database_query"] = {"status": "ok"}
    except Exception as e:
        health["checks"]["database_query"] = {"status": "error", "message": str(e)}
        health["status"] = "unhealthy"
    
    return health

# ─── AUTH ROUTES ───

@api_router.post("/auth/session")
async def exchange_session(request: Request, response: Response):
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    async with httpx.AsyncClient() as http_client:
        resp = await http_client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session_id")
        data = resp.json()
    email = data["email"]
    name = data.get("name", "")
    picture = data.get("picture", "")
    session_token = data["session_token"]
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one({"email": email}, {"$set": {"name": name, "picture": picture, "updated_at": datetime.now(timezone.utc).isoformat()}})
    else:
        # INVITE-ONLY: check for pending invite
        pending_invite = await db.invites.find_one({"status": "pending"}, {"_id": 0})
        # Also check if email matches any invite's ghost profile or if user was pre-created by claim
        pre_created = await db.users.find_one({"email": email, "onboarded": False}, {"_id": 0})
        if not pending_invite and not pre_created:
            raise HTTPException(status_code=403, detail="Prism is invite-only. You need an invite link to join.")
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id, "email": email, "name": name, "picture": picture,
            "onboarded": False, "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        })
    await db.user_sessions.delete_many({"user_id": user_id})
    await db.user_sessions.insert_one({
        "user_id": user_id, "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    response.set_cookie(key="session_token", value=session_token, httponly=True,
                        secure=True, samesite="none", path="/", max_age=7*24*3600)
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return user

@api_router.get("/auth/me")
async def auth_me(user=Depends(get_current_user)):
    return user


@api_router.post("/auth/set-username")
async def set_username(data: UsernameSet, user=Depends(get_current_user)):
    """Set or update username. Must be unique, lowercase, alphanumeric + underscores."""
    import re
    username = data.username.strip().lower()
    if not re.match(r'^[a-z0-9_]{3,20}$', username):
        raise HTTPException(status_code=400, detail="Username must be 3-20 chars, lowercase letters, numbers, underscores only.")
    existing = await db.users.find_one({"username": username, "user_id": {"$ne": user["user_id"]}}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Username already taken.")
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"username": username, "updated_at": datetime.now(timezone.utc).isoformat()}})
    return {"ok": True, "username": username}

@api_router.get("/auth/check-username/{username}")
async def check_username(username: str):
    """Public — check if username is available."""
    username = username.strip().lower()

class PasswordChange(BaseModel):
    current_password: Optional[str] = None
    new_password: str

@api_router.post("/auth/change-password")
async def change_password(data: PasswordChange, user=Depends(get_current_user)):
    """Change password. Current password required if one exists."""
    if user.get("password_hash"):
        if not data.current_password or hash_password(data.current_password) != user["password_hash"]:
            raise HTTPException(status_code=400, detail="Current password is incorrect.")
    if len(data.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"password_hash": hash_password(data.new_password)}})
    return {"ok": True}

@api_router.post("/auth/forgot-password")
async def forgot_password(request: Request, data: ForgotPasswordRequest):
    """Request password reset. Sends reset token to email (or logs it if no email provider)."""
    email = data.email.lower().strip()
    user = await db.users.find_one({"email": email}, {"_id": 0, "user_id": 1, "email": 1, "name": 1})
    
    if not user:
        # Don't reveal if email exists
        return {"ok": True, "message": "If an account exists, a reset link has been sent."}
    
    # Generate reset token (valid for 1 hour)
    reset_token = hashlib.sha256(f"{user['user_id']}{datetime.now(timezone.utc).timestamp()}{os.environ.get('ENCRYPTION_KEY', 'dev')}".encode()).hexdigest()[:32]
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
    
    # Store reset token
    await db.password_resets.insert_one({
        "token": reset_token,
        "user_id": user["user_id"],
        "email": email,
        "expires_at": expires_at,
        "used": False,
        "created_at": datetime.now(timezone.utc)
    })
    
    # TODO: Send actual email here
    # For now, log it so admin can send manually or user can check logs
    logger.info(f"PASSWORD_RESET_TOKEN for {email}: {reset_token}")
    
    return {"ok": True, "message": "If an account exists, a reset link has been sent."}

@api_router.post("/auth/reset-password")
async def reset_password(request: Request, data: ResetPasswordRequest):
    """Reset password using token from forgot-password."""
    if len(data.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    
    # Find valid token
    reset_record = await db.password_resets.find_one({
        "token": data.token,
        "used": False,
        "expires_at": {"$gt": datetime.now(timezone.utc)}
    })
    
    if not reset_record:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token.")
    
    # Update password
    await db.users.update_one(
        {"user_id": reset_record["user_id"]},
        {"$set": {"password_hash": hash_password(data.new_password)}}
    )
    
    # Mark token as used
    await db.password_resets.update_one(
        {"_id": reset_record["_id"]},
        {"$set": {"used": True, "used_at": datetime.now(timezone.utc)}}
    )
    
    # Invalidate all existing sessions for security
    await db.user_sessions.delete_many({"user_id": reset_record["user_id"]})
    
    return {"ok": True, "message": "Password reset successfully. Please log in with your new password."}

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_many({"session_token": session_token})
    response.delete_cookie("session_token", path="/", secure=True, samesite="none")
    return {"ok": True}

@limiter.limit("5/minute")
@api_router.post("/auth/login")
async def email_login(request: Request, data: EmailLogin, response: Response):
    """Login with email or @username + password."""
    login = data.login.strip()
    # Support: @username, username (plain), or email
    if login.startswith("@"):
        user = await db.users.find_one({"username": login[1:].lower()}, {"_id": 0})
    elif "@" not in login:
        # Try as username first, then email
        user = await db.users.find_one({"username": login.lower()}, {"_id": 0})
        if not user:
            user = await db.users.find_one({"email": login.lower()}, {"_id": 0})
    else:
        user = await db.users.find_one({"email": login.lower()}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    pw_hash = user.get("password_hash")
    if not pw_hash or pw_hash != hash_password(data.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    session_token = f"session_{uuid.uuid4().hex}"
    await db.user_sessions.delete_many({"user_id": user["user_id"]})
    await db.user_sessions.insert_one({
        "user_id": user["user_id"], "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    response.set_cookie(key="session_token", value=session_token, httponly=True,
                        secure=True, samesite="none", path="/", max_age=7*24*3600)
    return user

@api_router.post("/auth/register")
async def register(request: Request, data: RegisterInput, response: Response):
    """Register new user with email, username, password."""
    username = data.username.strip().lower()
    email = data.email.strip().lower()
    password = data.password
    name = data.name.strip() if data.name else username
    
    # Validate
    if not username or not re.match(r'^[a-z0-9_]{3,20}$', username):
        raise HTTPException(status_code=400, detail="Username must be 3-20 chars, lowercase letters/numbers/underscores.")
    if not email or "@" not in email:
        raise HTTPException(status_code=400, detail="Valid email required.")
    if not password or len(password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    
    # Check uniqueness
    if await db.users.find_one({"username": username}, {"_id": 0}):
        raise HTTPException(status_code=400, detail="Username already taken.")
    if await db.users.find_one({"email": email}, {"_id": 0}):
        raise HTTPException(status_code=400, detail="Email already registered.")
    
    now = datetime.now(timezone.utc).isoformat()
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    session_token = f"session_{uuid.uuid4().hex}"
    
    # Create user
    user_doc = {
        "user_id": user_id, "email": email, "username": username,
        "name": name, "display_name": name,
        "picture": "", "password_hash": hash_password(password),
        "onboarded": False, "primary_mode": "intimacy", "exposure_level": "dynamics",
        "created_at": now, "updated_at": now,
    }
    await db.users.insert_one(user_doc)
    
    # Session
    await db.user_sessions.insert_one({
        "user_id": user_id, "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": now
    })
    # Use secure=False for HTTP development, change to secure=True for HTTPS production
    response.set_cookie(key="session_token", value=session_token, httponly=True,
                        secure=False, samesite="lax", path="/", max_age=7*24*3600)
    
    return {"ok": True, "user_id": user_id}

# ─── PROFILE / ONBOARDING ROUTES ───

@limiter.limit("3/minute")
@api_router.post("/profile/onboard")
async def onboard(request: Request, data: OnboardingInput, user=Depends(get_current_user)):
    # Validate inputs before computation
    is_valid, error_msg = validate_birth_data(data.birth_date, data.birth_time, data.timezone, data.latitude, data.longitude)
    if not is_valid:
        raise HTTPException(status_code=400, detail=error_msg)
    
    try:
        profile = await run_with_timeout(safe_compute_full_profile, data.birth_date, data.birth_time, data.timezone, data.latitude, data.longitude, timeout_s=30, label="onboard compute")
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Engine computation error: {e}")
        raise HTTPException(status_code=400, detail=f"Chart computation failed: {str(e)}")
    now = datetime.now(timezone.utc).isoformat()
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {
        "onboarded": True, "birth_data_encrypted": True,
        "city": data.city, "display_name": data.display_name or user.get("name", ""),
        "primary_mode": data.primary_mode, "exposure_level": data.exposure_level,
        "bio": "", "updated_at": now
    }})
    # Store birth data encrypted
    birth_record = encrypt_birth_data({
        "user_id": user["user_id"], "birth_date": data.birth_date,
        "birth_time": data.birth_time, "timezone": data.timezone,
        "latitude": data.latitude, "longitude": data.longitude,
        "city": data.city, "updated_at": now
    })
    await db.birth_data.update_one(
        {"user_id": user["user_id"]},
        {"$set": birth_record},
        upsert=True
    )
    # Store force profile
    forces_doc = {
        "user_id": user["user_id"],
        **profile["forces"]["forces"],
        "chart_math_version": CHART_MATH_VERSION,
        "computed_at": now
    }
    await db.planetary_force_profiles.update_one(
        {"user_id": user["user_id"]}, {"$set": forces_doc}, upsert=True)
    # Store pillar profile
    pillar_doc = {
        "user_id": user["user_id"],
        **profile["pillars"],
        "computed_at": now
    }
    await db.pillar_profiles.update_one(
        {"user_id": user["user_id"]}, {"$set": pillar_doc}, upsert=True)
    # Store D1 chart for reference (lagna_sign needed for display)
    chart_meta = {
        "user_id": user["user_id"],
        "lagna_sign": profile["chart"]["lagna_sign"],
        "sun_sign": profile["chart"]["D1"]["Sun"]["sign"],
        "moon_sign": profile["chart"]["D1"]["Moon"]["sign"],
        "chart_math_version": CHART_MATH_VERSION,
        "computed_at": now
    }
    await db.chart_metadata.update_one(
        {"user_id": user["user_id"]}, {"$set": chart_meta}, upsert=True)
    # Store structural signature
    sig_doc = {"user_id": user["user_id"], **profile["signature"], "computed_at": now}
    await db.structural_signatures.update_one(
        {"user_id": user["user_id"]}, {"$set": sig_doc}, upsert=True)
    return {"ok": True, "forces": profile["forces"]["forces"], "pillars": profile["pillars"]}

@api_router.get("/profile/me")
async def get_my_profile(user=Depends(get_current_user)):
    forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    pillars = await db.pillar_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    chart_meta = await db.chart_metadata.find_one({"user_id": user["user_id"]}, {"_id": 0})
    birth_info = await db.birth_data.find_one({"user_id": user["user_id"]}, {"_id": 0})
    birth_info = decrypt_birth_data(birth_info) if birth_info else None
    time_accuracy = "exact"
    if birth_info:
        ta = birth_info.get("time_note", "exact")
        if "range" in ta:
            time_accuracy = "estimated"
        elif "unknown" in ta or "noon" in ta:
            time_accuracy = "unknown"
    return {
        "user": user, "forces": forces, "pillars": pillars,
        "chart_meta": chart_meta, "time_accuracy": time_accuracy,
        "birth_info": {
            "birth_date": birth_info.get("birth_date") if birth_info else None,
            "birth_time": birth_info.get("birth_time") if birth_info else None,
            "city": birth_info.get("city") if birth_info else (user.get("city") if user else None),
        } if birth_info else None
    }

@api_router.put("/profile/update")
async def update_profile(data: ProfileUpdate, user=Depends(get_current_user)):
    updates = {}
    now = datetime.now(timezone.utc)

    if data.display_name is not None:
        updates["display_name"] = data.display_name
    if data.primary_mode is not None:
        updates["primary_mode"] = data.primary_mode
    if data.exposure_level is not None:
        updates["exposure_level"] = data.exposure_level
    if data.bio is not None:
        updates["bio"] = data.bio
    if data.interests is not None:
        updates["interests"] = data.interests[:20]
    if data.picture is not None:
        updates["picture"] = data.picture

    # Username — 14-day throttle
    if data.username is not None:
        import re
        uname = data.username.strip().lower()
        if re.match(r'^[a-z0-9_]{3,20}$', uname) and uname != user.get("username"):
            # Check 14-day throttle
            last_change = user.get("username_changed_at")
            if last_change:
                last_dt = datetime.fromisoformat(last_change.replace("Z", "+00:00"))
                days_since = (now.astimezone() - last_dt).days if last_dt.tzinfo else (now - last_dt.replace(tzinfo=None)).days
                if days_since < 14:
                    days_left = 14 - days_since
                    raise HTTPException(status_code=400, detail=f"Username can only be changed once every 14 days. {days_left} day(s) remaining.")
            existing = await db.users.find_one({"username": uname, "user_id": {"$ne": user["user_id"]}}, {"_id": 0})
            if existing:
                raise HTTPException(status_code=400, detail="Username already taken.")
            updates["username"] = uname
            updates["username_changed_at"] = now.isoformat()

    # Email change
    if data.email is not None:
        new_email = data.email.strip().lower()
        if new_email and new_email != user.get("email"):
            import re as re2
            if not re2.match(r'^[^@]+@[^@]+\.[^@]+$', new_email):
                raise HTTPException(status_code=400, detail="Invalid email address.")
            existing_email = await db.users.find_one({"email": new_email, "user_id": {"$ne": user["user_id"]}}, {"_id": 0})
            if existing_email:
                raise HTTPException(status_code=400, detail="Email already in use by another account.")
            updates["email"] = new_email

    if data.language is not None and data.language in ("en", "es", "pt", "ar", "he", "de", "ja", "zh"):
        updates["language"] = data.language

    if data.city is not None:
        updates["city"] = data.city.strip()

    if updates:
        updates["updated_at"] = now.isoformat()
        await db.users.update_one({"user_id": user["user_id"]}, {"$set": updates})
    updated = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return updated

@api_router.put("/profile/onboarding-meta")
async def save_onboarding_meta(request: Request, user=Depends(get_current_user)):
    """Save extended onboarding metadata: relational baseline, temporal calibration, intent, visibility."""
    body = await request.json()
    allowed = [
        'relational_baseline', 'temporal_calibration',
        'intent_primary', 'intent_secondary',
        'visibility', 'matching_mode', 'preview_enabled',
        'time_accuracy', 'before_sunrise',
    ]
    update = {k: v for k, v in body.items() if k in allowed}
    if update:
        await db.users.update_one({'user_id': user['user_id']}, {'$set': update})
    return {'status': 'ok'}


@limiter.limit("10/minute")
@api_router.post("/compatibility/{target_user_id}/sigil")
async def generate_synastry_sigil(
    target_user_id: str,
    request: Request,
    user=Depends(get_current_user)
):
    """
    Generate or retrieve a cached Synastry Sigil image for this pair.
    Expensive (GPT Image 1) — result is cached per pair+mode in MongoDB.
    """
    import base64
    import os
    from synastry_art import compile_synastry_prompt, get_cache_key

    body = await request.json()
    mode    = body.get("mode", "closeness")
    style   = "cosmic"
    theme   = body.get("theme", "dark")   # "dark" or "light"
    force_regen = body.get("force_regen", False)
    variant = body.get("variant") or body.get("rank") or body.get("slot") or "primary"
    requested_match_type = body.get("match_type") or body.get("dynamic_match_type") or ""

    uid = user["user_id"]
    cache_key = get_cache_key(uid, target_user_id, mode, theme, variant, requested_match_type)

    # Check cache first
    if not force_regen:
        cached = await db.synastry_sigils.find_one({"cache_key": cache_key}, {"_id": 0})
        if cached and cached.get("image_base64"):
            return {"image_base64": cached["image_base64"], "cached": True, "style": cached.get("style", style)}

    # Need compatibility data for the prompt
    compat_data = await db.compatibility_cache.find_one({"user_id_a": uid, "user_id_b": target_user_id}, {"_id": 0})
    if not compat_data:
        compat_data = await db.compatibility_cache.find_one({"user_id_a": target_user_id, "user_id_b": uid}, {"_id": 0})

    # Build indices from available data
    indices = {}
    match_type = "Curious Together"
    loop_type  = ""
    name_a = (user.get("display_name") or user.get("name", "")).split()[0]
    target_u = await db.users.find_one({"user_id": target_user_id}, {"_id": 0, "display_name": 1, "name": 1})
    name_b = ((target_u or {}).get("display_name") or (target_u or {}).get("name", "")).split()[0]

    if compat_data:
        indices   = compat_data.get("indices", {})
        match_type = requested_match_type or compat_data.get("match_type_display") or compat_data.get("match_type") or compat_data.get("primary_match_type", "Curious Together")
        # Allow explicit secondary/tertiary selection by client when provided
        if not requested_match_type:
            if str(variant).lower() in ["secondary", "2", "second"]:
                match_type = compat_data.get("secondary_match_type") or match_type
            elif str(variant).lower() in ["third", "tertiary", "3"]:
                match_type = compat_data.get("third_match_type") or compat_data.get("tertiary_match_type") or match_type
        loop_type  = (compat_data.get("deeper_patterns") or {}).get("loop_type", {})
        if isinstance(loop_type, dict): loop_type = loop_type.get("type", "")

    # Compile prompt
    prompt = compile_synastry_prompt(
        match_type=match_type,
        loop_type=loop_type,
        indices=indices,
        mode=mode,
        style=style,
        name_a=name_a,
        name_b=name_b,
        theme=theme,
    )

    # Generate image (local Stable Diffusion service)
    try:
        local_sd_url = os.environ.get("LOCAL_SD_URL", "http://127.0.0.1:7861/generate")
        image_base64 = None
        last_status = None
        async with httpx.AsyncClient(timeout=240.0) as client:
            for attempt in range(3):
                steps = 6 if attempt == 0 else 4
                r = await client.post(local_sd_url, json={
                    "prompt": prompt,
                    "width": 512,
                    "height": 512,
                    "guidance_scale": 0.0,
                    "steps": steps,
                })
                last_status = r.status_code
                if r.status_code == 200:
                    payload = r.json()
                    image_base64 = payload.get("image_base64")
                    if image_base64:
                        break
                await asyncio.sleep(0.35)

        if not image_base64:
            raise HTTPException(status_code=500, detail=f"Image generation failed: local SD returned {last_status}")

        # Cache result
        await db.synastry_sigils.update_one(
            {"cache_key": cache_key},
            {"$set": {
                "cache_key": cache_key,
                "user_id_a": uid,
                "user_id_b": target_user_id,
                "mode": mode,
                "style": style,
                "theme": theme,
                "image_base64": image_base64,
                "prompt": prompt,
                "generated_at": datetime.now(timezone.utc).isoformat(),
            }},
            upsert=True,
        )
        return {"image_base64": image_base64, "cached": False, "style": style, "theme": theme}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image generation failed: {str(e)}")



@api_router.get("/jyotish/reading")
async def get_jyotish_reading(user=Depends(get_current_user), lang: str = "en"):
    """Generate individual Jyotish reading from the user's chart."""
    from jyotish_reading import render_jyotish_reading
    uid = user["user_id"]
    chart = await db.chart_metadata.find_one({"user_id": uid}, {"_id": 0})
    forces_doc = await db.planetary_force_profiles.find_one({"user_id": uid}, {"_id": 0})
    if not chart or not forces_doc:
        raise HTTPException(status_code=404, detail="Chart not found. Complete onboarding first.")
    forces = {p: forces_doc.get(p, 50) for p in ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"]}
    name = user.get("display_name") or user.get("name", "")
    return render_jyotish_reading(chart, forces, name, lang)


@api_router.get("/compatibility/{target_user_id}/jyotish")
async def get_jyotish_synastry(target_user_id: str, user=Depends(get_current_user), lang: str = "en"):
    """Generate Jyotish synastry reading for two users."""
    from jyotish_synastry import render_jyotish_synastry
    uid = user["user_id"]
    chart_a = await db.chart_metadata.find_one({"user_id": uid}, {"_id": 0})
    chart_b = await db.chart_metadata.find_one({"user_id": target_user_id}, {"_id": 0})
    if not chart_a or not chart_b:
        raise HTTPException(status_code=404, detail="One or both charts not found.")
    forces_a_doc = await db.planetary_force_profiles.find_one({"user_id": uid}, {"_id": 0}) or {}
    forces_b_doc = await db.planetary_force_profiles.find_one({"user_id": target_user_id}, {"_id": 0}) or {}
    PLANETS = ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"]
    forces_a = {p: forces_a_doc.get(p, 50) for p in PLANETS}
    forces_b = {p: forces_b_doc.get(p, 50) for p in PLANETS}
    target_user = await db.users.find_one({"user_id": target_user_id}, {"_id": 0, "display_name": 1, "name": 1})
    name_a = user.get("display_name") or user.get("name", "")
    name_b = (target_user or {}).get("display_name") or (target_user or {}).get("name", "")
    return render_jyotish_synastry(chart_a, chart_b, forces_a, forces_b, name_a, name_b, lang)



async def get_birth_data_display(user=Depends(get_current_user)):
    """Return decrypted birth info for display in settings."""
    uid = user["user_id"]
    bd = await db.birth_data.find_one({"user_id": uid}, {"_id": 0})
    if not bd:
        return {"birth_date": "", "birth_time": "", "city": "", "timezone": ""}
    dec = decrypt_birth_data(bd)
    return {
        "birth_date": dec.get("birth_date", ""),
        "birth_time": dec.get("birth_time", ""),
        "city":       dec.get("city", ""),
        "timezone":   dec.get("timezone", ""),
        "latitude":   dec.get("latitude"),
        "longitude":  dec.get("longitude"),
    }


@api_router.put("/profile/birth")
async def update_birth_data(request: Request, user=Depends(get_current_user)):
    """Update birth date, time, and/or birth location. Recomputes chart if date/time changes."""
    uid = user["user_id"]
    body = await request.json()
    bd = await db.birth_data.find_one({"user_id": uid}, {"_id": 0})
    existing = decrypt_birth_data(bd) if bd else {}

    birth_date = body.get("birth_date", existing.get("birth_date", ""))
    birth_time = body.get("birth_time", existing.get("birth_time", "12:00"))
    city       = body.get("city", existing.get("city", ""))
    tz_str     = body.get("timezone", existing.get("timezone", "UTC"))  # renamed to avoid shadowing datetime.timezone
    latitude   = body.get("latitude", existing.get("latitude", 0))
    longitude  = body.get("longitude", existing.get("longitude", 0))

    if not birth_date:
        raise HTTPException(status_code=400, detail="Birth date required")

    # Re-encrypt and store
    now_str = datetime.now(timezone.utc).isoformat()
    new_record = encrypt_birth_data({
        "user_id": uid, "birth_date": birth_date, "birth_time": birth_time,
        "timezone": tz_str, "latitude": float(latitude or 0), "longitude": float(longitude or 0),
        "city": city, "encrypted": True,
        "created_at": existing.get("created_at", now_str),
    })
    new_record["updated_at"] = now_str
    await db.birth_data.update_one({"user_id": uid}, {"$set": new_record}, upsert=True)

    # Recompute chart + profile if date or time changed
    if birth_date != existing.get("birth_date") or birth_time != existing.get("birth_time") or \
       city != existing.get("city"):
        try:
            profile = await run_with_timeout(compute_full_profile, birth_date, birth_time, tz_str, float(latitude or 0), float(longitude or 0), timeout_s=30, label="birth update compute")
            await db.users.update_one({"user_id": uid}, {"$set": {
                "structural_signature": profile["structural_signature"],
                "pillars": profile["pillars"],
            }})
            await db.planetary_force_profiles.update_one({"user_id": uid}, {"$set": {**profile["forces"], "user_id": uid}}, upsert=True)
            await db.pillar_profiles.update_one({"user_id": uid}, {"$set": {**profile["pillars"], "user_id": uid}}, upsert=True)
            await db.chart_metadata.update_one({"user_id": uid}, {"$set": {"lagna_sign": profile["chart"].get("lagna_sign", 0), "D1": profile["chart"].get("D1", {}), "user_id": uid}}, upsert=True)
            # Clear reading cache + compatibility cache (birth data changed = stale results)
            await db.reading_cache.delete_one({"user_id": uid})
            await db.personal_readings.delete_one({"user_id": uid})
            await db.compatibility_cache.delete_many({"$or": [{"user_id": uid}, {"target_user_id": uid}]})
            logger.info(f"Cleared caches for user {uid} after birth data update.")
        except Exception as e:
            pass  # Birth update saved, chart recompute failed silently

    return {"status": "ok", "birth_date": birth_date, "birth_time": birth_time, "city": city}



async def add_photo(request: Request, user=Depends(get_current_user)):
    """Add a photo URL to the user's photos array (max 5)."""
    body = await request.json()
    url = body.get("url", "")
    if not url:
        raise HTTPException(status_code=400, detail="URL required")
    current = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "photos": 1})
    photos = current.get("photos", []) if current else []
    if len(photos) >= 5:
        raise HTTPException(status_code=400, detail="Maximum 5 photos")
    photos.append(url)
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"photos": photos}})
    return {"ok": True, "photos": photos}

@api_router.delete("/profile/photos/{index}")
async def remove_photo(index: int, user=Depends(get_current_user)):
    """Remove a photo by index."""
    current = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "photos": 1})
    photos = current.get("photos", []) if current else []
    if 0 <= index < len(photos):
        photos.pop(index)
        await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"photos": photos}})
    return {"ok": True, "photos": photos}

@api_router.post("/profile/upload-photo")
async def upload_photo(request: Request, user=Depends(get_current_user)):
    """Upload a photo as base64, store as data URL (max 5 photos, max 2MB each)."""
    body = await request.json()
    data_url = body.get("data_url", "")
    if not data_url or not data_url.startswith("data:image/"):
        raise HTTPException(status_code=400, detail="Invalid image data")
    if len(data_url) > 2 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image too large (max 2MB)")
    current = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "photos": 1})
    photos = current.get("photos", []) if current else []
    if len(photos) >= 5:
        raise HTTPException(status_code=400, detail="Maximum 5 photos")
    photos.append(data_url)
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"photos": photos}})
    return {"ok": True, "photos": photos}

# ─── CITY SEARCH ───

@api_router.get("/cities/search")
async def city_search(q: str = "", limit: int = 10):
    results = search_cities(q, limit)
    return results

# ─── NATAL CHART DATA ───

SIGN_GLYPHS = ["Ari", "Tau", "Gem", "Can", "Leo", "Vir", "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis"]

@api_router.get("/chart/{target_user_id}")
async def get_chart_data(target_user_id: str, user=Depends(get_current_user)):
    """Return full chart data for SVG rendering."""
    birth = await db.birth_data.find_one({"user_id": target_user_id}, {"_id": 0})
    if not birth:
        raise HTTPException(status_code=404, detail="Birth data not found")
    birth = decrypt_birth_data(birth)
    forces_doc = await db.planetary_force_profiles.find_one({"user_id": target_user_id}, {"_id": 0})
    try:
        from prism_engine import compute_chart, PLANETS as ALL_PLANETS
        chart = compute_chart(birth["birth_date"], birth["birth_time"], birth["timezone"], birth["latitude"], birth["longitude"])
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    SIGN_NAMES_LOCAL = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"]
    planets = []
    for p in ALL_PLANETS:
        d1 = chart["D1"][p]
        planets.append({
            "name": p,
            "sign": d1["sign"],
            "sign_name": SIGN_NAMES_LOCAL[d1["sign"]],
            "sign_glyph": SIGN_GLYPHS[d1["sign"]],
            "house": d1["house"],
            "degree": round(d1["degree"], 2),
            "longitude": round(d1["longitude"], 2),
            "retrograde": d1.get("retrograde", False),
            "dignity": d1.get("dignity", "neutral"),
            "force": round(forces_doc.get(p, 50), 1) if forces_doc else 50,
        })
    return {
        "lagna_sign": chart["lagna_sign"],
        "lagna_name": SIGN_NAMES_LOCAL[chart["lagna_sign"]],
        "planets": planets,
        "metadata": chart["metadata"],
    }

# ─── DISCOVER ROUTES ───

SIGN_NAMES = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
              "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]

def apply_exposure_filter(data, exposure_level, is_connected=False):
    """Filter data based on target user's exposure level."""
    if exposure_level == "dynamics" or is_connected:
        return data  # Full access for dynamics or connected users
    if exposure_level == "vibe":
        # Show match type + pillar tendencies, hide specific forces/indices
        if "compatibility" in data:
            data["compatibility"] = {
                "attraction": round(data["compatibility"].get("attraction", 0) / 20) * 20,
                "friction": round(data["compatibility"].get("friction", 0) / 20) * 20,
                "stability": round(data["compatibility"].get("stability", 0) / 20) * 20,
                "power_imbalance": None,
                "repair": round(data["compatibility"].get("repair", 0) / 20) * 20,
                "structural_similarity": None,
                "compatibility_math_version": data["compatibility"].get("compatibility_math_version")
            }
        return data
    # ghost: minimal info
    return {
        "user_id": data.get("user_id"),
        "display_name": data.get("display_name"),
        "city": data.get("city"),
        "primary_mode": data.get("primary_mode"),
        "exposure_level": "ghost"
    }

@limiter.limit("30/minute")
@api_router.get("/discover")
async def discover(request: Request, user=Depends(get_current_user), mode: str = "intimacy",
                   city: Optional[str] = None, min_score: int = 0, limit: int = 20,
                   show_celebrities: bool = False, lang: Optional[str] = None):
    limit = min(max(1, limit), 40)  # hard cap: 1–40
    my_forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    if not my_forces:
        raise HTTPException(status_code=400, detail="Complete onboarding first")

    # Get blocked user IDs (both directions)
    blocked_docs = await db.blocks.find({"$or": [
        {"blocker_id": user["user_id"]},
        {"blocked_id": user["user_id"]}
    ]}, {"_id": 0}).to_list(500)
    blocked_ids = set()
    for bd in blocked_docs:
        blocked_ids.add(bd["blocker_id"] if bd["blocked_id"] == user["user_id"] else bd["blocked_id"])

    is_admin = user.get("is_admin", False)
    disc_lang = lang if lang in ("en", "es", "pt", "ar", "he", "de", "ja", "zh") else user.get("language", "en")

    # All users freely discoverable
    query = {"onboarded": True, "user_id": {"$ne": user["user_id"]}, "exposure_level": {"$ne": "ghost"}}
    if not show_celebrities:
        query["is_celebrity"] = {"$ne": True}
    if city:
        query["city"] = city
    candidates = await db.users.find(query, {"_id": 0}).to_list(200)

    # Get all accepted connections for this user
    my_conns = await db.connections.find({
        "$or": [{"from_user": user["user_id"]}, {"to_user": user["user_id"]}],
        "status": "accepted"
    }, {"_id": 0}).to_list(500)
    connected_ids = set()
    for conn in my_conns:
        other = conn["to_user"] if conn["from_user"] == user["user_id"] else conn["from_user"]
        connected_ids.add(other)

    # Get all pending connections
    pending_conns = await db.connections.find({
        "$or": [{"from_user": user["user_id"]}, {"to_user": user["user_id"]}],
        "status": "pending"
    }, {"_id": 0}).to_list(500)
    pending_ids = {}
    for conn in pending_conns:
        other = conn["to_user"] if conn["from_user"] == user["user_id"] else conn["from_user"]
        pending_ids[other] = conn["status"]

    results = []
    for cand in candidates:
        if cand["user_id"] in blocked_ids:
            continue
        cand_forces = await db.planetary_force_profiles.find_one({"user_id": cand["user_id"]}, {"_id": 0})
        if not cand_forces:
            continue
        cand_pillars = await db.pillar_profiles.find_one({"user_id": cand["user_id"]}, {"_id": 0})
        cand_chart = await db.chart_metadata.find_one({"user_id": cand["user_id"]}, {"_id": 0})
        forces_a = {"forces": {p: my_forces.get(p, 50) for p in PLANETS}}
        forces_b = {"forces": {p: cand_forces.get(p, 50) for p in PLANETS}}
        sun_a = my_forces.get("Sun", 50)
        sun_b = cand_forces.get("Sun", 50)
        compat = compute_full_compatibility(forces_a, forces_b, sun_a, sun_b)
        pillar_key = f"{mode}_index"
        my_pillars = await db.pillar_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
        pillar_score = 0
        if my_pillars and cand_pillars:
            pillar_score = round((my_pillars.get(pillar_key, 50) + cand_pillars.get(pillar_key, 50)) / 2, 1)
        if pillar_score < min_score:
            continue

        is_celeb = cand.get("is_celebrity", False)
        is_connected = cand["user_id"] in connected_ids
        is_pending = cand["user_id"] in pending_ids
        full_access = is_connected or is_celeb or is_admin

        match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})

        # Connection status
        if is_connected:
            conn_status = "accepted"
        elif is_pending:
            conn_status = "pending"
        else:
            conn_status = None

        # Base profile (always visible)
        result_item = {
            "user_id": cand["user_id"],
            "display_name": cand.get("display_name", cand.get("name", "")),
            "picture": cand.get("picture", ""),
            "photos": cand.get("photos", []),
            "city": cand.get("city", ""),
            "bio": cand.get("bio", ""),
            "interests": cand.get("interests", []),
            "primary_mode": cand.get("primary_mode", "intimacy"),
            "sun_sign": SIGN_NAMES[cand_chart["sun_sign"]] if cand_chart else "",
            "moon_sign": SIGN_NAMES[cand_chart["moon_sign"]] if cand_chart else "",
            "pillar_score": pillar_score,
            "connection_status": conn_status,
            "is_celebrity": is_celeb,
            "is_claimed": cand.get("claimed_by") is not None,
            "profile_type": "full" if full_access else "public",
        }

        # Public profile: pillars + compatibility preview + teaser
        if cand_pillars:
            result_item["pillars"] = {
                "closeness": round(cand_pillars.get("intimacy_index", 0), 1),
                "friendship": round(cand_pillars.get("friendship_index", 0), 1),
                "build": round(cand_pillars.get("collaboration_index", 0), 1),
            }

        # Compatibility preview (always shown — match type + chemistry label)
        avg_score = (compat["indices"]["attraction"] + compat["indices"]["stability"] + compat["indices"]["repair"]) / 3
        if avg_score >= 70:
            chemistry_label = "High Chemistry"
        elif avg_score >= 55:
            chemistry_label = "Good Match"
        elif avg_score >= 40:
            chemistry_label = "Worth Exploring"
        else:
            chemistry_label = "Different Worlds"
        result_item["preview"] = {
            "match_type": compat["match"]["primary_match_type"],
            "match_type_display": t_match_type(compat["match"]["primary_match_type"], disc_lang),
            "chemistry_label": chemistry_label,
            "match_color": match_info.get("color", "sky"),
            "match_accent": match_info.get("accent", "#EAE5DD"),
            "tagline": match_info.get("tagline", ""),
        }

        # Teaser indices (rounded to nearest 10, only 2 shown)
        result_item["teaser"] = {
            "attraction": round(compat["indices"]["attraction"] / 10) * 10,
            "stability": round(compat["indices"]["stability"] / 10) * 10,
        }

        if full_access:
            # Full compatibility data for connected users and celebrities
            result_item["compatibility"] = compat["indices"]
            result_item["match"] = compat["match"]
            result_item["match_color"] = match_info.get("color", "sky")
            result_item["match_tagline"] = match_info.get("tagline", "")
            result_item["match_info"] = match_info
            result_item["time_accuracy"] = "exact"
            birth_info = await db.birth_data.find_one({"user_id": cand["user_id"]}, {"_id": 0})
            if birth_info:
                ta = birth_info.get("time_note", "exact")
                if "range" in ta: result_item["time_accuracy"] = "estimated"
                elif "unknown" in ta or "noon" in ta: result_item["time_accuracy"] = "unknown"
            result_item["exposure_level"] = cand.get("exposure_level", "dynamics")
            # Emotional weather
            pair_idx = {k: v for k, v in compat["indices"].items() if k != "compatibility_math_version"}
            _f = pair_idx.get("friction", 0)
            _s = pair_idx.get("stability", 50)
            _r = pair_idx.get("repair", 50)
            _a = pair_idx.get("attraction", 50)
            _sec = 0.60 * _s + 0.40 * _r
            _lt = "low_signal"
            if _f >= 50 and _r <= 55: _lt = "volatility"
            elif _a >= 70 and _sec <= 60: _lt = "hot_cold"
            elif _sec >= 75 and _f <= 35 and _r >= 65: _lt = "high_harmony"
            elif pair_idx.get("power_imbalance", 0) >= 40: _lt = "power_strain"
            elif pair_idx.get("structural_similarity", 50) >= 70 and _f >= 35: _lt = "mirror_amplification"
            plutchik_data = compute_plutchik_pair_emotion(pair_idx, _lt)
            result_item["emotional_weather"] = {
                "good_top": plutchik_data["good_state"]["top"],
                "stress_top": plutchik_data["stress_state"]["top"],
                "good_dyads": plutchik_data["good_state"]["dyads"],
            }

        results.append(result_item)
    # Deterministic sort: pillar score desc, then by teaser attraction desc
    results.sort(key=lambda r: (
        -(r.get("pillar_score") or 0),
        -(r.get("compatibility", r.get("teaser", {})).get("stability") or r.get("teaser", {}).get("stability", 0)),
        r.get("user_id", "")
    ))
    return results[:limit]

# ─── COMPATIBILITY DETAIL ───

@api_router.get("/compatibility/{target_user_id}")
async def get_compatibility(target_user_id: str, user=Depends(get_current_user), lang: Optional[str] = None):
    my_forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    target_forces = await db.planetary_force_profiles.find_one({"user_id": target_user_id}, {"_id": 0})
    if not my_forces or not target_forces:
        raise HTTPException(status_code=404, detail="Profile not found")
    target_user = await db.users.find_one({"user_id": target_user_id}, {"_id": 0})
    target_pillars = await db.pillar_profiles.find_one({"user_id": target_user_id}, {"_id": 0})
    target_chart = await db.chart_metadata.find_one({"user_id": target_user_id}, {"_id": 0})
    my_pillars = await db.pillar_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    my_chart = await db.chart_metadata.find_one({"user_id": user["user_id"]}, {"_id": 0})
    my_sig = await db.structural_signatures.find_one({"user_id": user["user_id"]}, {"_id": 0})
    target_sig = await db.structural_signatures.find_one({"user_id": target_user_id}, {"_id": 0})
    forces_a = {"forces": {p: my_forces.get(p, 50) for p in PLANETS}}
    forces_b = {"forces": {p: target_forces.get(p, 50) for p in PLANETS}}
    compat = await run_with_timeout(compute_full_compatibility, forces_a, forces_b, my_forces.get("Sun"), target_forces.get("Sun"), my_sig, target_sig, timeout_s=30, label="compatibility compute")
    match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
    secondary_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"].get("secondary_match_type"), {})
    # Time accuracy + compute charts for synastry overlay
    target_birth = await db.birth_data.find_one({"user_id": target_user_id}, {"_id": 0})
    time_accuracy = "exact"
    chart_b = None
    if target_birth:
        ta = target_birth.get("time_note", "exact")
        if "range" in ta:
            time_accuracy = "estimated"
        elif "unknown" in ta or "noon" in ta:
            time_accuracy = "unknown"
        try:
            bd = decrypt_birth_data(target_birth)
            chart_b = compute_chart(bd["birth_date"], bd.get("birth_time", "12:00"), bd.get("timezone", "UTC"), float(bd.get("latitude", 0)), float(bd.get("longitude", 0)))
        except Exception:
            pass

    my_birth = await db.birth_data.find_one({"user_id": user["user_id"]}, {"_id": 0})
    my_time_accuracy = "exact"
    chart_a = None
    if my_birth:
        mta = my_birth.get("time_note", "exact")
        if "range" in mta:
            my_time_accuracy = "estimated"
        elif "unknown" in mta or "noon" in mta:
            my_time_accuracy = "unknown"
        try:
            bd = decrypt_birth_data(my_birth)
            chart_a = compute_chart(bd["birth_date"], bd.get("birth_time", "12:00"), bd.get("timezone", "UTC"), float(bd.get("latitude", 0)), float(bd.get("longitude", 0)))
        except Exception:
            pass

    # Check connection for exposure
    conn = await db.connections.find_one({
        "$or": [
            {"from_user": user["user_id"], "to_user": target_user_id},
            {"from_user": target_user_id, "to_user": user["user_id"]}
        ],
        "status": "accepted"
    }, {"_id": 0})
    is_connected = conn is not None
    target_exposure = target_user.get("exposure_level", "dynamics")
    user_lang = lang if lang in ("en", "es", "pt", "ar", "he", "de", "ja", "zh") else user.get("language", "en")

    # Gate: only connected users or celebrities can see full match detail
    is_celeb = target_user.get("is_celebrity", False)
    if not is_connected and not is_celeb:
        raise HTTPException(status_code=403, detail="You must be connected to view this dynamic.")

    result = {
        "is_connected": is_connected,
        "target_user": {
            "user_id": target_user.get("user_id"),
            "display_name": target_user.get("display_name", target_user.get("name", "")),
            "picture": target_user.get("picture", ""),
            "photos": target_user.get("photos", []),
            "city": target_user.get("city", ""),
            "bio": target_user.get("bio", ""),
            "interests": target_user.get("interests", []),
            "sun_sign": SIGN_NAMES[target_chart["sun_sign"]] if target_chart else "",
            "moon_sign": SIGN_NAMES[target_chart["moon_sign"]] if target_chart else "",
            "time_accuracy": time_accuracy,
        },
        "my_time_accuracy": my_time_accuracy,
        "my_chart": {"planets": [{"name": k, **v} for k, v in (chart_a.get("D1", {}) if chart_a else {}).items()], "lagna_sign": chart_a.get("lagna_sign", 0)} if chart_a else None,
        "target_chart": {"planets": [{"name": k, **v} for k, v in (chart_b.get("D1", {}) if chart_b else {}).items()], "lagna_sign": chart_b.get("lagna_sign", 0)} if chart_b else None,
        "my_pillars": my_pillars,
        "target_pillars": target_pillars,
        "my_forces": forces_a["forces"],
        "target_forces": forces_b["forces"],
        "indices": compat["indices"],
        "match": compat["match"],
        "match_display": t_match_type(compat["match"]["primary_match_type"], user_lang),
        "secondary_display": t_match_type(compat["match"]["secondary_match_type"], user_lang) if compat["match"].get("secondary_match_type") else None,
        "tertiary_display": t_match_type(compat["match"]["tertiary_match_type"], user_lang) if compat["match"].get("tertiary_match_type") else None,
        "match_types_display": {k: t_match_type(k, user_lang) for k in MATCH_TYPE_DESCRIPTIONS.keys()},
        "match_info": {
            **match_info,
            "tagline": _ct(user_lang, "match_type_desc", compat["match"]["primary_match_type"], {}).get("tagline", match_info.get("tagline", "")),
            "description": _ct(user_lang, "match_type_desc", compat["match"]["primary_match_type"], {}).get("description", match_info.get("description", "")),
            "feels_like": _ct(user_lang, "match_type_desc", compat["match"]["primary_match_type"], {}).get("feels_like", match_info.get("feels_like", "")),
            "struggles": _ct(user_lang, "match_type_desc", compat["match"]["primary_match_type"], {}).get("struggles", match_info.get("struggles", [])),
            "healthy": _ct(user_lang, "match_type_desc", compat["match"]["primary_match_type"], {}).get("healthy", match_info.get("healthy", [])),
            "talk_about": _ct(user_lang, "match_type_desc", compat["match"]["primary_match_type"], {}).get("talk_about", match_info.get("talk_about", [])),
        },
        "secondary_info": secondary_info if secondary_info else None,
        "all_match_info": {
            name: {
                **desc,
                "tagline": _ct(user_lang, "match_type_desc", name, {}).get("tagline", desc.get("tagline", "")),
                "description": _ct(user_lang, "match_type_desc", name, {}).get("description", desc.get("description", "")),
            }
            for name, desc in MATCH_TYPE_DESCRIPTIONS.items()
        },
        "explanations": compat["explanations"]
    }

    # Apply exposure filtering for vibe users
    if target_exposure == "vibe" and not is_connected:
        result["target_forces"] = None
        result["target_pillars"] = None

    # Add Plutchik emotional weather
    from interpretation import compute_traits, compute_attachment_label, compute_loop_type
    pil_a = {"intimacy": my_pillars.get("intimacy_index", 50) if my_pillars else 50,
             "friendship": my_pillars.get("friendship_index", 50) if my_pillars else 50,
             "collaboration": my_pillars.get("collaboration_index", 50) if my_pillars else 50}
    pil_b = {"intimacy": target_pillars.get("intimacy_index", 50) if target_pillars else 50,
             "friendship": target_pillars.get("friendship_index", 50) if target_pillars else 50,
             "collaboration": target_pillars.get("collaboration_index", 50) if target_pillars else 50}
    traits_a = compute_traits(forces_a["forces"], pil_a)
    traits_b = compute_traits(forces_b["forces"], pil_b)
    att_a = compute_attachment_label(traits_a)
    att_b = compute_attachment_label(traits_b)
    pair_idx = {k: v for k, v in compat["indices"].items() if k != "compatibility_math_version"}
    lt = compute_loop_type(pair_idx, traits_a, traits_b)
    plutchik = compute_plutchik_pair_emotion(pair_idx, lt["type"], att_a, att_b)
    result["plutchik"] = plutchik

    # Deeper patterns — surfaced directly
    my_name = user.get("display_name", user.get("name", "You")).split(" ")[0]
    their_name = target_user.get("display_name", target_user.get("name", "Them")).split(" ")[0]

    ATTACH_LABELS = {k: t_attachment(k, user_lang) for k in ["secure_leaning", "anxious_leaning", "avoidant_leaning", "fearful_avoidant"]}
    ATTACH_DESC = {
        "secure_leaning": _ct(user_lang, "attach_desc", "secure_leaning", "Comfortable with closeness and space. Trusts the process."),
        "anxious_leaning": _ct(user_lang, "attach_desc", "anxious_leaning", "Needs reassurance. Monitors closeness. Feels distance quickly."),
        "avoidant_leaning": _ct(user_lang, "attach_desc", "avoidant_leaning", "Needs space. Opens slowly. Pulls back under pressure."),
        "fearful_avoidant": _ct(user_lang, "attach_desc", "fearful_avoidant", "Wants closeness but fears it. Push-pull pattern."),
    }
    LOOP_DESC = {
        "low_signal": _ct(user_lang, "loop_desc", "low_signal", "No strong repeating loop detected. The dynamic stays relatively neutral."),
        "volatility": _ct(user_lang, "loop_desc", "volatility", "High friction + low repair → arguments escalate and resolution is slow."),
        "hot_cold": _ct(user_lang, "loop_desc", "hot_cold", "Strong attraction + weak stability → intense highs followed by sudden distance."),
        "high_harmony": _ct(user_lang, "loop_desc", "high_harmony", "High stability + high repair → smooth dynamic, but can drift into autopilot."),
        "pursuer_withdrawer": _ct(user_lang, "loop_desc", "pursuer_withdrawer", "One person chases, the other retreats. The gap widens each cycle."),
        "power_strain": _ct(user_lang, "loop_desc", "power_strain", "Significant power imbalance → one person sets the tone, the other adapts."),
        "mirror_amplification": _ct(user_lang, "loop_desc", "mirror_amplification", "High similarity → you amplify each other's patterns, good and bad."),
        "over_structured": _ct(user_lang, "loop_desc", "over_structured", "High structure + low spontaneity → safe but potentially stale."),
    }

    # Power dynamic
    pi = pair_idx.get("power_imbalance", 50)
    if pi < 20:
        power_text = _ct(user_lang, "power_dynamic", "even", "Even. Neither person dominates. Decisions tend to feel mutual.")
    elif pi < 40:
        power_text = _ct(user_lang, "power_dynamic", "slight", "Slight tilt. One person may lead more often, but it's manageable.")
    else:
        power_text = _ct(user_lang, "power_dynamic", "uneven", "Uneven. One person likely sets the emotional temperature. The other adapts to keep peace.")

    # What strengthens / weakens
    stab = pair_idx.get("stability", 50)
    fric = pair_idx.get("friction", 50)
    rep = pair_idx.get("repair", 50)
    att = pair_idx.get("attraction", 50)
    sim = pair_idx.get("structural_similarity", 50)
    align = pair_idx.get("alignment", 50)

    activ = pair_idx.get("charge", 50)
    contain = pair_idx.get("resilience", 50)

    strengths = []
    if stab >= 65: strengths.append(_ct(user_lang, "strengths", "stability", "Strong structural stability — you don't shake easily."))
    if rep >= 65: strengths.append(_ct(user_lang, "strengths", "repair", "Good repair — you find your way back after conflict."))
    if sim >= 70: strengths.append(_ct(user_lang, "strengths", "similarity", "High similarity — you understand each other without explaining."))
    if align >= 65: strengths.append(_ct(user_lang, "strengths", "alignment", "Aligned futures — you're heading in the same direction."))
    if att >= 70 and fric < 40: strengths.append(_ct(user_lang, "strengths", "pull_low_friction", "Strong pull with low friction — rare and valuable."))
    if contain >= 65: strengths.append(_ct(user_lang, "strengths", "resilience", "High resilience — this dynamic can absorb pressure without cracking."))
    if activ >= 60 and contain >= 60: strengths.append(_ct(user_lang, "strengths", "charge_resilience", "High charge meets high resilience — electric but structurally sound."))
    if not strengths: strengths.append(_ct(user_lang, "strengths", "fallback", "The foundation exists, but it needs intentional attention to hold."))

    risks = []
    if fric >= 55: risks.append(_ct(user_lang, "risks", "friction", "Friction runs high — small triggers escalate if unchecked."))
    if rep < 40: risks.append(_ct(user_lang, "risks", "repair", "Repair is slow — unresolved tension accumulates over time."))
    if pi >= 40: risks.append(_ct(user_lang, "risks", "power", "Power imbalance — one person carries more emotional weight."))
    if sim >= 75 and fric < 25: risks.append(_ct(user_lang, "risks", "comfortable", "Too comfortable — avoidance can hide under easy agreement."))
    if activ >= 65 and contain < 40: risks.append(_ct(user_lang, "risks", "charge_no_resilience", "High charge, low resilience — the charge has nowhere safe to go."))
    if att >= 75 and stab < 45: risks.append(_ct(user_lang, "risks", "intensity_no_ground", "Intensity without grounding — the high is real but the floor is thin."))
    if not risks: risks.append(_ct(user_lang, "risks", "fallback", "No major structural risk detected, but all dynamics require ongoing awareness."))

    # Honest truth — friend who sees clearly
    if activ >= 65 and contain >= 65:
        honest = _ct(user_lang, "honest", "heat_held", f"There's real heat here — and enough underneath to hold it. {my_name} and {their_name} don't need to be careful. They need to be intentional.").replace("{A}", my_name).replace("{B}", their_name)
    elif activ >= 65 and contain < 40:
        honest = _ct(user_lang, "honest", "energy_no_ground", f"The energy between {my_name} and {their_name} is obvious. Whether it can survive a real test isn't. Build the ground before you test the ceiling.").replace("{A}", my_name).replace("{B}", their_name)
    elif att >= 70 and stab >= 65 and rep >= 60:
        honest = _ct(user_lang, "honest", "pull_structure", f"This could be the real thing. {my_name} and {their_name} have the pull and the structure. Most people don't get both.").replace("{A}", my_name).replace("{B}", their_name)
    elif fric >= 55 and rep < 45:
        honest = _ct(user_lang, "honest", "friction_no_repair", f"There's tension between {my_name} and {their_name} that isn't going to resolve on its own. Without naming it, it becomes the whole relationship.").replace("{A}", my_name).replace("{B}", their_name)
    elif sim >= 80:
        honest = _ct(user_lang, "honest", "high_similarity", f"{my_name} and {their_name} understand each other easily. That's a gift — until it means you both avoid the same hard conversation.").replace("{A}", my_name).replace("{B}", their_name)
    elif att < 40 and stab >= 60:
        honest = _ct(user_lang, "honest", "solid_quiet", f"This is solid but quiet. {my_name} and {their_name} won't crash. But they might slowly stop reaching for each other.").replace("{A}", my_name).replace("{B}", their_name)
    elif contain >= 70 and activ < 30:
        honest = _ct(user_lang, "honest", "ground_no_spark", f"The foundation is there. The spark isn't. {my_name} and {their_name} have something worth building on — but it needs to be lit, not just maintained.").replace("{A}", my_name).replace("{B}", their_name)
    elif pi >= 45:
        honest = _ct(user_lang, "honest", "power_imbalance", "One of you is carrying more than the other. That works for a while. It doesn't work forever.")
    else:
        honest = _ct(user_lang, "honest", "fallback", f"This could work. There's enough here. But it won't run on autopilot — it'll need intention from both of you.").replace("{A}", my_name).replace("{B}", their_name)

    # Micro-mechanics — numerical signals for the engine view
    closeness_gap = abs(traits_a.get("BondingDepth", 50) - traits_b.get("BondingDepth", 50))
    autonomy_gap = abs(traits_a.get("AutonomyNeed", 50) - traits_b.get("AutonomyNeed", 50))
    confrontation_a = traits_a.get("ConfrontationDrive", 50)
    confrontation_b = traits_b.get("ConfrontationDrive", 50)
    avoidance_a = traits_a.get("AvoidanceDrive", 50)
    avoidance_b = traits_b.get("AvoidanceDrive", 50)
    repair_cap_a = traits_a.get("RepairCapacity", 50)
    repair_cap_b = traits_b.get("RepairCapacity", 50)
    structure_gap = abs(traits_a.get("StructureNeed", 50) - traits_b.get("StructureNeed", 50))

    repair_delay = "Low" if rep >= 65 else "Moderate" if rep >= 40 else "High"
    escalation_risk = "High" if fric >= 60 and rep < 50 else "Moderate" if fric >= 40 else "Low"
    # Translate repair/escalation labels
    repair_delay = _ct(user_lang, "scores", repair_delay, repair_delay)
    escalation_risk = _ct(user_lang, "scores", escalation_risk, escalation_risk)

    # Stress-state versions
    ATTACH_STRESS = {
        "secure_leaning": _ct(user_lang, "attach_stress", "secure_leaning", "Stays grounded but may withdraw into silence."),
        "anxious_leaning": _ct(user_lang, "attach_stress", "anxious_leaning", "Escalates pursuit. Seeks reassurance harder."),
        "avoidant_leaning": _ct(user_lang, "attach_stress", "avoidant_leaning", "Shuts down. Needs more space. Goes internal."),
        "fearful_avoidant": _ct(user_lang, "attach_stress", "fearful_avoidant", "Oscillates between clinging and pushing away."),
    }
    LOOP_STRESS = {
        "low_signal": _ct(user_lang, "loop_stress", "low_signal", "Under stress, the absence of a clear pattern means drift accelerates. Neither person knows what to fix."),
        "volatility": _ct(user_lang, "loop_stress", "volatility", "Under stress, escalation happens faster. Recovery takes longer. Small triggers become large fights."),
        "hot_cold": _ct(user_lang, "loop_stress", "hot_cold", "Under stress, the highs get higher and the lows get lower. The cycle tightens."),
        "high_harmony": _ct(user_lang, "loop_stress", "high_harmony", "Under stress, the calm surface cracks. Avoided tensions surface all at once."),
        "pursuer_withdrawer": _ct(user_lang, "loop_stress", "pursuer_withdrawer", "Under stress, the pursuer gets louder. The withdrawer goes silent. The gap widens."),
        "power_strain": _ct(user_lang, "loop_stress", "power_strain", "Under stress, the dominant person tightens control. The other person either submits or erupts."),
        "mirror_amplification": _ct(user_lang, "loop_stress", "mirror_amplification", "Under stress, your shared blind spots amplify. Both of you avoid the same thing — harder."),
        "over_structured": _ct(user_lang, "loop_stress", "over_structured", "Under stress, rigidity increases. Spontaneity dies. The relationship feels like a duty."),
    }

    result["deeper_patterns"] = {
        "attachment_a": {"label": ATTACH_LABELS.get(att_a, att_a), "description": ATTACH_DESC.get(att_a, ""), "raw": att_a, "stress": ATTACH_STRESS.get(att_a, "")},
        "attachment_b": {"label": ATTACH_LABELS.get(att_b, att_b), "description": ATTACH_DESC.get(att_b, ""), "raw": att_b, "stress": ATTACH_STRESS.get(att_b, "")},
        "loop_type": {"type": lt["type"], "display": t_loop(lt["type"], user_lang), "description": LOOP_DESC.get(lt["type"], ""), "stress": LOOP_STRESS.get(lt["type"], ""), "flow_steps": _ct(user_lang, "loop_flows", lt["type"], None)},
        "power_dynamic": power_text,
        "power_balance": round(pi, 1),
        "what_strengthens": strengths,
        "what_weakens": risks,
        "honest_truth": honest,
        "mechanics": {
            "closeness_gap": round(closeness_gap, 1),
            "autonomy_gap": round(autonomy_gap, 1),
            "structure_gap": round(structure_gap, 1),
            "confrontation": [round(confrontation_a, 1), round(confrontation_b, 1)],
            "avoidance": [round(avoidance_a, 1), round(avoidance_b, 1)],
            "repair_capacity": [round(repair_cap_a, 1), round(repair_cap_b, 1)],
            "repair_delay": repair_delay,
            "escalation_risk": escalation_risk,
            "friction": round(fric, 1),
            "stability": round(stab, 1),
            "attraction": round(att, 1),
            "repair": round(rep, 1),
            "similarity": round(sim, 1),
            "alignment": round(align, 1),
            "balance": round(pi, 1),
            "charge": round(pair_idx.get("charge", 50), 1),
            "resilience": round(pair_idx.get("resilience", 50), 1),
        },
    }

    # ── Pair Reading (9-section narrative) ──
    try:
        my_forces_raw = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
        PLANETS_LIST = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]
        my_forces = {p: my_forces_raw[p] for p in PLANETS_LIST if p in (my_forces_raw or {}) and isinstance((my_forces_raw or {}).get(p), (int, float))} if my_forces_raw else {}
        target_forces_dict = {p: forces_b.get(p, 50) for p in PLANETS_LIST}
        pair_reading = _render_pair_reading(
            name_a=user.get("display_name", user.get("name", "You")).split()[0],
            name_b=target_user.get("display_name", target_user.get("name", "Them")).split()[0],
            forces_a=my_forces, forces_b=target_forces_dict,
            attachment_a=att_a, attachment_b=att_b,
            loop_type=lt["type"],
            what_strengthens=strengths, what_weakens=risks,
            honest_truth=honest, power_balance=pi,
            match_tagline=match_info.get("tagline", ""),
            variation=random.randint(0, 2),
        )
        result["pair_reading"] = pair_reading
    except Exception:
        result["pair_reading"] = None

    return result

# ─── CONNECTION ROUTES ───

@api_router.post("/connections/request")
async def request_connection(data: ConnectionRequest, user=Depends(get_current_user)):
    # Check block
    is_blocked = await db.blocks.find_one({"$or": [
        {"blocker_id": user["user_id"], "blocked_id": data.target_user_id},
        {"blocker_id": data.target_user_id, "blocked_id": user["user_id"]}
    ]}, {"_id": 0})
    if is_blocked:
        raise HTTPException(status_code=400, detail="Cannot connect with this user")
    existing = await db.connections.find_one({
        "$or": [
            {"from_user": user["user_id"], "to_user": data.target_user_id},
            {"from_user": data.target_user_id, "to_user": user["user_id"]}
        ]
    }, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Connection already exists")
    conn_id = f"conn_{uuid.uuid4().hex[:12]}"
    await db.connections.insert_one({
        "connection_id": conn_id, "from_user": user["user_id"],
        "to_user": data.target_user_id, "status": "pending",
        "message": data.message, "created_at": datetime.now(timezone.utc).isoformat()
    })
    # Notification for target user
    display = user.get("display_name", user.get("name", "Someone"))
    await create_notification(
        data.target_user_id, "connection_request",
        "New connection request",
        f"{display} wants to connect with you.",
        {"connection_id": conn_id, "from_user_id": user["user_id"]}
    )
    return {"ok": True, "connection_id": conn_id}

@api_router.post("/connections/{connection_id}/accept")
async def accept_connection(connection_id: str, user=Depends(get_current_user)):
    conn = await db.connections.find_one({"connection_id": connection_id, "to_user": user["user_id"]}, {"_id": 0})
    if not conn:
        raise HTTPException(status_code=404, detail="Connection not found")
    await db.connections.update_one({"connection_id": connection_id},
        {"$set": {"status": "accepted", "accepted_at": datetime.now(timezone.utc).isoformat()}})
    # Notify the requester
    display = user.get("display_name", user.get("name", "Someone"))
    await create_notification(
        conn["from_user"], "connection_accepted",
        "Connection accepted",
        f"{display} accepted your connection request.",
        {"connection_id": connection_id, "user_id": user["user_id"]}
    )
    return {"ok": True}

@api_router.post("/connections/{connection_id}/decline")
async def decline_connection(connection_id: str, user=Depends(get_current_user)):
    conn = await db.connections.find_one({"connection_id": connection_id, "to_user": user["user_id"]}, {"_id": 0})
    if not conn:
        raise HTTPException(status_code=404, detail="Connection not found")
    await db.connections.update_one({"connection_id": connection_id},
        {"$set": {"status": "declined", "declined_at": datetime.now(timezone.utc).isoformat()}})
    return {"ok": True}

@api_router.delete("/connections/{connection_id}/cancel")
async def cancel_connection_request(connection_id: str, user=Depends(get_current_user)):
    """Cancel a pending connection request sent by the current user."""
    conn = await db.connections.find_one({"connection_id": connection_id, "from_user": user["user_id"], "status": "pending"}, {"_id": 0})
    if not conn:
        raise HTTPException(status_code=404, detail="Request not found or already processed.")
    await db.connections.delete_one({"connection_id": connection_id})
    return {"ok": True}

@api_router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str, user=Depends(get_current_user)):
    """Remove a conversation (delete all messages for both sides)."""
    conn = await db.connections.find_one({"connection_id": conversation_id}, {"_id": 0})
    if not conn or user["user_id"] not in (conn.get("from_user"), conn.get("to_user")):
        raise HTTPException(status_code=403, detail="Not authorized.")
    await db.messages.delete_many({"conversation_id": conversation_id})
    return {"ok": True}

@api_router.get("/connections")
async def get_connections(user=Depends(get_current_user), status: str = "accepted"):
    conns = await db.connections.find({
        "$or": [{"from_user": user["user_id"]}, {"to_user": user["user_id"]}],
        "status": status
    }, {"_id": 0}).to_list(100)
    results = []
    for conn in conns:
        other_id = conn["to_user"] if conn["from_user"] == user["user_id"] else conn["from_user"]
        other = await db.users.find_one({"user_id": other_id}, {"_id": 0})
        if other:
            chart = await db.chart_metadata.find_one({"user_id": other_id}, {"_id": 0})
            results.append({
                **conn,
                "other_user": {
                    "user_id": other.get("user_id"),
                    "display_name": other.get("display_name", other.get("name", "")),
                    "picture": other.get("picture", ""),
                    "city": other.get("city", ""),
                    "sun_sign": SIGN_NAMES[chart["sun_sign"]] if chart else "",
                }
            })
    return results

@api_router.get("/connections/pending")
async def get_pending_connections(user=Depends(get_current_user)):
    conns = await db.connections.find({"to_user": user["user_id"], "status": "pending"}, {"_id": 0}).to_list(50)
    results = []
    for conn in conns:
        other = await db.users.find_one({"user_id": conn["from_user"]}, {"_id": 0})
        if other:
            results.append({**conn, "other_user": {
                "user_id": other.get("user_id"),
                "display_name": other.get("display_name", other.get("name", "")),
                "picture": other.get("picture", ""),
            }})
    return results

# ─── COLLAB CIRCLES ───

@api_router.post("/circles/create")
async def create_circle(data: CircleCreate, user=Depends(get_current_user)):
    all_members = list(set([user["user_id"]] + data.member_ids))
    if len(all_members) < 2 or len(all_members) > 7:
        raise HTTPException(status_code=400, detail="Circle must have 2-7 members")
    circle_id = f"circle_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    # Compute group coherence
    member_forces = []
    for mid in all_members:
        mf = await db.planetary_force_profiles.find_one({"user_id": mid}, {"_id": 0})
        if mf:
            member_forces.append({"forces": {p: mf.get(p, 50) for p in PLANETS}})
    coherence = compute_group_coherence(member_forces) if len(member_forces) >= 2 else None
    await db.circles.insert_one({
        "circle_id": circle_id, "name": data.name, "created_by": user["user_id"],
        "members": all_members, "coherence": coherence, "created_at": now
    })
    # Notify all other members
    display = user.get("display_name", user.get("name", "Someone"))
    for mid in all_members:
        if mid != user["user_id"]:
            await create_notification(
                mid, "circle_invite",
                f"Added to circle: {data.name}",
                f"{display} added you to a new circle.",
                {"circle_id": circle_id}
            )
    return {"ok": True, "circle_id": circle_id, "coherence": coherence}

@api_router.get("/circles")
async def get_circles(user=Depends(get_current_user)):
    circles = await db.circles.find({"members": user["user_id"]}, {"_id": 0}).to_list(50)
    for circle in circles:
        members_info = []
        for mid in circle.get("members", []):
            m = await db.users.find_one({"user_id": mid}, {"_id": 0})
            if m:
                members_info.append({
                    "user_id": m["user_id"],
                    "display_name": m.get("display_name", m.get("name", "")),
                    "picture": m.get("picture", "")
                })
        circle["members_info"] = members_info
    return circles

@api_router.get("/circles/{circle_id}")
async def get_circle(circle_id: str, user=Depends(get_current_user)):
    circle = await db.circles.find_one({"circle_id": circle_id}, {"_id": 0})
    if not circle or user["user_id"] not in circle.get("members", []):
        raise HTTPException(status_code=404, detail="Circle not found")
    members_info = []
    member_forces_list = []
    for mid in circle.get("members", []):
        m = await db.users.find_one({"user_id": mid}, {"_id": 0})
        pil = await db.pillar_profiles.find_one({"user_id": mid}, {"_id": 0})
        mf = await db.planetary_force_profiles.find_one({"user_id": mid}, {"_id": 0})
        if m:
            members_info.append({
                "user_id": m["user_id"],
                "display_name": m.get("display_name", m.get("name", "")),
                "picture": m.get("picture", ""),
                "pillars": {
                    "closeness": round(pil.get("intimacy_index", 0), 1) if pil else 0,
                    "friendship_pace": round(pil.get("friendship_index", 0), 1) if pil else 0,
                    "build_together": round(pil.get("collaboration_index", 0), 1) if pil else 0,
                } if pil else None,
            })
        if mf:
            member_forces_list.append({"forces": {p: mf.get(p, 50) for p in PLANETS}})
    circle["members_info"] = members_info

    # Recompute group dynamics with rich data
    if len(member_forces_list) >= 2:
        coherence = compute_group_coherence(member_forces_list)
        if coherence:
            # Map pair indices back to member names
            members = circle.get("members", [])
            name_map = {i: members_info[i]["display_name"] if i < len(members_info) else f"Member {i}" for i in range(len(members))}
            if coherence.get("strongest_bond"):
                sb = coherence["strongest_bond"]
                sb["person_a"] = name_map.get(sb["i"], "?")
                sb["person_b"] = name_map.get(sb["j"], "?")
            if coherence.get("hottest_edge"):
                he = coherence["hottest_edge"]
                he["person_a"] = name_map.get(he["i"], "?")
                he["person_b"] = name_map.get(he["j"], "?")
            if coherence.get("weakest_repair"):
                wr = coherence["weakest_repair"]
                wr["person_a"] = name_map.get(wr["i"], "?")
                wr["person_b"] = name_map.get(wr["j"], "?")
            if coherence.get("stabilizer_index") is not None:
                coherence["stabilizer"] = name_map.get(coherence["stabilizer_index"], "?")
            if coherence.get("activator_index") is not None:
                coherence["activator"] = name_map.get(coherence["activator_index"], "?")
            # Map member averages to names
            coherence["member_roles"] = [
                {"name": name_map.get(i, "?"), "avg_stability": coherence["member_avg_stability"][i], "avg_friction": coherence["member_avg_friction"][i]}
                for i in range(len(coherence.get("member_avg_stability", [])))
            ]
            circle["coherence"] = coherence

    threads = await db.threads.find({"circle_id": circle_id}, {"_id": 0}).to_list(50)
    return {"circle": circle, "threads": threads}

@api_router.post("/circles/{circle_id}/threads")
async def create_thread(circle_id: str, data: ThreadCreate, user=Depends(get_current_user)):
    circle = await db.circles.find_one({"circle_id": circle_id}, {"_id": 0})
    if not circle or user["user_id"] not in circle.get("members", []):
        raise HTTPException(status_code=404, detail="Circle not found")
    thread_id = f"thread_{uuid.uuid4().hex[:12]}"
    await db.threads.insert_one({
        "thread_id": thread_id, "circle_id": circle_id, "template": data.template,
        "goal": data.goal, "status": data.status, "created_by": user["user_id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    return {"ok": True, "thread_id": thread_id}

# ─── MESSAGING ───

@api_router.post("/messages/start/{target_user_id}")
async def start_conversation(target_user_id: str, user=Depends(get_current_user)):
    """Start or get existing conversation with any user (no connection required)."""
    # Check block
    blocked = await db.blocks.find_one({"$or": [
        {"blocker_id": user["user_id"], "blocked_id": target_user_id},
        {"blocker_id": target_user_id, "blocked_id": user["user_id"]}
    ]}, {"_id": 0})
    if blocked:
        raise HTTPException(status_code=400, detail="Cannot message this user")
    # Find existing conversation
    existing = await db.conversations.find_one({"$or": [
        {"user_a": user["user_id"], "user_b": target_user_id},
        {"user_a": target_user_id, "user_b": user["user_id"]}
    ]}, {"_id": 0})
    if existing:
        return {"conversation_id": existing["conversation_id"]}
    conv_id = f"conv_{uuid.uuid4().hex[:12]}"
    await db.conversations.insert_one({
        "conversation_id": conv_id,
        "user_a": user["user_id"], "user_b": target_user_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    return {"conversation_id": conv_id}

@api_router.post("/messages/{conversation_id}/send")
async def send_message(conversation_id: str, data: MessageSend, user=Depends(get_current_user)):
    msg_id = f"msg_{uuid.uuid4().hex[:12]}"
    await db.messages.insert_one({
        "message_id": msg_id, "conversation_id": conversation_id,
        "sender_id": user["user_id"], "content": data.content,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    return {"ok": True, "message_id": msg_id}

@api_router.get("/messages/{conversation_id}")
async def get_messages(conversation_id: str, user=Depends(get_current_user), limit: int = 50):
    msgs = await db.messages.find({"conversation_id": conversation_id}, {"_id": 0}).sort("created_at", 1).to_list(limit)
    return msgs

@api_router.get("/conversations")
async def get_conversations(user=Depends(get_current_user)):
    """Get all conversations — both from connections and direct messages."""
    conversations = []
    seen_users = set()
    # Direct conversations
    convs = await db.conversations.find({"$or": [
        {"user_a": user["user_id"]}, {"user_b": user["user_id"]}
    ]}, {"_id": 0}).to_list(100)
    for conv in convs:
        other_id = conv["user_b"] if conv["user_a"] == user["user_id"] else conv["user_a"]
        if other_id in seen_users:
            continue
        seen_users.add(other_id)
        other = await db.users.find_one({"user_id": other_id}, {"_id": 0})
        last_msg = await db.messages.find_one({"conversation_id": conv["conversation_id"]}, {"_id": 0}, sort=[("created_at", -1)])
        if other:
            conversations.append({
                "conversation_id": conv["conversation_id"],
                "other_user": {"user_id": other.get("user_id"), "display_name": other.get("display_name", other.get("name", "")), "picture": other.get("picture", "")},
                "last_message": last_msg
            })
    # Also include accepted connections that don't have a conversation yet
    conns = await db.connections.find({
        "$or": [{"from_user": user["user_id"]}, {"to_user": user["user_id"]}],
        "status": "accepted"
    }, {"_id": 0}).to_list(100)
    for conn in conns:
        other_id = conn["to_user"] if conn["from_user"] == user["user_id"] else conn["from_user"]
        if other_id in seen_users:
            continue
        seen_users.add(other_id)
        other = await db.users.find_one({"user_id": other_id}, {"_id": 0})
        last_msg = await db.messages.find_one({"conversation_id": conn["connection_id"]}, {"_id": 0}, sort=[("created_at", -1)])
        if other:
            conversations.append({
                "conversation_id": conn["connection_id"],
                "other_user": {"user_id": other.get("user_id"), "display_name": other.get("display_name", other.get("name", "")), "picture": other.get("picture", "")},
                "last_message": last_msg
            })
    return conversations



@api_router.get("/messages/{conversation_id}/context")
async def get_conversation_context(conversation_id: str, user=Depends(get_current_user)):
    """Full dynamic context: Wave + Vibe + Drawer + Prompts + Repair."""
    conv = await db.conversations.find_one({"conversation_id": conversation_id}, {"_id": 0})
    if not conv:
        conn = await db.connections.find_one({"connection_id": conversation_id}, {"_id": 0})
        if not conn:
            return {"context": None}
        other_id = conn["to_user"] if conn["from_user"] == user["user_id"] else conn["from_user"]
    else:
        other_id = conv["user_b"] if conv["user_a"] == user["user_id"] else conv["user_a"]

    my_forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    other_forces = await db.planetary_force_profiles.find_one({"user_id": other_id}, {"_id": 0})
    if not my_forces or not other_forces:
        return {"context": None}

    my_pillars = await db.pillar_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    other_pillars = await db.pillar_profiles.find_one({"user_id": other_id}, {"_id": 0})
    fa = {"forces": {p: my_forces.get(p, 50) for p in PLANETS}}
    fb = {"forces": {p: other_forces.get(p, 50) for p in PLANETS}}
    compat = await run_with_timeout(compute_full_compatibility, fa, fb, my_forces.get("Sun"), other_forces.get("Sun"), timeout_s=30, label="compat compute")
    match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
    idx = {k: v for k, v in compat["indices"].items() if k != "compatibility_math_version"}

    fric = idx.get("friction", 0)
    stab = idx.get("stability", 50)
    rep = idx.get("repair", 50)
    att = idx.get("attraction", 50)
    sim = idx.get("structural_similarity", 50)
    bal = idx.get("power_imbalance", 0)
    align = idx.get("alignment", 50)

    # ─── WAVE ───
    heat_score = att * 0.6 + fric * 0.4
    stability_score = stab * 0.6 + rep * 0.4
    if heat_score > 65 and stability_score < 50:
        wave, wave_label = "volatile", "Volatile"
    elif heat_score > 55:
        wave, wave_label = "rising", "Rising"
    elif heat_score < 35 and stability_score > 60:
        wave, wave_label = "cooling", "Cooling"
    else:
        wave, wave_label = "steady", "Steady"

    WAVE_COLORS = {"volatile": "#E40303", "rising": "#FF8C00", "cooling": "#8C8882", "steady": "#2D9B2D"}

    # ─── VIBE (16 taxonomy) ───
    VIBES = {
        "clear_warm": {"label": "Clear & Warm", "desc": "Easy emotional access. Low noise.", "color": "#2D9B2D"},
        "magnetic_unclear": {"label": "Magnetic / Unclear", "desc": "Strong pull but the shape is undefined.", "color": "#6B3FA0"},
        "tense_unsaid": {"label": "Tense / Unsaid things", "desc": "Something present but not named.", "color": "#FF8C00"},
        "magnetic_fragile": {"label": "Magnetic but fragile", "desc": "High pull, thin floor.", "color": "#E40303"},
        "comfortable_flat": {"label": "Comfortable / Flat", "desc": "Safe but not growing.", "color": "#8C8882"},
        "playful_light": {"label": "Playful & Light", "desc": "Low stakes. Good for reconnection.", "color": "#F5C518"},
        "deep_aligned": {"label": "Deep & Aligned", "desc": "Same direction, same depth.", "color": "#1E7FCB"},
        "charged_unresolved": {"label": "Charged / Unresolved", "desc": "Energy high but the issue lingers.", "color": "#D63384"},
        "cautious_guarded": {"label": "Cautious / Guarded", "desc": "Both holding back.", "color": "#8C8882"},
        "open_exploratory": {"label": "Open & Exploratory", "desc": "Curiosity is leading.", "color": "#6B3FA0"},
        "warm_stable": {"label": "Warm & Stable", "desc": "The best kind of ordinary.", "color": "#2D9B2D"},
        "intense_consuming": {"label": "Intense / Consuming", "desc": "All-in energy. Check sustainability.", "color": "#E40303"},
        "distant_polite": {"label": "Distant / Polite", "desc": "Connected on paper. Disconnected in practice.", "color": "#8C8882"},
        "rebuilding": {"label": "Rebuilding", "desc": "After a rupture. Repair in progress.", "color": "#1E7FCB"},
        "mirrored": {"label": "Mirrored", "desc": "You reflect each other — including blind spots.", "color": "#6B3FA0"},
        "grounded_intentional": {"label": "Grounded & Intentional", "desc": "Both present. Both choosing this.", "color": "#2D9B2D"},
    }
    if att > 70 and stab < 45: vibe_key = "magnetic_fragile"
    elif att > 65 and stab > 60 and fric < 30: vibe_key = "deep_aligned"
    elif att > 60 and fric > 50: vibe_key = "charged_unresolved"
    elif fric > 55 and rep < 45: vibe_key = "tense_unsaid"
    elif att > 60 and sim < 50: vibe_key = "magnetic_unclear"
    elif stab > 70 and att < 40: vibe_key = "comfortable_flat"
    elif att > 60 and fric < 30 and stab > 55: vibe_key = "clear_warm"
    elif sim > 75: vibe_key = "mirrored"
    elif att < 35 and stab > 55: vibe_key = "distant_polite"
    elif rep > 65 and fric > 40: vibe_key = "rebuilding"
    elif att > 50 and fric < 40 and stab > 50: vibe_key = "warm_stable"
    elif att > 55 and sim > 60 and fric < 45: vibe_key = "open_exploratory"
    elif att > 70 and fric > 40: vibe_key = "intense_consuming"
    elif stab > 65 and align > 60: vibe_key = "grounded_intentional"
    elif att < 45 and fric < 35: vibe_key = "playful_light"
    else: vibe_key = "cautious_guarded"
    vibe = VIBES[vibe_key]

    # ─── LOOP RISK ───
    from interpretation import compute_traits, compute_attachment_label, compute_loop_type
    pil_a = {"intimacy": my_pillars.get("intimacy_index", 50) if my_pillars else 50, "friendship": my_pillars.get("friendship_index", 50) if my_pillars else 50, "collaboration": my_pillars.get("collaboration_index", 50) if my_pillars else 50}
    pil_b = {"intimacy": other_pillars.get("intimacy_index", 50) if other_pillars else 50, "friendship": other_pillars.get("friendship_index", 50) if other_pillars else 50, "collaboration": other_pillars.get("collaboration_index", 50) if other_pillars else 50}
    ta = compute_traits(fa["forces"], pil_a)
    tb = compute_traits(fb["forces"], pil_b)
    att_label_a = compute_attachment_label(ta)
    att_label_b = compute_attachment_label(tb)
    lt = compute_loop_type(idx, ta, tb)
    loop_risk = "High" if lt["type"] in ("volatility", "pursuer_withdrawer", "power_strain") else "Medium" if lt["type"] in ("hot_cold", "mirror_amplification") else "Low"

    # ─── BEST MOVE ───
    if fric > 55 and rep < 50: best_move = "Name the tension directly. Avoiding it accelerates the loop."
    elif fric > 45: best_move = "Clarify the boundary, then give room."
    elif att > 65 and stab < 50: best_move = "Slow the intensity. Ground it in something real."
    elif stab > 70 and att < 40: best_move = "Introduce something unexpected. Comfort needs disruption."
    elif sim > 75: best_move = "Challenge each other. Agreement without friction leads to drift."
    elif att > 60 and stab > 60: best_move = "Invest depth. This dynamic rewards attention."
    else: best_move = "Stay present. Small, consistent signals matter more than grand gestures."

    # ─── PROMPTS ───
    if fric > 55: prompts = ["What do you need from me right now that I might be missing?", "Can we slow this down and name what's actually bothering us?"]
    elif att > 65 and stab > 60: prompts = ["What's one thing about us that most people wouldn't guess?", "When do you feel most seen by me?"]
    elif sim > 70: prompts = ["What's one thing we both avoid talking about?", "Are we challenging each other, or just agreeing?"]
    elif att < 40 and stab > 60: prompts = ["When did we last surprise each other?", "What would make this feel more alive?"]
    elif rep > 65: prompts = ["What's the last thing that annoyed you that you didn't say?", "What do you wish I understood better?"]
    else: prompts = ["What's on your mind lately?", "What does a good day look like for you right now?"]

    repair_prompts = ["Lead with curiosity, not certainty.", "Name the feeling before the argument.", "Ask what they need instead of defending what you did."] if fric > 45 else []

    other_user = await db.users.find_one({"user_id": other_id}, {"_id": 0})
    user_lang = user.get("language", "en")
    return {"context": {
        "other_user_id": other_id,
        "other_name": other_user.get("display_name", other_user.get("name", "")) if other_user else "?",
        "match_type": t_match_type(compat["match"]["primary_match_type"], user_lang),
        "match_accent": match_info.get("accent", "#EAE5DD"),
        "wave": wave, "wave_label": t_wave(wave, user_lang), "wave_color": WAVE_COLORS.get(wave, "#8C8882"),
        "vibe": vibe_key, "vibe_label": t_vibe(vibe_key, user_lang), "vibe_desc": vibe["desc"], "vibe_color": vibe["color"],
        "attraction": round(att, 1), "friction": round(fric, 1), "stability": round(stab, 1),
        "repair": round(rep, 1), "similarity": round(sim, 1), "alignment": round(align, 1), "balance": round(bal, 1),
        "loop_type": t_loop(lt["type"], user_lang), "loop_risk": loop_risk,
        "attachment_a": t_attachment(att_label_a, user_lang), "attachment_b": t_attachment(att_label_b, user_lang),
        "best_move": best_move, "prompts": prompts, "repair_prompts": repair_prompts, "needs_repair": fric > 50,
    }}

@api_router.post("/messages/{conversation_id}/reflect")
async def reflect_conversation(conversation_id: str, request: Request, user=Depends(get_current_user)):
    """Post-conversation reflection — feeds temporal data."""
    body = await request.json()
    feeling = body.get("feeling")  # closer, tense, flat, energizing
    await db.reflections.insert_one({
        "conversation_id": conversation_id,
        "user_id": user["user_id"],
        "feeling": feeling,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    return {"ok": True}


# ─── SHARE CARDS ───

@api_router.post("/share/signature")
async def create_signature_share(user=Depends(get_current_user)):
    """Generate a shareable personal signature card."""
    pillars = await db.pillar_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    chart = await db.chart_metadata.find_one({"user_id": user["user_id"]}, {"_id": 0})
    if not pillars:
        raise HTTPException(status_code=400, detail="Complete onboarding first")
    share_id = f"sig_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    await db.share_links.insert_one({
        "share_id": share_id, "type": "signature", "owner_id": user["user_id"],
        "owner_name": user.get("display_name", user.get("name", "")),
        "owner_picture": user.get("picture", ""),
        "data": {
            "closeness": round(pillars.get("intimacy_index", 0), 1),
            "friendship": round(pillars.get("friendship_index", 0), 1),
            "build": round(pillars.get("collaboration_index", 0), 1),
            "sun_sign": SIGN_NAMES[chart["sun_sign"]] if chart else "",
        },
        "visibility": "public_summary",
        "created_at": now,
    })
    return {"ok": True, "share_id": share_id}

@api_router.post("/share/dynamic")
async def create_dynamic_share(request: Request, user=Depends(get_current_user)):
    """Generate a shareable dynamic snapshot between two people."""
    body = await request.json()
    other_id = body.get("other_user_id")
    if not other_id:
        raise HTTPException(status_code=400, detail="other_user_id required")
    my_forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    other_forces = await db.planetary_force_profiles.find_one({"user_id": other_id}, {"_id": 0})
    if not my_forces or not other_forces:
        raise HTTPException(status_code=400, detail="Profile data missing")
    fa = {"forces": {p: my_forces.get(p, 50) for p in PLANETS}}
    fb = {"forces": {p: other_forces.get(p, 50) for p in PLANETS}}
    compat = await run_with_timeout(compute_full_compatibility, fa, fb, my_forces.get("Sun"), other_forces.get("Sun"), timeout_s=30, label="compat compute")
    match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
    other_user = await db.users.find_one({"user_id": other_id}, {"_id": 0})
    share_id = f"dyn_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    await db.share_links.insert_one({
        "share_id": share_id, "type": "dynamic", "owner_id": user["user_id"],
        "owner_name": user.get("display_name", user.get("name", "")),
        "other_name": other_user.get("display_name", other_user.get("name", "")) if other_user else "?",
        "data": {
            "match_type": compat["match"]["primary_match_type"],
            "tagline": match_info.get("tagline", ""),
            "attraction": round(compat["indices"]["attraction"], 1),
            "friction": round(compat["indices"]["friction"], 1),
            "stability": round(compat["indices"]["stability"], 1),
        },
        "visibility": "public_summary",
        "created_at": now,
    })
    return {"ok": True, "share_id": share_id}

@api_router.post("/share/insight")
async def create_insight_share(request: Request, user=Depends(get_current_user)):
    """Generate a shareable insight quote card."""
    body = await request.json()
    quote = body.get("quote", "")
    if not quote:
        raise HTTPException(status_code=400, detail="quote required")
    share_id = f"ins_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    await db.share_links.insert_one({
        "share_id": share_id, "type": "insight", "owner_id": user["user_id"],
        "owner_name": user.get("display_name", user.get("name", "")),
        "data": {"quote": quote[:280]},
        "visibility": "public_summary",
        "created_at": now,
    })
    return {"ok": True, "share_id": share_id}

@api_router.get("/s/{share_id}")
async def get_share_card(share_id: str):
    """Public endpoint — returns share card data for rendering."""
    card = await db.share_links.find_one({"share_id": share_id}, {"_id": 0})
    if not card:
        raise HTTPException(status_code=404, detail="Not found")
    return card

# ─── MATCH TYPE REFERENCE ───

@api_router.get("/match-types")
async def get_match_types():
    return {name: MATCH_TYPE_DESCRIPTIONS.get(name, {}) for name in CANON_ORDER}

# ─── INTERPRETATION REPORT ───

@api_router.get("/interpretation/{target_user_id}")
async def get_interpretation(target_user_id: str, user=Depends(get_current_user), lang: Optional[str] = None):
    """Generate full PRISM interpretation report for a pair."""
    # Gate: require connection (celebrities exempt)
    target_check = await db.users.find_one({"user_id": target_user_id}, {"_id": 0, "is_celebrity": 1})
    if not target_check:
        raise HTTPException(status_code=404, detail="User not found")
    if not target_check.get("is_celebrity"):
        conn = await db.connections.find_one({
            "$or": [
                {"from_user": user["user_id"], "to_user": target_user_id},
                {"from_user": target_user_id, "to_user": user["user_id"]},
            ], "status": "accepted"
        }, {"_id": 0})
        if not conn:
            raise HTTPException(status_code=403, detail="You must be connected to view this report.")

    my_forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    target_forces = await db.planetary_force_profiles.find_one({"user_id": target_user_id}, {"_id": 0})
    if not my_forces or not target_forces:
        raise HTTPException(status_code=404, detail="Profile not found")

    target_user = await db.users.find_one({"user_id": target_user_id}, {"_id": 0})
    my_pillars = await db.pillar_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    target_pillars = await db.pillar_profiles.find_one({"user_id": target_user_id}, {"_id": 0})

    forces_a = {p: my_forces.get(p, 50) for p in PLANETS}
    forces_b = {p: target_forces.get(p, 50) for p in PLANETS}

    # Load chart data for mechanism-level interpretation
    my_birth = await db.birth_data.find_one({"user_id": user["user_id"]}, {"_id": 0})
    target_birth = await db.birth_data.find_one({"user_id": target_user_id}, {"_id": 0})
    chart_a = None
    chart_b = None
    try:
        if my_birth:
            bd = decrypt_birth_data(my_birth)
            from prism_engine import compute_chart
            chart_a = compute_chart(bd["birth_date"], bd.get("birth_time", "12:00"), bd.get("timezone", "UTC"), float(bd.get("latitude", 0)), float(bd.get("longitude", 0)))
    except Exception:
        pass
    try:
        if target_birth:
            bd = decrypt_birth_data(target_birth)
            chart_b = compute_chart(bd["birth_date"], bd.get("birth_time", "12:00"), bd.get("timezone", "UTC"), float(bd.get("latitude", 0)), float(bd.get("longitude", 0)))
    except Exception:
        pass

    # Compute compatibility for match type
    fa = {"forces": forces_a}
    fb = {"forces": forces_b}
    compat = compute_full_compatibility(fa, fb, forces_a.get("Sun"), forces_b.get("Sun"))

    person_a = {
        "user_id": user["user_id"],
        "display_name": user.get("display_name", user.get("name", "")),
        "planet_force": forces_a,
        "chart": chart_a,
        "pillars": {
            "intimacy": my_pillars.get("intimacy_index", 50) if my_pillars else 50,
            "friendship": my_pillars.get("friendship_index", 50) if my_pillars else 50,
            "collaboration": my_pillars.get("collaboration_index", 50) if my_pillars else 50,
        }
    }
    person_b = {
        "user_id": target_user_id,
        "display_name": target_user.get("display_name", target_user.get("name", "")),
        "planet_force": forces_b,
        "chart": chart_b,
        "pillars": {
            "intimacy": target_pillars.get("intimacy_index", 50) if target_pillars else 50,
            "friendship": target_pillars.get("friendship_index", 50) if target_pillars else 50,
            "collaboration": target_pillars.get("collaboration_index", 50) if target_pillars else 50,
        }
    }
    pair_indices = {k: v for k, v in compat["indices"].items() if k != "compatibility_math_version"}
    match_type = compat["match"]["primary_match_type"]

    user_tone = "direct"  # tone selection removed; engine uses direct tone
    user_lang = lang if lang in ("en", "es", "pt", "ar", "he", "de", "ja", "zh") else user.get("language", "en")
    result = render_report(person_a, person_b, pair_indices, match_type, tone=user_tone, lang=user_lang)

    # Add translated match type display to report_json
    result["report_json"]["match_type_display"] = t_match_type(match_type, user_lang)

    # Compute Plutchik emotional profile
    loop_type = result["report_json"]["loop_type"]
    attach_a = result["report_json"]["attachment_a"]
    attach_b = result["report_json"]["attachment_b"]
    plutchik = compute_plutchik_pair_emotion(pair_indices, loop_type, attach_a, attach_b)
    result["plutchik"] = plutchik
    result["plutchik_meta"] = {
        "colors": EMOTION_COLORS,
        "dyad_labels": DYAD_LABELS,
        "drivers": EMOTION_DRIVERS,
    }

    return result

@api_router.get("/interpretation/pair/{user_id_a}/{user_id_b}")
async def get_pair_interpretation(user_id_a: str, user_id_b: str, user=Depends(get_current_user)):
    """Generate full report between ANY two users (not necessarily involving the current user)."""
    forces_a_doc = await db.planetary_force_profiles.find_one({"user_id": user_id_a}, {"_id": 0})
    forces_b_doc = await db.planetary_force_profiles.find_one({"user_id": user_id_b}, {"_id": 0})
    if not forces_a_doc or not forces_b_doc:
        raise HTTPException(status_code=404, detail="One or both profiles not found")
    user_a = await db.users.find_one({"user_id": user_id_a}, {"_id": 0})
    user_b = await db.users.find_one({"user_id": user_id_b}, {"_id": 0})
    pillars_a = await db.pillar_profiles.find_one({"user_id": user_id_a}, {"_id": 0})
    pillars_b = await db.pillar_profiles.find_one({"user_id": user_id_b}, {"_id": 0})

    fa = {p: forces_a_doc.get(p, 50) for p in PLANETS}
    fb = {p: forces_b_doc.get(p, 50) for p in PLANETS}
    compat = compute_full_compatibility({"forces": fa}, {"forces": fb}, fa.get("Sun"), fb.get("Sun"))

    person_a = {
        "user_id": user_id_a,
        "display_name": user_a.get("display_name", user_a.get("name", "")) if user_a else "Unknown",
        "planet_force": fa,
        "pillars": {"intimacy": pillars_a.get("intimacy_index", 50) if pillars_a else 50,
                    "friendship": pillars_a.get("friendship_index", 50) if pillars_a else 50,
                    "collaboration": pillars_a.get("collaboration_index", 50) if pillars_a else 50}
    }
    person_b = {
        "user_id": user_id_b,
        "display_name": user_b.get("display_name", user_b.get("name", "")) if user_b else "Unknown",
        "planet_force": fb,
        "pillars": {"intimacy": pillars_b.get("intimacy_index", 50) if pillars_b else 50,
                    "friendship": pillars_b.get("friendship_index", 50) if pillars_b else 50,
                    "collaboration": pillars_b.get("collaboration_index", 50) if pillars_b else 50}
    }
    pair_indices = {k: v for k, v in compat["indices"].items() if k != "compatibility_math_version"}
    match_type = compat["match"]["primary_match_type"]

    result = render_report(person_a, person_b, pair_indices, match_type)
    loop_type = result["report_json"]["loop_type"]
    attach_a = result["report_json"]["attachment_a"]
    attach_b = result["report_json"]["attachment_b"]
    plutchik = compute_plutchik_pair_emotion(pair_indices, loop_type, attach_a, attach_b)
    result["plutchik"] = plutchik
    return result

class SnapshotCreate(BaseModel):
    target_user_id: str

@api_router.post("/snapshots/create")
async def create_snapshot(data: SnapshotCreate, user=Depends(get_current_user)):
    """Create an immutable compatibility snapshot (derived-only, no raw birth data)."""
    my_forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    target_forces = await db.planetary_force_profiles.find_one({"user_id": data.target_user_id}, {"_id": 0})
    if not my_forces or not target_forces:
        raise HTTPException(status_code=404, detail="Profile not found")
    target_user = await db.users.find_one({"user_id": data.target_user_id}, {"_id": 0})
    my_chart = await db.chart_metadata.find_one({"user_id": user["user_id"]}, {"_id": 0})
    target_chart = await db.chart_metadata.find_one({"user_id": data.target_user_id}, {"_id": 0})
    forces_a = {"forces": {p: my_forces.get(p, 50) for p in PLANETS}}
    forces_b = {"forces": {p: target_forces.get(p, 50) for p in PLANETS}}
    compat = compute_full_compatibility(forces_a, forces_b, my_forces.get("Sun"), target_forces.get("Sun"))
    match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
    snapshot_id = f"snap_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    snapshot = {
        "snapshot_id": snapshot_id,
        "created_by": user["user_id"],
        "user_a": {
            "display_name": user.get("display_name", user.get("name", "")),
            "sun_sign": SIGN_NAMES[my_chart["sun_sign"]] if my_chart else "",
            "moon_sign": SIGN_NAMES[my_chart["moon_sign"]] if my_chart else "",
        },
        "user_b": {
            "display_name": target_user.get("display_name", target_user.get("name", "")),
            "sun_sign": SIGN_NAMES[target_chart["sun_sign"]] if target_chart else "",
            "moon_sign": SIGN_NAMES[target_chart["moon_sign"]] if target_chart else "",
        },
        "indices": {k: v for k, v in compat["indices"].items() if k != "compatibility_math_version"},
        "match": compat["match"],
        "match_info": {
            "tagline": match_info.get("tagline", ""),
            "description": match_info.get("description", ""),
            "color": match_info.get("color", "sky")
        },
        "explanations": compat["explanations"],
        "compatibility_math_version": COMPATIBILITY_MATH_VERSION,
        "classification_version": CLASSIFICATION_VERSION,
        "created_at": now,
        "immutable": True
    }
    await db.snapshots.insert_one({**snapshot})
    return {"ok": True, "snapshot_id": snapshot_id}

@api_router.get("/snapshots/{snapshot_id}")
async def get_snapshot(snapshot_id: str):
    """Public endpoint — no auth required. Returns derived-only intelligence."""
    snapshot = await db.snapshots.find_one({"snapshot_id": snapshot_id}, {"_id": 0})
    if not snapshot:
        raise HTTPException(status_code=404, detail="Snapshot not found")
    return snapshot

# ─── USER SEARCH (for circles — any profile) ───

@api_router.get("/users/search")
async def search_users(q: str = "", limit: int = 20, scope: str = "all", user=Depends(get_current_user)):
    """Search users. scope=connected returns only accepted connections."""
    # Get connected user IDs if scope is connected
    if scope == "connected":
        conns = await db.connections.find({
            "$or": [{"from_user": user["user_id"]}, {"to_user": user["user_id"]}],
            "status": "accepted"
        }, {"_id": 0}).to_list(500)
        connected_ids = set()
        for c in conns:
            connected_ids.add(c["to_user"] if c["from_user"] == user["user_id"] else c["from_user"])
        if not connected_ids:
            return []
        base_query = {"onboarded": True, "user_id": {"$in": list(connected_ids)}}
    else:
        base_query = {"onboarded": True, "user_id": {"$ne": user["user_id"]}}

    if not q or len(q) < 1:
        users = await db.users.find(
            base_query,
            {"_id": 0, "user_id": 1, "display_name": 1, "name": 1, "picture": 1, "city": 1}
        ).sort("display_name", 1).to_list(limit)
    else:
        search_query = {**base_query, "$or": [
            {"display_name": {"$regex": q, "$options": "i"}},
            {"name": {"$regex": q, "$options": "i"}},
        ]}
        users = await db.users.find(
            search_query,
            {"_id": 0, "user_id": 1, "display_name": 1, "name": 1, "picture": 1, "city": 1}
        ).to_list(limit)
    return [{"user_id": u["user_id"], "display_name": u.get("display_name", u.get("name", "")), "picture": u.get("picture", ""), "city": u.get("city", "")} for u in users]

# ─── PROFILE CLAIMS ───
# Flow: shared profile link → new user sees "This is you?" → registers → becomes owner
# Celebrities require admin approval after registration

@api_router.get("/profiles/{profile_user_id}/public")
async def get_public_profile(profile_user_id: str):
    """Public endpoint — no auth. Returns limited profile for claim pages."""
    profile = await db.users.find_one({"user_id": profile_user_id}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    pillars = await db.pillar_profiles.find_one({"user_id": profile_user_id}, {"_id": 0})
    chart = await db.chart_metadata.find_one({"user_id": profile_user_id}, {"_id": 0})
    SIGN_NAMES = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"]
    return {
        "user_id": profile["user_id"],
        "display_name": profile.get("display_name", profile.get("name", "")),
        "city": profile.get("city", ""),
        "is_celebrity": profile.get("is_celebrity", False),
        "is_claimed": profile.get("claimed_by") is not None,
        "pillars": {
            "closeness": round(pillars.get("intimacy_index", 0), 1) if pillars else None,
            "friendship_pace": round(pillars.get("friendship_index", 0), 1) if pillars else None,
            "build_together": round(pillars.get("collaboration_index", 0), 1) if pillars else None,
        } if pillars else None,
        "sun_sign": SIGN_NAMES[chart["sun_sign"]] if chart else None,
    }

@api_router.post("/profiles/{profile_user_id}/claim")
async def claim_profile(profile_user_id: str, request: Request, response: Response):
    """Claim a profile by registering. Called after Google OAuth completes."""
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    # Exchange session with Emergent auth
    async with httpx.AsyncClient() as http_client:
        resp = await http_client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        auth_data = resp.json()

    email = auth_data["email"]
    name = auth_data.get("name", "")
    picture = auth_data.get("picture", "")
    session_token = auth_data["session_token"]

    profile = await db.users.find_one({"user_id": profile_user_id}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    if profile.get("claimed_by"):
        raise HTTPException(status_code=400, detail="This profile has already been claimed")

    # Check if this email already owns an account
    existing = await db.users.find_one({"email": email, "onboarded": True}, {"_id": 0})
    if existing and existing["user_id"] != profile_user_id:
        raise HTTPException(status_code=400, detail="This email already has an account. Log in to your existing account instead.")

    is_celebrity = profile.get("is_celebrity", False)
    now = datetime.now(timezone.utc).isoformat()
    claim_id = f"claim_{uuid.uuid4().hex[:12]}"

    if is_celebrity:
        # Pending — create claim record, create session, but don't transfer ownership yet
        await db.claims.insert_one({
            "claim_id": claim_id, "profile_user_id": profile_user_id,
            "profile_name": profile.get("display_name", ""),
            "claimer_email": email, "claimer_name": name, "claimer_picture": picture,
            "is_celebrity": True, "status": "pending", "created_at": now,
        })
        # Create a temp user so they can log in and see pending status
        temp_user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.update_one({"email": email}, {"$set": {
            "user_id": temp_user_id, "email": email, "name": name, "picture": picture,
            "onboarded": False, "pending_claim": claim_id,
            "pending_profile": profile_user_id, "created_at": now, "updated_at": now,
        }}, upsert=True)
        user_doc = await db.users.find_one({"email": email}, {"_id": 0})
        uid = user_doc["user_id"]
        await db.user_sessions.insert_one({
            "user_id": uid, "session_token": session_token,
            "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
            "created_at": now
        })
        response.set_cookie(key="session_token", value=session_token, httponly=True,
                            secure=True, samesite="none", path="/", max_age=7*24*3600)
        return {"ok": True, "status": "pending", "claim_id": claim_id, "user": user_doc,
                "message": "Claim submitted. Celebrity profiles require admin approval."}
    else:
        # Instant — transfer profile ownership to this new user
        await db.users.update_one({"user_id": profile_user_id}, {"$set": {
            "claimed_by": email, "claimed_at": now,
            "email": email, "name": name, "picture": picture,
            "original_email": profile.get("email"),
        }})
        await db.claims.insert_one({
            "claim_id": claim_id, "profile_user_id": profile_user_id,
            "claimer_email": email, "claimer_name": name,
            "is_celebrity": False, "status": "approved", "created_at": now,
        })
        # Create session for the claimed profile
        await db.user_sessions.delete_many({"user_id": profile_user_id})
        await db.user_sessions.insert_one({
            "user_id": profile_user_id, "session_token": session_token,
            "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
            "created_at": now
        })
        response.set_cookie(key="session_token", value=session_token, httponly=True,
                            secure=True, samesite="none", path="/", max_age=7*24*3600)
        user = await db.users.find_one({"user_id": profile_user_id}, {"_id": 0})
        return {"ok": True, "status": "approved", "user": user,
                "message": "Profile claimed. Welcome to Prism."}

@api_router.get("/profiles/{profile_user_id}/claim-status")
async def get_claim_status(profile_user_id: str):
    """Public: check if a profile is claimable."""
    profile = await db.users.find_one({"user_id": profile_user_id}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return {
        "profile_user_id": profile_user_id,
        "is_claimed": profile.get("claimed_by") is not None,
        "is_celebrity": profile.get("is_celebrity", False),
        "claimable": profile.get("claimed_by") is None,
        "display_name": profile.get("display_name", profile.get("name", "")),
    }

@api_router.get("/claims/pending")
async def get_pending_claims(user=Depends(get_current_user)):
    """Admin: list pending celebrity claims."""
    claims = await db.claims.find({"status": "pending"}, {"_id": 0}).to_list(100)
    return claims

@api_router.post("/admin/claims/{claim_id}/approve")
async def approve_claim(claim_id: str, user=Depends(get_current_user)):
    """Admin: approve a celebrity profile claim."""
    claim = await db.claims.find_one({"claim_id": claim_id, "status": "pending"}, {"_id": 0})
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")
    now = datetime.now(timezone.utc).isoformat()
    await db.claims.update_one({"claim_id": claim_id}, {"$set": {"status": "approved", "approved_at": now}})
    # Transfer profile ownership
    await db.users.update_one({"user_id": claim["profile_user_id"]}, {"$set": {
        "claimed_by": claim["claimer_email"], "claimed_at": now,
        "email": claim["claimer_email"], "name": claim["claimer_name"],
        "picture": claim.get("claimer_picture", ""),
    }})
    return {"ok": True}

@api_router.post("/admin/claims/{claim_id}/reject")
async def reject_claim(claim_id: str, user=Depends(get_current_user)):
    """Admin: reject a celebrity profile claim."""
    await db.claims.update_one({"claim_id": claim_id}, {"$set": {
        "status": "rejected", "rejected_at": datetime.now(timezone.utc).isoformat()}})
    return {"ok": True}

# ─── RANDOM CELEBRITY PAIR (for landing hero) ───

@api_router.get("/celebrity-pair")
async def get_random_celebrity_pair():
    """Public endpoint — returns a random celebrity pair with compatibility for the landing hero."""
    import random
    celebs = await db.users.find(
        {"is_celebrity": True, "onboarded": True},
        {"_id": 0, "user_id": 1, "display_name": 1, "name": 1, "picture": 1, "city": 1}
    ).to_list(200)
    if len(celebs) < 2:
        return None
    pair = random.sample(celebs, 2)
    a, b = pair[0], pair[1]
    # Get forces
    fa_doc = await db.planetary_force_profiles.find_one({"user_id": a["user_id"]}, {"_id": 0})
    fb_doc = await db.planetary_force_profiles.find_one({"user_id": b["user_id"]}, {"_id": 0})
    if not fa_doc or not fb_doc:
        return None
    fa = {"forces": {p: fa_doc.get(p, 50) for p in PLANETS}}
    fb = {"forces": {p: fb_doc.get(p, 50) for p in PLANETS}}
    compat = compute_full_compatibility(fa, fb, fa_doc.get("Sun", 50), fb_doc.get("Sun", 50))
    match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
    # Get initials for pictures
    ca = await db.chart_metadata.find_one({"user_id": a["user_id"]}, {"_id": 0})
    cb = await db.chart_metadata.find_one({"user_id": b["user_id"]}, {"_id": 0})
    return {
        "person_a": {
            "name": a.get("display_name", a.get("name", "")),
            "city": a.get("city", ""),
            "picture": a.get("picture", ""),
            "initial": a.get("display_name", a.get("name", "?"))[0],
        },
        "person_b": {
            "name": b.get("display_name", b.get("name", "")),
            "city": b.get("city", ""),
            "picture": b.get("picture", ""),
            "initial": b.get("display_name", b.get("name", "?"))[0],
        },
        "match_type": compat["match"]["primary_match_type"],
        "tagline": match_info.get("tagline", ""),
        "indices": {
            "attraction": round(compat["indices"]["attraction"], 0),
            "friction": round(compat["indices"]["friction"], 0),
            "stability": round(compat["indices"]["stability"], 0),
            "reconnection": round(compat["indices"]["repair"], 0),
            "similarity": round(compat["indices"]["structural_similarity"], 0),
            "balance": round(compat["indices"]["power_imbalance"], 0),
            "alignment": round(compat["indices"].get("alignment", 50), 0),
            "charge": round(compat["indices"].get("charge", 50), 0),
            "resilience": round(compat["indices"].get("resilience", 50), 0),
        },
        "match_color": match_info.get("accent", "#EAE5DD"),
    }

# ─── BLOCK FUNCTIONALITY ───

@api_router.post("/blocks/{target_user_id}")
async def block_user(target_user_id: str, user=Depends(get_current_user)):
    existing = await db.blocks.find_one({
        "blocker_id": user["user_id"], "blocked_id": target_user_id
    }, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Already blocked")
    await db.blocks.insert_one({
        "blocker_id": user["user_id"], "blocked_id": target_user_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    # Remove any existing connection
    await db.connections.delete_many({"$or": [
        {"from_user": user["user_id"], "to_user": target_user_id},
        {"from_user": target_user_id, "to_user": user["user_id"]}
    ]})
    return {"ok": True}

@api_router.delete("/blocks/{target_user_id}")
async def unblock_user(target_user_id: str, user=Depends(get_current_user)):
    result = await db.blocks.delete_one({
        "blocker_id": user["user_id"], "blocked_id": target_user_id
    })
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Block not found")
    return {"ok": True}

@api_router.get("/blocks")
async def get_blocked_users(user=Depends(get_current_user)):
    blocks = await db.blocks.find({"blocker_id": user["user_id"]}, {"_id": 0}).to_list(200)
    results = []
    for block in blocks:
        blocked = await db.users.find_one({"user_id": block["blocked_id"]}, {"_id": 0})
        if blocked:
            results.append({
                "user_id": blocked["user_id"],
                "display_name": blocked.get("display_name", blocked.get("name", "")),
                "picture": blocked.get("picture", ""),
                "blocked_at": block["created_at"]
            })
    return results

# ─── NOTIFICATION SYSTEM ───

async def create_notification(user_id: str, ntype: str, title: str, body: str, data: dict = None):
    await db.notifications.insert_one({
        "notification_id": f"notif_{uuid.uuid4().hex[:12]}",
        "user_id": user_id, "type": ntype,
        "title": title, "body": body,
        "data": data or {},
        "read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    })

@api_router.get("/notifications")
async def get_notifications(user=Depends(get_current_user), limit: int = 30):
    notifs = await db.notifications.find(
        {"user_id": user["user_id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(limit)
    unread = await db.notifications.count_documents({"user_id": user["user_id"], "read": False})
    return {"notifications": notifs, "unread_count": unread}

@api_router.post("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, user=Depends(get_current_user)):
    await db.notifications.update_one(
        {"notification_id": notification_id, "user_id": user["user_id"]},
        {"$set": {"read": True}}
    )
    return {"ok": True}

@api_router.post("/notifications/read-all")
async def mark_all_notifications_read(user=Depends(get_current_user)):
    await db.notifications.update_many(
        {"user_id": user["user_id"], "read": False},
        {"$set": {"read": True}}
    )
    return {"ok": True}

# ─── THREAD DETAIL (Polls, Tasks, Messages) ───

@api_router.get("/threads/{thread_id}")
async def get_thread_detail(thread_id: str, user=Depends(get_current_user)):
    thread = await db.threads.find_one({"thread_id": thread_id}, {"_id": 0})
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    circle = await db.circles.find_one({"circle_id": thread["circle_id"]}, {"_id": 0})
    if not circle or user["user_id"] not in circle.get("members", []):
        raise HTTPException(status_code=403, detail="Not a member")
    messages = await db.thread_messages.find(
        {"thread_id": thread_id}, {"_id": 0}
    ).sort("created_at", 1).to_list(100)
    # Enrich messages with sender info
    for msg in messages:
        sender = await db.users.find_one({"user_id": msg["sender_id"]}, {"_id": 0, "display_name": 1, "name": 1, "picture": 1, "user_id": 1})
        msg["sender"] = {"user_id": sender["user_id"], "display_name": sender.get("display_name", sender.get("name", "")), "picture": sender.get("picture", "")} if sender else None
    polls = await db.polls.find({"thread_id": thread_id}, {"_id": 0}).to_list(20)
    tasks = await db.tasks.find({"thread_id": thread_id}, {"_id": 0}).to_list(50)
    return {"thread": thread, "messages": messages, "polls": polls, "tasks": tasks}

@api_router.post("/threads/{thread_id}/messages")
async def send_thread_message(thread_id: str, data: ThreadMessage, user=Depends(get_current_user)):
    thread = await db.threads.find_one({"thread_id": thread_id}, {"_id": 0})
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    msg_id = f"tmsg_{uuid.uuid4().hex[:12]}"
    await db.thread_messages.insert_one({
        "message_id": msg_id, "thread_id": thread_id,
        "sender_id": user["user_id"], "content": data.content,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    return {"ok": True, "message_id": msg_id}

@api_router.post("/threads/{thread_id}/polls")
async def create_poll(thread_id: str, data: PollCreate, user=Depends(get_current_user)):
    poll_id = f"poll_{uuid.uuid4().hex[:12]}"
    options = [{"text": opt, "votes": []} for opt in data.options]
    await db.polls.insert_one({
        "poll_id": poll_id, "thread_id": thread_id,
        "question": data.question, "options": options,
        "deadline": data.deadline,
        "created_by": user["user_id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    return {"ok": True, "poll_id": poll_id}

@api_router.post("/polls/{poll_id}/vote")
async def vote_poll(poll_id: str, data: PollVote, user=Depends(get_current_user)):
    poll = await db.polls.find_one({"poll_id": poll_id}, {"_id": 0})
    if not poll:
        raise HTTPException(status_code=404, detail="Poll not found")
    # Remove previous votes by this user
    for opt in poll["options"]:
        if user["user_id"] in opt["votes"]:
            opt["votes"].remove(user["user_id"])
    if 0 <= data.option_index < len(poll["options"]):
        poll["options"][data.option_index]["votes"].append(user["user_id"])
    await db.polls.update_one({"poll_id": poll_id}, {"$set": {"options": poll["options"]}})
    return {"ok": True}

@api_router.post("/threads/{thread_id}/tasks")
async def create_task(thread_id: str, data: TaskCreate, user=Depends(get_current_user)):
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    await db.tasks.insert_one({
        "task_id": task_id, "thread_id": thread_id,
        "title": data.title, "status": "todo",
        "assignee_id": data.assignee_id,
        "created_by": user["user_id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    return {"ok": True, "task_id": task_id}

@api_router.put("/tasks/{task_id}")
async def update_task(task_id: str, data: TaskUpdate, user=Depends(get_current_user)):
    updates = {}
    if data.status:
        updates["status"] = data.status
    if updates:
        updates["updated_at"] = datetime.now(timezone.utc).isoformat()
        await db.tasks.update_one({"task_id": task_id}, {"$set": updates})
    task = await db.tasks.find_one({"task_id": task_id}, {"_id": 0})
    return task

# ─── DAILY MATCH GENERATION ───

@api_router.get("/daily-matches")
async def get_daily_matches(user=Depends(get_current_user)):
    """Get or generate today's match picks."""
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    existing = await db.daily_matches.find_one(
        {"user_id": user["user_id"], "date": today}, {"_id": 0}
    )
    if existing:
        return existing

    # Generate fresh daily picks
    my_forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    if not my_forces:
        return {"user_id": user["user_id"], "date": today, "picks": []}

    # Get blocked IDs
    blocked_docs = await db.blocks.find({"$or": [
        {"blocker_id": user["user_id"]}, {"blocked_id": user["user_id"]}
    ]}, {"_id": 0}).to_list(500)
    blocked_ids = set()
    for bd in blocked_docs:
        blocked_ids.add(bd["blocker_id"] if bd["blocked_id"] == user["user_id"] else bd["blocked_id"])

    candidates = await db.users.find(
        {"onboarded": True, "user_id": {"$ne": user["user_id"]}, "exposure_level": {"$ne": "ghost"}},
        {"_id": 0, "user_id": 1, "display_name": 1, "name": 1, "picture": 1, "city": 1, "is_celebrity": 1}
    ).to_list(200)

    import random
    random.seed(f"{user['user_id']}_{today}")
    scored = []
    for cand in candidates:
        if cand["user_id"] in blocked_ids:
            continue
        cf = await db.planetary_force_profiles.find_one({"user_id": cand["user_id"]}, {"_id": 0})
        if not cf:
            continue
        forces_a = {"forces": {p: my_forces.get(p, 50) for p in PLANETS}}
        forces_b = {"forces": {p: cf.get(p, 50) for p in PLANETS}}
        compat = compute_full_compatibility(forces_a, forces_b, my_forces.get("Sun"), cf.get("Sun"))
        match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
        overall = (compat["indices"]["attraction"] + compat["indices"]["stability"] + compat["indices"]["repair"]) / 3
        scored.append({
            "user_id": cand["user_id"],
            "display_name": cand.get("display_name", cand.get("name", "")),
            "picture": cand.get("picture", ""),
            "city": cand.get("city", ""),
            "match_type": compat["match"]["primary_match_type"],
            "match_color": match_info.get("accent", "#EAE5DD"),
            "tagline": match_info.get("tagline", ""),
            "score": round(overall, 1),
            "is_celebrity": cand.get("is_celebrity", False),
        })
    scored.sort(key=lambda x: -x["score"])
    # Pick top 3 non-celebs + 1 celeb (if available)
    non_celeb = [s for s in scored if not s.get("is_celebrity")][:3]
    celeb = [s for s in scored if s.get("is_celebrity")][:1]
    picks = non_celeb + celeb
    random.shuffle(picks)

    doc = {"user_id": user["user_id"], "date": today, "picks": picks[:4]}
    await db.daily_matches.insert_one({**doc})
    return doc

# ─── COMPASS DECKS ───

DECK_ROLES = ["lover", "family", "friend", "friend_of_friend", "colleague"]
ROLE_RING = {"lover": 0, "family": 0, "friend": 1, "colleague": 1, "friend_of_friend": 2}

@api_router.post("/decks/create")
async def create_deck(data: DeckCreate, user=Depends(get_current_user)):
    deck_id = f"deck_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    await db.decks.insert_one({
        "deck_id": deck_id, "owner_id": user["user_id"],
        "name": data.name, "members": [], "sub_circles": [],
        "created_at": now, "updated_at": now
    })
    return {"ok": True, "deck_id": deck_id}

@api_router.get("/decks")
async def get_decks(user=Depends(get_current_user)):
    decks = await db.decks.find({"owner_id": user["user_id"]}, {"_id": 0}).to_list(50)
    for deck in decks:
        deck["member_count"] = len(deck.get("members", []))
    return decks

@api_router.get("/decks/{deck_id}")
async def get_deck(deck_id: str, user=Depends(get_current_user)):
    deck = await db.decks.find_one({"deck_id": deck_id, "owner_id": user["user_id"]}, {"_id": 0})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    my_forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    enriched = []
    for m in deck.get("members", []):
        is_ghost = m.get("is_ghost", False)
        if is_ghost:
            member_data = {
                "member_id": m.get("member_id"),
                "display_name": m.get("name", "Unknown"),
                "is_ghost": True,
                "role": m.get("role", "friend"),
                "sub_circle": m.get("sub_circle"),
                "ring": ROLE_RING.get(m.get("role", "friend"), 2),
                "birth_date": m.get("birth_date"),
                "birth_time": m.get("birth_time"),
                "picture": "",
                "sun_sign": "",
                "match_type": None,
                "match_accent": None,
                "status": "unclaimed",
            }
            # If ghost has birth date, try to compute basic compatibility
            if m.get("birth_date") and my_forces:
                try:
                    bt = m.get("birth_time") or "12:00"
                    blat = m.get("latitude") or 0.0
                    blng = m.get("longitude") or 0.0
                    btz = m.get("timezone") or "UTC"
                    has_time = bool(m.get("birth_time"))
                    has_loc = bool(m.get("latitude"))
                    if has_time and has_loc:
                        confidence = "high"
                    elif has_time or has_loc:
                        confidence = "medium"
                    else:
                        confidence = "low"
                    ghost_profile = compute_full_profile(m["birth_date"], bt, btz, blat, blng)
                    gf = ghost_profile["forces"]["forces"]
                    fa = {"forces": {p: my_forces.get(p, 50) for p in PLANETS}}
                    fb = {"forces": gf}
                    compat = compute_full_compatibility(fa, fb, my_forces.get("Sun"), gf.get("Sun"))
                    match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
                    member_data["match_type"] = compat["match"]["primary_match_type"]
                    member_data["match_accent"] = match_info.get("accent", "#EAE5DD")
                    member_data["confidence"] = confidence
                except Exception:
                    pass
            enriched.append(member_data)
        else:
            u = await db.users.find_one({"user_id": m["user_id"]}, {"_id": 0})
            if not u:
                continue
            chart = await db.chart_metadata.find_one({"user_id": m["user_id"]}, {"_id": 0})
            member_data = {
                "member_id": m.get("member_id", m["user_id"]),
                "user_id": m["user_id"],
                "display_name": u.get("display_name", u.get("name", "")),
                "picture": u.get("picture", ""),
                "sun_sign": SIGN_NAMES[chart["sun_sign"]] if chart else "",
                "role": m.get("role", "friend"),
                "sub_circle": m.get("sub_circle"),
                "ring": ROLE_RING.get(m.get("role", "friend"), 2),
                "is_ghost": False,
                "status": "claimed",
            }
            if my_forces:
                mf = await db.planetary_force_profiles.find_one({"user_id": m["user_id"]}, {"_id": 0})
                if mf:
                    fa = {"forces": {p: my_forces.get(p, 50) for p in PLANETS}}
                    fb = {"forces": {p: mf.get(p, 50) for p in PLANETS}}
                    compat = compute_full_compatibility(fa, fb, my_forces.get("Sun"), mf.get("Sun"))
                    match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
                    member_data["match_type"] = compat["match"]["primary_match_type"]
                    member_data["match_accent"] = match_info.get("accent", "#EAE5DD")
            enriched.append(member_data)
    deck["members"] = enriched
    return deck

@api_router.put("/decks/{deck_id}")
async def update_deck(deck_id: str, data: DeckUpdate, user=Depends(get_current_user)):
    deck = await db.decks.find_one({"deck_id": deck_id, "owner_id": user["user_id"]}, {"_id": 0})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    updates = {"updated_at": datetime.now(timezone.utc).isoformat()}
    if data.name:
        updates["name"] = data.name
    await db.decks.update_one({"deck_id": deck_id}, {"$set": updates})
    return {"ok": True}

@api_router.delete("/decks/{deck_id}")
async def delete_deck(deck_id: str, user=Depends(get_current_user)):
    result = await db.decks.delete_one({"deck_id": deck_id, "owner_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Deck not found")
    return {"ok": True}

@api_router.post("/decks/{deck_id}/members")
async def add_deck_member(deck_id: str, data: DeckMember, user=Depends(get_current_user)):
    deck = await db.decks.find_one({"deck_id": deck_id, "owner_id": user["user_id"]}, {"_id": 0})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    members = deck.get("members", [])
    member_id = f"mem_{uuid.uuid4().hex[:8]}"
    if data.user_id:
        # Real user — check not already in deck
        existing = [m for m in members if m.get("user_id") == data.user_id]
        if existing:
            for m in members:
                if m.get("user_id") == data.user_id:
                    m["role"] = data.role
                    if data.sub_circle is not None:
                        m["sub_circle"] = data.sub_circle
            await db.decks.update_one({"deck_id": deck_id}, {"$set": {"members": members, "updated_at": datetime.now(timezone.utc).isoformat()}})
            return {"ok": True, "action": "updated"}
        members.append({"member_id": member_id, "user_id": data.user_id, "role": data.role, "sub_circle": data.sub_circle, "is_ghost": False})
    else:
        # Ghost profile
        members.append({
            "member_id": member_id, "is_ghost": True,
            "name": data.name, "birth_date": data.birth_date,
            "birth_time": data.birth_time,
            "latitude": data.latitude, "longitude": data.longitude,
            "city": data.city, "timezone": data.timezone,
            "role": data.role, "sub_circle": data.sub_circle,
        })
    await db.decks.update_one({"deck_id": deck_id}, {"$set": {"members": members, "updated_at": datetime.now(timezone.utc).isoformat()}})
    return {"ok": True, "action": "added", "member_id": member_id}

@api_router.delete("/decks/{deck_id}/members/{member_id}")
async def remove_deck_member(deck_id: str, member_id: str, user=Depends(get_current_user)):
    deck = await db.decks.find_one({"deck_id": deck_id, "owner_id": user["user_id"]}, {"_id": 0})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    members = [m for m in deck.get("members", []) if m.get("member_id") != member_id and m.get("user_id") != member_id]
    await db.decks.update_one({"deck_id": deck_id}, {"$set": {"members": members, "updated_at": datetime.now(timezone.utc).isoformat()}})
    return {"ok": True}

class GhostEdit(BaseModel):
    name: Optional[str] = None
    birth_date: Optional[str] = None
    birth_time: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    city: Optional[str] = None
    timezone: Optional[str] = None
    role: Optional[str] = None
    sub_circle: Optional[str] = None

@api_router.put("/decks/{deck_id}/members/{member_id}")
async def edit_deck_member(deck_id: str, member_id: str, data: GhostEdit, user=Depends(get_current_user)):
    deck = await db.decks.find_one({"deck_id": deck_id, "owner_id": user["user_id"]}, {"_id": 0})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    members = deck.get("members", [])
    found = False
    for m in members:
        if m.get("member_id") == member_id:
            if data.name is not None: m["name"] = data.name
            if data.birth_date is not None: m["birth_date"] = data.birth_date
            if data.birth_time is not None: m["birth_time"] = data.birth_time
            if data.latitude is not None: m["latitude"] = data.latitude
            if data.longitude is not None: m["longitude"] = data.longitude
            if data.city is not None: m["city"] = data.city
            if data.timezone is not None: m["timezone"] = data.timezone
            if data.role is not None: m["role"] = data.role
            if data.sub_circle is not None: m["sub_circle"] = data.sub_circle if data.sub_circle.strip() else None
            found = True
            break
    if not found:
        raise HTTPException(status_code=404, detail="Member not found")
    await db.decks.update_one({"deck_id": deck_id}, {"$set": {"members": members, "updated_at": datetime.now(timezone.utc).isoformat()}})
    return {"ok": True}


@api_router.post("/decks/{deck_id}/sub-circles")
async def add_sub_circle(deck_id: str, data: SubCircleCreate, user=Depends(get_current_user)):
    deck = await db.decks.find_one({"deck_id": deck_id, "owner_id": user["user_id"]}, {"_id": 0})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    subs = deck.get("sub_circles", [])
    if data.name in subs:
        return {"ok": True, "action": "exists"}
    subs.append(data.name)
    await db.decks.update_one({"deck_id": deck_id}, {"$set": {"sub_circles": subs, "updated_at": datetime.now(timezone.utc).isoformat()}})
    return {"ok": True, "action": "added"}

@api_router.delete("/decks/{deck_id}/sub-circles/{circle_name}")
async def remove_sub_circle(deck_id: str, circle_name: str, user=Depends(get_current_user)):
    deck = await db.decks.find_one({"deck_id": deck_id, "owner_id": user["user_id"]}, {"_id": 0})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    subs = [s for s in deck.get("sub_circles", []) if s != circle_name]
    # Remove sub_circle assignment from members
    members = deck.get("members", [])
    for m in members:
        if m.get("sub_circle") == circle_name:
            m["sub_circle"] = None
    await db.decks.update_one({"deck_id": deck_id}, {"$set": {"sub_circles": subs, "members": members, "updated_at": datetime.now(timezone.utc).isoformat()}})
    return {"ok": True}

@api_router.post("/decks/{deck_id}/members/{member_id}/invite")
async def invite_ghost(deck_id: str, member_id: str, user=Depends(get_current_user)):
    """Generate a private invite link for a ghost profile member."""
    deck = await db.decks.find_one({"deck_id": deck_id, "owner_id": user["user_id"]}, {"_id": 0})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    member = None
    for m in deck.get("members", []):
        if m.get("member_id") == member_id and m.get("is_ghost"):
            member = m
            break
    if not member:
        raise HTTPException(status_code=404, detail="Ghost member not found")
    # Check existing invite
    existing = await db.invites.find_one({"member_id": member_id, "status": "pending"}, {"_id": 0})
    if existing:
        return {"ok": True, "invite_id": existing["invite_id"]}
    invite_id = f"inv_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    # Compute FULL compatibility report if ghost has birth data
    full_report = None
    if member.get("birth_date"):
        try:
            my_forces = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
            my_pillars = await db.pillar_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
            if my_forces:
                bt = member.get("birth_time") or "12:00"
                blat = member.get("latitude") or 0.0
                blng = member.get("longitude") or 0.0
                btz = member.get("timezone") or "UTC"
                ghost_profile = compute_full_profile(member["birth_date"], bt, btz, blat, blng)
                gf = ghost_profile["forces"]["forces"]
                gp = ghost_profile["pillars"]
                fa = {"forces": {p: my_forces.get(p, 50) for p in PLANETS}}
                fb = {"forces": gf}
                compat = compute_full_compatibility(fa, fb, my_forces.get("Sun"), gf.get("Sun"))
                match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
                has_time = bool(member.get("birth_time"))
                has_loc = bool(member.get("latitude"))
                confidence = "high" if has_time and has_loc else "medium" if has_time or has_loc else "low"
                # Deeper patterns
                from interpretation import compute_traits, compute_attachment_label, compute_loop_type
                pil_a = {"intimacy": my_pillars.get("intimacy_index", 50) if my_pillars else 50,
                         "friendship": my_pillars.get("friendship_index", 50) if my_pillars else 50,
                         "collaboration": my_pillars.get("collaboration_index", 50) if my_pillars else 50}
                pil_b = {"intimacy": gp.get("intimacy_index", 50), "friendship": gp.get("friendship_index", 50), "collaboration": gp.get("collaboration_index", 50)}
                ta = compute_traits(fa["forces"], pil_a)
                tb = compute_traits(fb["forces"], pil_b)
                att_a = compute_attachment_label(ta)
                att_b = compute_attachment_label(tb)
                pair_idx = {k: v for k, v in compat["indices"].items() if k != "compatibility_math_version"}
                lt = compute_loop_type(pair_idx, ta, tb)
                plutchik_data = compute_plutchik_pair_emotion(pair_idx, lt["type"], att_a, att_b)
                # Build full report
                ATTACH_LABELS = {"secure_leaning": "Secure-leaning", "anxious_leaning": "Anxious-leaning", "avoidant_leaning": "Avoidant-leaning", "fearful_avoidant": "Fearful-avoidant"}
                ATTACH_DESC = {"secure_leaning": "Comfortable with closeness and space.", "anxious_leaning": "Needs reassurance. Monitors closeness.", "avoidant_leaning": "Needs space. Opens slowly.", "fearful_avoidant": "Wants closeness but fears it."}
                ATTACH_STRESS = {"secure_leaning": "Stays grounded but may withdraw into silence.", "anxious_leaning": "Escalates pursuit. Seeks reassurance harder.", "avoidant_leaning": "Shuts down. Needs more space.", "fearful_avoidant": "Oscillates between clinging and pushing away."}
                LOOP_DESC = {"low_signal": "No strong repeating loop detected.", "volatility": "High friction + low repair — arguments escalate.", "hot_cold": "Strong attraction + weak stability — intense highs, sudden distance.", "high_harmony": "Smooth dynamic, but can drift into autopilot.", "pursuer_withdrawer": "One chases, the other retreats.", "power_strain": "One person sets the tone, the other adapts.", "mirror_amplification": "You amplify each other's patterns.", "over_structured": "Safe but potentially stale."}
                LOOP_STRESS = {"low_signal": "Drift accelerates. Neither knows what to fix.", "volatility": "Escalation faster. Recovery longer.", "hot_cold": "Highs higher, lows lower. Cycle tightens.", "high_harmony": "Calm surface cracks. Avoided tensions surface.", "pursuer_withdrawer": "Pursuer louder. Withdrawer silent. Gap widens.", "power_strain": "Dominant tightens control. Other submits or erupts.", "mirror_amplification": "Shared blind spots amplify harder.", "over_structured": "Rigidity increases. Spontaneity dies."}
                # Mechanics
                closeness_gap = round(abs(ta.get("BondingDepth", 50) - tb.get("BondingDepth", 50)), 1)
                autonomy_gap = round(abs(ta.get("AutonomyNeed", 50) - tb.get("AutonomyNeed", 50)), 1)
                fric = pair_idx.get("friction", 0)
                stab = pair_idx.get("stability", 50)
                rep = pair_idx.get("repair", 50)
                pi = pair_idx.get("power_imbalance", 0)
                repair_delay = "Low" if rep >= 65 else "Moderate" if rep >= 40 else "High"
                escalation_risk = "High" if fric >= 60 and rep < 50 else "Moderate" if fric >= 40 else "Low"
                if pi < 20: power_text = "Even. Neither person dominates."
                elif pi < 40: power_text = "Slight tilt. One may lead more often."
                else: power_text = "Uneven. One person sets the emotional temperature."
                # Honest truth
                att_val = pair_idx.get("attraction", 50)
                if att_val >= 70 and stab >= 65 and rep >= 60: honest = f"This has real potential. Chemistry that holds."
                elif fric >= 55 and rep < 45: honest = f"The tension isn't going away. Without repair skills, it becomes the whole story."
                elif pair_idx.get("structural_similarity", 50) >= 80: honest = f"Mirrors. Easy — until you both avoid the same hard conversation."
                elif att_val < 40 and stab >= 60: honest = f"Stable but flat. Won't break — but might quietly drift."
                else: honest = f"A real dynamic — not perfect, not broken. What you do with it matters more than the numbers."
                full_report = {
                    "match_type": compat["match"]["primary_match_type"],
                    "secondary_type": compat["match"].get("secondary_match_type"),
                    "tagline": match_info.get("tagline", ""),
                    "description": match_info.get("description", ""),
                    "accent": match_info.get("accent", "#EAE5DD"),
                    "feels_like": match_info.get("feels_like", ""),
                    "struggles": match_info.get("struggles", []),
                    "healthy": match_info.get("healthy", []),
                    "indices": {k: round(v, 1) for k, v in pair_idx.items()},
                    "attachment_a": {"label": ATTACH_LABELS.get(att_a, att_a), "desc": ATTACH_DESC.get(att_a, ""), "raw": att_a, "stress": ATTACH_STRESS.get(att_a, "")},
                    "attachment_b": {"label": ATTACH_LABELS.get(att_b, att_b), "desc": ATTACH_DESC.get(att_b, ""), "raw": att_b, "stress": ATTACH_STRESS.get(att_b, "")},
                    "loop_type": lt["type"],
                    "loop_desc": LOOP_DESC.get(lt["type"], ""),
                    "loop_stress": LOOP_STRESS.get(lt["type"], ""),
                    "power_dynamic": power_text,
                    "power_balance": round(pi, 1),
                    "honest_truth": honest,
                    "mechanics": {
                        "closeness_gap": closeness_gap,
                        "autonomy_gap": autonomy_gap,
                        "friction": round(fric, 1),
                        "stability": round(stab, 1),
                        "repair": round(rep, 1),
                        "attraction": round(att_val, 1),
                        "alignment": round(pair_idx.get("alignment", 50), 1),
                        "repair_delay": repair_delay,
                        "escalation_risk": escalation_risk,
                    },
                    "emotional_weather": {
                        "good_top": plutchik_data["good_state"]["top"],
                        "stress_top": plutchik_data["stress_state"]["top"],
                        "good_dyads": plutchik_data["good_state"]["dyads"],
                    },
                    "confidence": confidence,
                    "has_birth_time": has_time,
                }
                # Add pair_reading sections (same as compatibility endpoint)
                try:
                    PLANETS_LIST = ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"]
                    fa_forces = {p: fa["forces"].get(p, 50) for p in PLANETS_LIST}
                    fb_forces = {p: fb["forces"].get(p, 50) for p in PLANETS_LIST}
                    pr = _render_pair_reading(
                        name_a=user.get("display_name", user.get("name", "")).split()[0],
                        name_b=member.get("name", ""),
                        forces_a=fa_forces, forces_b=fb_forces,
                        attachment_a=att_a, attachment_b=att_b,
                        loop_type=lt["type"],
                        what_strengthens=[], what_weakens=[],
                        honest_truth=honest, power_balance=pi,
                        match_tagline=match_info.get("tagline", ""),
                        variation=0,
                    )
                    full_report["pair_reading"] = pr
                except Exception:
                    full_report["pair_reading"] = None

                # ─ Ghost's INDIVIDUAL reading ─
                PLANET_HUMAN = {
                    "Sun": "Direction & Authority", "Moon": "Emotional Processing",
                    "Mars": "Activation & Desire", "Mercury": "Articulation & Analysis",
                    "Jupiter": "Expansion & Meaning", "Venus": "Bonding & Attraction",
                    "Saturn": "Structure & Discipline", "Rahu": "Intensity & Obsession",
                    "Ketu": "Detachment & Release"
                }
                sorted_forces = sorted(gf.items(), key=lambda x: x[1], reverse=True)
                top_forces = [{"planet": p, "label": PLANET_HUMAN.get(p, p), "score": round(v, 1)} for p, v in sorted_forces[:3]]
                quiet_forces = [{"planet": p, "label": PLANET_HUMAN.get(p, p), "score": round(v, 1)} for p, v in sorted_forces[-2:] if v < 35]

                # Stress move from traits
                stress_move = "At baseline, regulation tends to hold. Processing stays internal."
                if tb.get("AvoidanceDrive", 0) >= 60:
                    stress_move = "Under pressure, space-seeking increases. Contact reduces. Processing tends to go internal."
                elif tb.get("ConfrontationDrive", 0) >= 60:
                    stress_move = "Under pressure, directness increases. Confrontation accelerates toward resolution."
                elif tb.get("ExclusivityNeed", 0) >= 60:
                    stress_move = "Under pressure, reassurance-seeking increases. Emotional monitoring intensifies."
                elif tb.get("StructureNeed", 0) >= 60:
                    stress_move = "Under pressure, structure-seeking increases. Ambiguity tolerance drops."

                # Best match pattern
                top_planet = sorted_forces[0][0] if sorted_forces else "Venus"
                top_score = sorted_forces[0][1] if sorted_forces else 50
                if top_score > 60:
                    best_match = f"High {PLANET_HUMAN.get(top_planet, top_planet).split(' ')[0].lower()} drive — pairs best with high repair + moderate friction partners."
                else:
                    best_match = "Balanced force distribution — pairs best with structurally similar profiles."

                full_individual = {
                    "name": member.get("name", ""),
                    "top_forces": top_forces,
                    "quiet_forces": quiet_forces,
                    "attachment": {
                        "label": ATTACH_LABELS.get(att_b, att_b),
                        "description": ATTACH_DESC.get(att_b, ""),
                        "stress": ATTACH_STRESS.get(att_b, ""),
                        "raw": att_b,
                    },
                    "pillars": {
                        "closeness": round(gp.get("intimacy_index", 50), 1),
                        "friendship": round(gp.get("friendship_index", 50), 1),
                        "build": round(gp.get("collaboration_index", 50), 1),
                    },
                    "stress_move": stress_move,
                    "best_match": best_match,
                    "has_birth_time": has_time,
                }
        except Exception as e:
            logger.error(f"Invite report computation failed: {e}")
            pass
    await db.invites.insert_one({
        "invite_id": invite_id, "deck_id": deck_id, "member_id": member_id,
        "inviter_id": user["user_id"],
        "inviter_name": user.get("display_name", user.get("name", "")),
        "inviter_picture": user.get("picture", ""),
        "ghost_name": member.get("name", ""),
        "ghost_role": member.get("role", "friend"),
        "report": full_report,
        "individual": full_individual if full_report else None,
        "status": "pending",
        "created_at": now,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
    })
    return {"ok": True, "invite_id": invite_id}

@api_router.post("/admin/migrate-invites")
async def migrate_invites_pair_reading(request: Request):
    """One-time migration: add pair_reading to existing invites that lack it."""
    # Lightweight auth check via admin secret
    body = await request.json()
    if body.get("secret") != os.environ.get("ANALYTICS_SECRET", ""):
        raise HTTPException(status_code=403, detail="Forbidden")

    PLANETS_LIST = ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"]
    updated = 0
    skipped = 0
    errors = 0

    async for invite in db.invites.find({"status": "pending"}, {"_id": 0}):
        report = invite.get("report") or {}
        if report.get("pair_reading"):
            skipped += 1
            continue  # already has pair_reading

        try:
            inviter_id = invite.get("inviter_id", "")
            member_id  = invite.get("member_id", "")
            deck_id    = invite.get("deck_id", "")

            # Get inviter forces
            fa_doc = await db.planetary_force_profiles.find_one({"user_id": inviter_id}, {"_id": 0}) or {}
            fa_forces = {p: fa_doc.get(p, 50) for p in PLANETS_LIST}

            # Get ghost forces from deck member or birth data
            member = await db.deck_members.find_one({"deck_id": deck_id, "member_id": member_id}, {"_id": 0}) or {}
            ghost_uid = member.get("user_id")
            if ghost_uid:
                fb_doc = await db.planetary_force_profiles.find_one({"user_id": ghost_uid}, {"_id": 0}) or {}
                fb_forces = {p: fb_doc.get(p, 50) for p in PLANETS_LIST}
            else:
                # Ghost has birth data — try to compute
                ghost_bd = member.get("birth_date") or ""
                ghost_bt = member.get("birth_time") or "12:00"
                ghost_tz = member.get("timezone") or "UTC"
                ghost_lat = float(member.get("latitude") or 0)
                ghost_lon = float(member.get("longitude") or 0)
                if ghost_bd:
                    try:
                        prof = compute_full_profile(ghost_bd, ghost_bt, ghost_tz, ghost_lat, ghost_lon)
                        fb_forces = {p: prof["forces"].get(p, 50) for p in PLANETS_LIST}
                    except Exception:
                        fb_forces = {p: 50 for p in PLANETS_LIST}
                else:
                    fb_forces = {p: 50 for p in PLANETS_LIST}

            att_a = (report.get("attachment_a") or {}).get("raw", "secure_leaning")
            att_b = (report.get("attachment_b") or {}).get("raw", "secure_leaning")
            loop_type = report.get("loop_type", "high_harmony")
            honest = report.get("honest_truth", "")
            pi = report.get("power_balance", 0)
            tagline = report.get("tagline", "")
            name_a = invite.get("inviter_name", "").split()[0]
            name_b = invite.get("ghost_name", "")

            pr = _render_pair_reading(
                name_a=name_a, name_b=name_b,
                forces_a=fa_forces, forces_b=fb_forces,
                attachment_a=att_a, attachment_b=att_b,
                loop_type=loop_type, what_strengthens=[], what_weakens=[],
                honest_truth=honest, power_balance=pi,
                match_tagline=tagline, variation=0,
            )
            await db.invites.update_one(
                {"invite_id": invite["invite_id"]},
                {"$set": {"report.pair_reading": pr}}
            )
            updated += 1
        except Exception as e:
            errors += 1

    return {"updated": updated, "skipped": skipped, "errors": errors}


@api_router.get("/invite/{invite_id}")
async def get_invite(invite_id: str, lang: str = "en"):
    """Public endpoint — no auth. Returns invite data for the claim page."""
    invite = await db.invites.find_one({"invite_id": invite_id}, {"_id": 0})
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found")
    if invite.get("status") != "pending":
        return {"invite_id": invite_id, "status": invite["status"], "ghost_name": invite.get("ghost_name")}
    # Expiration only applies to claiming, not viewing the match
    # Check if expired for claim purposes but still allow viewing
    is_expired = False
    expires = invite.get("expires_at", "")
    if expires:
        exp_dt = datetime.fromisoformat(expires)
        if exp_dt.tzinfo is None:
            exp_dt = exp_dt.replace(tzinfo=timezone.utc)
        if exp_dt < datetime.now(timezone.utc):
            is_expired = True
    report = invite.get("report")
    # Translate ALL report fields
    if report:
        report = dict(report)  # shallow copy
        if report.get("match_type"):
            report["match_type_display"] = t_match_type(report["match_type"], lang)
        if report.get("loop_type"):
            report["loop_type_display"] = t_loop(report["loop_type"], lang)
        # Attachment labels + descriptions
        for att_key in ("attachment_a", "attachment_b"):
            if report.get(att_key):
                att = dict(report[att_key])
                if att.get("raw"):
                    att["label"] = t_attachment(att["raw"], lang)
                    att["description"] = _ct(lang, "attach_desc", att["raw"], att.get("description", ""))
                    att["stress"] = _ct(lang, "attach_stress", att["raw"], att.get("stress", ""))
                report[att_key] = att
        # Dynamic content translations
        match_type = report.get("match_type", "")
        mt_trans = _ct(lang, "match_type_desc", match_type, {})
        if isinstance(mt_trans, dict):
            if mt_trans.get("tagline"): report["tagline"] = mt_trans["tagline"]
            if mt_trans.get("description"): report["description"] = mt_trans["description"]
            if mt_trans.get("feels_like"): report["feels_like"] = mt_trans["feels_like"]
            if mt_trans.get("struggles"): report["struggles"] = mt_trans["struggles"]
            if mt_trans.get("healthy"): report["healthy"] = mt_trans["healthy"]
        # Loop description, honest truth, power dynamic
        loop_type = report.get("loop_type", "")
        if loop_type:
            report["loop_desc"] = _ct(lang, "loop_desc", loop_type, report.get("loop_desc", ""))
            report["loop_stress"] = _ct(lang, "loop_stress", loop_type, report.get("loop_stress", ""))
            report["flow_steps"] = _ct(lang, "loop_flows", loop_type, None)
        if report.get("honest_truth"):
            inviter_name = invite.get("inviter_name", "")
            ghost_name = invite.get("ghost_name", "")
            translated_ht = _translate_honest(report["honest_truth"], lang)
            report["honest_truth"] = translated_ht.replace("{A}", inviter_name).replace("{B}", ghost_name)
        if report.get("power_dynamic"):
            report["power_dynamic"] = _translate_power(report["power_dynamic"], lang)
        # Mechanics value labels
        if report.get("mechanics"):
            mech = dict(report["mechanics"])
            mech["repair_delay"] = _ct(lang, "scores", mech.get("repair_delay", ""), mech.get("repair_delay", ""))
            mech["escalation_risk"] = _ct(lang, "scores", mech.get("escalation_risk", ""), mech.get("escalation_risk", ""))
            report["mechanics"] = mech

    return {
        "invite_id": invite_id,
        "status": "pending",
        "inviter_name": invite.get("inviter_name", ""),
        "inviter_picture": invite.get("inviter_picture", ""),
        "ghost_name": invite.get("ghost_name", ""),
        "ghost_role": invite.get("ghost_role", "friend"),
        "report": report,
        "individual": invite.get("individual"),
        "claim_expired": is_expired,  # Only claim is expired, viewing still works
    }

@api_router.post("/invite/{invite_id}/claim")
async def claim_invite(invite_id: str, request: Request, response: Response):
    """Claim a ghost profile via registration form — no OAuth needed."""
    invite = await db.invites.find_one({"invite_id": invite_id, "status": "pending"}, {"_id": 0})
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found or already used")
    
    # Check expiration for claiming (viewing is still allowed)
    expires = invite.get("expires_at", "")
    if expires:
        exp_dt = datetime.fromisoformat(expires)
        if exp_dt.tzinfo is None:
            exp_dt = exp_dt.replace(tzinfo=timezone.utc)
        if exp_dt < datetime.now(timezone.utc):
            raise HTTPException(status_code=410, detail="Invite has expired. Please request a new invite link.")
    
    body = await request.json()
    
    # Accept either OAuth session_id OR direct registration
    username = body.get("username", "").strip().lower()
    email = body.get("email", "").strip().lower()
    password = body.get("password", "")
    name = body.get("name", "")
    birth_date = body.get("birth_date")
    birth_time = body.get("birth_time")
    latitude = body.get("latitude")
    longitude = body.get("longitude")
    city = body.get("city", "")
    tz = body.get("timezone", "UTC")
    
    # Validate
    import re
    if not username or not re.match(r'^[a-z0-9_]{3,20}$', username):
        raise HTTPException(status_code=400, detail="Username must be 3-20 chars, lowercase letters/numbers/underscores.")
    if not email or "@" not in email:
        raise HTTPException(status_code=400, detail="Valid email required.")
    if not password or len(password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    
    # Check uniqueness
    if await db.users.find_one({"username": username}, {"_id": 0}):
        raise HTTPException(status_code=400, detail="Username already taken.")
    if await db.users.find_one({"email": email}, {"_id": 0}):
        raise HTTPException(status_code=400, detail="Email already registered.")
    
    now = datetime.now(timezone.utc).isoformat()
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    session_token = f"session_{uuid.uuid4().hex}"
    
    # Create user
    user_doc = {
        "user_id": user_id, "email": email, "username": username,
        "name": name or invite.get("ghost_name", ""), "display_name": name or invite.get("ghost_name", ""),
        "picture": "", "password_hash": hash_password(password),
        "onboarded": False, "primary_mode": "intimacy", "exposure_level": "dynamics",
        "created_at": now, "updated_at": now,
    }
    await db.users.insert_one(user_doc)
    
    # Session
    await db.user_sessions.insert_one({
        "user_id": user_id, "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": now
    })
    response.set_cookie(key="session_token", value=session_token, httponly=True,
                        secure=True, samesite="none", path="/", max_age=7*24*3600)
    
    # If birth data provided, compute profile immediately
    if birth_date:
        try:
            bt = birth_time or "12:00"
            blat = float(latitude or 0)
            blng = float(longitude or 0)
            
            # Validate inputs before computation
            is_valid, error_msg = validate_birth_data(birth_date, bt, tz, blat, blng)
            if not is_valid:
                logger.error(f"Birth data validation failed during claim: {error_msg}")
                # Still create user but don't mark as onboarded
            else:
                # Use safe wrapper for computation
                profile = safe_compute_full_profile(birth_date, bt, tz, blat, blng)
                
                # Store encrypted birth data
                birth_record = encrypt_birth_data({
                    "user_id": user_id, "birth_date": birth_date, "birth_time": bt,
                    "timezone": tz, "latitude": blat, "longitude": blng, "city": city,
                })
                await db.birth_data.update_one({"user_id": user_id}, {"$set": birth_record}, upsert=True)
                
                # Store forces, pillars, signature, chart
                forces_doc = {"user_id": user_id, **profile["forces"]["forces"], "chart_math_version": CHART_MATH_VERSION, "computed_at": now}
                await db.planetary_force_profiles.update_one({"user_id": user_id}, {"$set": forces_doc}, upsert=True)
                pillar_doc = {"user_id": user_id, **profile["pillars"], "computed_at": now}
                await db.pillar_profiles.update_one({"user_id": user_id}, {"$set": pillar_doc}, upsert=True)
                chart_meta = {"user_id": user_id, "lagna_sign": profile["chart"]["lagna_sign"],
                    "sun_sign": profile["chart"]["D1"]["Sun"]["sign"], "moon_sign": profile["chart"]["D1"]["Moon"]["sign"],
                    "chart_math_version": CHART_MATH_VERSION, "computed_at": now}
                await db.chart_metadata.update_one({"user_id": user_id}, {"$set": chart_meta}, upsert=True)
                sig_doc = {"user_id": user_id, **profile["signature"], "computed_at": now}
                await db.structural_signatures.update_one({"user_id": user_id}, {"$set": sig_doc}, upsert=True)
                
                await db.users.update_one({"user_id": user_id}, {"$set": {"onboarded": True, "city": city}})
                user_doc["onboarded"] = True
        except Exception as e:
            logger.error(f"Profile computation during claim failed: {e}", exc_info=True)
            # Don't fail the claim if profile computation fails, but log it
            # The user can complete onboarding later
    
    # Remove ghost from deck, add real user
    deck = await db.decks.find_one({"deck_id": invite["deck_id"]}, {"_id": 0})
    if deck:
        members = [m for m in deck.get("members", []) if m.get("member_id") != invite["member_id"]]
        members.append({"member_id": f"mem_{uuid.uuid4().hex[:8]}", "user_id": user_id, "role": invite.get("ghost_role", "friend"), "is_ghost": False})
        await db.decks.update_one({"deck_id": invite["deck_id"]}, {"$set": {"members": members, "updated_at": now}})
    
    await db.invites.update_one({"invite_id": invite_id}, {"$set": {"status": "claimed", "claimed_by": email, "claimed_at": now}})
    
    # Notify inviter
    await create_notification(invite["inviter_id"], "invite_claimed",
        f"{name or invite.get('ghost_name')} joined Prism",
        f"{name or invite.get('ghost_name')} claimed their profile from your compass.",
        {"user_id": user_id})
    
    # Auto-connect: create accepted connection between new user and inviter
    conn_id = f"conn_{uuid.uuid4().hex[:12]}"
    existing_conn = await db.connections.find_one({
        "$or": [
            {"from_user": invite["inviter_id"], "to_user": user_id},
            {"from_user": user_id, "to_user": invite["inviter_id"]},
        ]
    }, {"_id": 0})
    if not existing_conn:
        await db.connections.insert_one({
            "connection_id": conn_id,
            "from_user": invite["inviter_id"],
            "to_user": user_id,
            "status": "accepted",
            "created_at": now,
            "accepted_at": now,
            "message": "Connected via Prism invite"
        })
    
    return {"ok": True, "status": "claimed", "user_id": user_id, "session_token": session_token, "onboarded": user_doc.get("onboarded", False)}

@api_router.post("/invite/{invite_id}/consent")
async def consent_invite(invite_id: str):
    """Let the inviter keep the ghost profile (consent given)."""
    invite = await db.invites.find_one({"invite_id": invite_id, "status": "pending"}, {"_id": 0})
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found or already used")
    now = datetime.now(timezone.utc).isoformat()
    await db.invites.update_one({"invite_id": invite_id}, {"$set": {"status": "consented", "consented_at": now}})
    await db.consent_records.insert_one({
        "invite_id": invite_id, "ghost_name": invite.get("ghost_name"),
        "inviter_id": invite.get("inviter_id"), "scope": "basic",
        "granted_at": now,
    })
    return {"ok": True, "status": "consented"}

@api_router.post("/invite/{invite_id}/delete")
async def delete_invite(invite_id: str):
    """Delete the ghost profile entirely."""
    invite = await db.invites.find_one({"invite_id": invite_id, "status": "pending"}, {"_id": 0})
    if not invite:
        raise HTTPException(status_code=404, detail="Invite not found or already used")
    now = datetime.now(timezone.utc).isoformat()
    # Remove ghost from deck
    deck = await db.decks.find_one({"deck_id": invite["deck_id"]}, {"_id": 0})
    if deck:
        members = [m for m in deck.get("members", []) if m.get("member_id") != invite["member_id"]]
        await db.decks.update_one({"deck_id": invite["deck_id"]}, {"$set": {"members": members, "updated_at": now}})
    await db.invites.update_one({"invite_id": invite_id}, {"$set": {"status": "deleted", "deleted_at": now}})
    # Notify inviter
    await create_notification(invite["inviter_id"], "invite_deleted",
        "Profile deleted by contact",
        f"{invite.get('ghost_name', 'Someone')} requested deletion of their ghost profile.",
        {})
    return {"ok": True, "status": "deleted"}



# ─── COMPASS PHYSICS: Pairwise compatibility between deck members ───

@api_router.get("/decks/{deck_id}/physics")
async def get_deck_physics(deck_id: str, lens: str = "intimacy", user=Depends(get_current_user)):
    """Compute all pairwise compatibility + forces for compass visualization."""
    deck = await db.decks.find_one({"deck_id": deck_id, "owner_id": user["user_id"]}, {"_id": 0})
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")

    # Gather force profiles for all members (including owner)
    member_forces = {}
    member_pillars = {}
    member_meta = {}

    # Owner
    owner_f = await db.planetary_force_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    owner_p = await db.pillar_profiles.find_one({"user_id": user["user_id"]}, {"_id": 0})
    if owner_f:
        member_forces["_owner"] = {p: owner_f.get(p, 50) for p in PLANETS}
        member_pillars["_owner"] = {"intimacy": owner_p.get("intimacy_index", 50) if owner_p else 50, "friendship": owner_p.get("friendship_index", 50) if owner_p else 50, "collaboration": owner_p.get("collaboration_index", 50) if owner_p else 50}
        member_meta["_owner"] = {"display_name": user.get("display_name", user.get("name", "")), "is_ghost": False}

    for m in deck.get("members", []):
        mid = m.get("member_id")
        if m.get("is_ghost"):
            if m.get("birth_date"):
                try:
                    bt = m.get("birth_time") or "12:00"
                    blat = float(m.get("latitude") or 0)
                    blng = float(m.get("longitude") or 0)
                    btz = m.get("timezone") or "UTC"
                    gp = compute_full_profile(m["birth_date"], bt, btz, blat, blng)
                    member_forces[mid] = gp["forces"]["forces"]
                    member_pillars[mid] = {"intimacy": gp["pillars"].get("intimacy_index", 50), "friendship": gp["pillars"].get("friendship_index", 50), "collaboration": gp["pillars"].get("collaboration_index", 50)}
                except Exception:
                    continue
            member_meta[mid] = {"display_name": m.get("name", "?"), "is_ghost": True, "role": m.get("role")}
        else:
            uf = await db.planetary_force_profiles.find_one({"user_id": m.get("user_id")}, {"_id": 0})
            up = await db.pillar_profiles.find_one({"user_id": m.get("user_id")}, {"_id": 0})
            if uf:
                member_forces[mid] = {p: uf.get(p, 50) for p in PLANETS}
                member_pillars[mid] = {"intimacy": up.get("intimacy_index", 50) if up else 50, "friendship": up.get("friendship_index", 50) if up else 50, "collaboration": up.get("collaboration_index", 50) if up else 50}
            u = await db.users.find_one({"user_id": m.get("user_id")}, {"_id": 0})
            member_meta[mid] = {"display_name": u.get("display_name", u.get("name", "")) if u else "?", "is_ghost": False, "role": m.get("role")}

    # Compute all pairwise compatibility
    ids_with_forces = [k for k in member_forces.keys()]
    pairs = {}
    for i in range(len(ids_with_forces)):
        for j in range(i + 1, len(ids_with_forces)):
            a_id, b_id = ids_with_forces[i], ids_with_forces[j]
            fa = {"forces": member_forces[a_id]}
            fb = {"forces": member_forces[b_id]}
            compat = compute_full_compatibility(fa, fb, member_forces[a_id].get("Sun"), member_forces[b_id].get("Sun"))
            match_info = MATCH_TYPE_DESCRIPTIONS.get(compat["match"]["primary_match_type"], {})
            pair_key = f"{a_id}|{b_id}"
            pairs[pair_key] = {
                "attraction": round(compat["indices"]["attraction"], 1),
                "friction": round(compat["indices"]["friction"], 1),
                "stability": round(compat["indices"]["stability"], 1),
                "repair": round(compat["indices"]["repair"], 1),
                "similarity": round(compat["indices"]["structural_similarity"], 1),
                "balance": round(compat["indices"]["power_imbalance"], 1),
                "alignment": round(compat["indices"].get("alignment", 50), 1),
                "charge": round(compat["indices"].get("charge", 50), 1),
                "resilience": round(compat["indices"].get("resilience", 50), 1),
                "match_type": compat["match"]["primary_match_type"],
                "accent": match_info.get("accent", "#EAE5DD"),
            }

    # Compute positioning: distance from owner based on current lens
    pillar_key = {"intimacy": "intimacy", "friendship": "friendship", "collaboration": "collaboration"}.get(lens, "intimacy")
    positions = {}
    for mid in ids_with_forces:
        if mid == "_owner":
            continue
        pair_key_1 = f"_owner|{mid}"
        pair_key_2 = f"{mid}|_owner"
        pair = pairs.get(pair_key_1) or pairs.get(pair_key_2)
        if pair:
            # Distance = inverse of relevant score (higher compatibility = closer)
            score = (pair["attraction"] + pair["stability"] + pair["repair"]) / 3
            positions[mid] = {"distance": round(100 - score, 1), "heat": round(pair["attraction"], 1), "friction": round(pair["friction"], 1), "stability": round(pair["stability"], 1)}
        else:
            positions[mid] = {"distance": 80, "heat": 50, "friction": 50, "stability": 50}

    return {
        "members": member_meta,
        "pairs": pairs,
        "positions": positions,
        "lens": lens,
    }

# ─── ENCRYPT EXISTING BIRTH DATA (one-time migration) ───

@api_router.post("/admin/encrypt-birth-data")
async def encrypt_existing_birth_data(user=Depends(get_current_user)):
    """Admin: encrypt all unencrypted birth data records."""
    if not user.get("is_admin"):
        raise HTTPException(status_code=403, detail="Admin only")
    cursor = db.birth_data.find({"encrypted": {"$ne": True}}, {"_id": 0})
    count = 0
    async for doc in cursor:
        encrypted = encrypt_birth_data(doc)
        await db.birth_data.update_one({"user_id": doc["user_id"]}, {"$set": encrypted})
        count += 1
    return {"ok": True, "encrypted_count": count}

# ─── HEALTH ───

@api_router.get("/health")
async def health():
    return {"status": "ok", "service": "prism-api"}

@api_router.get("/version")
async def version():
    import subprocess
    try:
        commit = subprocess.check_output(
            ["git", "rev-parse", "--short", "HEAD"],
            cwd="/home/ali/.openclaw/workspace/prism",
            stderr=subprocess.DEVNULL
        ).decode().strip()
    except Exception:
        commit = "unknown"
    return {"service": "prism-api", "commit": commit}

@api_router.get("/")
async def root():
    return {"message": "Prism API v1", "status": "operational"}


# ─── ANALYTICS TRACKING ───

class AnalyticsEvent(BaseModel):
    path: str
    session_id: str
    user_id: Optional[str] = None
    referrer: Optional[str] = None

@limiter.limit("10/minute")
@api_router.get("/profile/reading")
async def get_personal_reading(request: Request, user=Depends(get_current_user)):
    """Generate (and cache) the current user's 12-section personal reading."""
    uid = user["user_id"]
    # Check cache first
    cached = await db.personal_readings.find_one({"user_id": uid}, {"_id": 0})
    if cached:
        return cached["reading"]

    # Fetch force profile + birth chart
    force_profile = await db.planetary_force_profiles.find_one({"user_id": uid}, {"_id": 0})
    if not force_profile:
        raise HTTPException(status_code=400, detail="No birth data. Complete onboarding first.")

    # Force profile stores planets at top level OR nested under 'forces'
    PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]
    raw_forces = force_profile.get("forces", {})
    if isinstance(raw_forces, dict) and any(p in raw_forces for p in PLANETS):
        forces = {p: raw_forces.get(p, 50) for p in PLANETS if p in raw_forces}
    else:
        # Planets stored at top level
        forces = {p: force_profile[p] for p in PLANETS if p in force_profile and isinstance(force_profile[p], (int, float))}

    raw_pillars = force_profile.get("pillars", {})
    pillars = raw_pillars if isinstance(raw_pillars, dict) else {}
    # Also try from user's pillar profile
    if not pillars:
        user_pillars = await db.users.find_one({"user_id": uid}, {"_id": 0, "pillars": 1})
        if user_pillars and user_pillars.get("pillars"):
            pillars = user_pillars["pillars"]
    behavioral = force_profile.get("behavioral_tendencies", {})

    # Compute attachment + signature
    closeness = pillars.get("intimacy_index", 50) if isinstance(pillars, dict) else 50
    moon_f = forces.get("Moon", 50) if isinstance(forces.get("Moon"), (int, float)) else 50
    saturn_f = forces.get("Saturn", 50) if isinstance(forces.get("Saturn"), (int, float)) else 50
    rahu_f = forces.get("Rahu", 50) if isinstance(forces.get("Rahu"), (int, float)) else 50
    ketu_f = forces.get("Ketu", 50) if isinstance(forces.get("Ketu"), (int, float)) else 50
    anxiety = moon_f * 0.55 + rahu_f * 0.25 + (100 - saturn_f) * 0.20
    avoidance = saturn_f * 0.45 + ketu_f * 0.35 + (100 - closeness) * 0.20
    if anxiety >= 65 and avoidance >= 55:
        attachment = "fearful_avoidant"
    elif anxiety >= 65:
        attachment = "anxious_leaning"
    elif avoidance >= 55:
        attachment = "avoidant_leaning"
    else:
        attachment = "secure_leaning"

    # Build behavioral tendencies if not stored
    if not behavioral:
        mars_f = forces.get("Mars", 50) if isinstance(forces.get("Mars"), (int, float)) else 50
        sun_f = forces.get("Sun", 50) if isinstance(forces.get("Sun"), (int, float)) else 50
        friend = pillars.get("friendship_index", 50) if isinstance(pillars, dict) else 50
        collab = pillars.get("collaboration_index", 50) if isinstance(pillars, dict) else 50
        behavioral = {
            "AvoidanceDrive": min(100, 0.45 * rahu_f + 0.35 * saturn_f + 0.20 * (100 - closeness)),
            "ConfrontationDrive": min(100, 0.60 * mars_f + 0.20 * sun_f + 0.20 * collab),
            "ExclusivityNeed": min(100, 0.55 * closeness + 0.25 * saturn_f + 0.20 * ketu_f),
            "StructureNeed": min(100, 0.60 * saturn_f + 0.25 * friend + 0.15 * forces.get("Jupiter", 50)),
        }

    # Structural signature (fire/earth/air/water balance)
    signature = force_profile.get("signature", {})
    if not signature or not isinstance(signature, dict):
        signature = {"fire": 35, "earth": 30, "air": 35, "water": 25}

    name = user.get("display_name") or user.get("name") or "You"
    variation = random.randint(0, 2)
    reading = _render_personal_reading(forces, pillars, behavioral, attachment, signature, name, variation=variation)

    # Cache it
    await db.personal_readings.update_one(
        {"user_id": uid},
        {"$set": {"user_id": uid, "reading": reading, "updated_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True
    )
    return reading

@api_router.delete("/profile/reading")
async def clear_reading_cache(user=Depends(get_current_user)):
    """Clear cached personal reading (forces regeneration)."""
    await db.personal_readings.delete_one({"user_id": user["user_id"]})
    return {"ok": True}


# ─── PROFILE MODES (Closeness / Friendship / Build) ──────────────────────────

PROFILE_MODES = ['closeness', 'friendship', 'build']

MODE_FIELDS = {
    'closeness': ['description', 'attachment_note', 'intimacy_pace', 'emotional_needs', 'visibility', 'photos', 'interests'],
    'friendship': ['description', 'social_battery', 'hang_frequency', 'texting_rhythm', 'humor_tone', 'group_preference', 'photos', 'interests'],
    'build': ['description', 'leadership_style', 'structure_preference', 'collaboration_type', 'decision_speed', 'feedback_style', 'photos', 'interests'],
}

@api_router.get("/profile/modes")
async def get_profile_modes(user=Depends(get_current_user)):
    """Return all 3 mode profiles + birth display info. All modes always available."""
    uid = user["user_id"]
    birth_data = await db.birth_data.find_one({"user_id": uid}, {"_id": 0})
    bd = decrypt_birth_data(birth_data) if birth_data else {}

    modes = {}
    for mt in PROFILE_MODES:
        m = await db.profile_modes.find_one({"user_id": uid, "mode_type": mt}, {"_id": 0})
        modes[mt] = m or {"mode_type": mt, "description": ""}
        modes[mt]["is_unlocked"] = True  # All modes always available

    birth_display = {
        "date": bd.get("birth_date", ""),
        "time": bd.get("birth_time", ""),
        "city": bd.get("city", ""),
    }

    return {
        "modes": modes,
        "active_mode": user.get("active_mode", "friendship"),
        "birth_display": birth_display,
        "bio": user.get("bio", ""),
        "city": user.get("city", birth_display.get("city", "")),
    }


@api_router.get("/profile/modes/{user_id}")
async def get_user_profile_modes(user_id: str, user=Depends(get_current_user)):
    """Get another user's mode profiles for the match page."""
    modes = {}
    for mt in PROFILE_MODES:
        m = await db.profile_modes.find_one({"user_id": user_id, "mode_type": mt}, {"_id": 0}) or {}
        modes[mt] = {
            "mode_type": mt,
            "description": m.get("description", ""),
            **{k: m.get(k, "") for k in MODE_FIELDS.get(mt, []) if k != "visibility"},
        }
    # Include birth display + current city for target user
    birth_data = await db.birth_data.find_one({"user_id": user_id}, {"_id": 0})
    bd = decrypt_birth_data(birth_data) if birth_data else {}
    target_user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0, "city": 1})
    birth_display = {
        "date": bd.get("birth_date", ""),
        "time": bd.get("birth_time", ""),
        "city": bd.get("city", ""),
    }
    return {"modes": modes, "birth_display": birth_display, "city": (target_user_doc or {}).get("city", "")}


@api_router.put("/profile/modes/{mode_type}")
async def update_profile_mode(mode_type: str, request: Request, user=Depends(get_current_user)):
    """Update a specific mode profile."""
    if mode_type not in PROFILE_MODES:
        raise HTTPException(status_code=400, detail="Invalid mode type")
    body = await request.json()
    allowed = MODE_FIELDS.get(mode_type, [])
    clean = {k: v for k, v in body.items() if k in allowed and (isinstance(v, (str, list)))}
    # Validate photos — must be list of strings
    if 'photos' in clean and not isinstance(clean['photos'], list):
        clean.pop('photos')
    if not clean:
        return {"status": "no-op"}
    await db.profile_modes.update_one(
        {"user_id": user["user_id"], "mode_type": mode_type},
        {"$set": {**clean, "user_id": user["user_id"], "mode_type": mode_type,
                  "updated_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True,
    )
    return {"status": "ok"}


@api_router.put("/profile/active-mode")
async def set_active_profile_mode(request: Request, user=Depends(get_current_user)):
    """Set the user's active profile mode (used in Discovery)."""
    body = await request.json()
    mode = body.get("mode")
    if mode not in PROFILE_MODES:
        raise HTTPException(status_code=400, detail="Invalid mode")
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"active_mode": mode}})
    return {"status": "ok", "active_mode": mode}



async def get_profile_chart(user=Depends(get_current_user)):
    """Return user's D1 natal chart with Jyotish interpretations."""
    uid = user["user_id"]
    birth_data = await db.birth_data.find_one({"user_id": uid}, {"_id": 0})
    if not birth_data:
        raise HTTPException(status_code=400, detail="No birth data found.")

    bd = decrypt_birth_data(birth_data)
    chart = compute_chart(bd["birth_date"], bd.get("birth_time","12:00"), bd.get("timezone","UTC"), float(bd.get("latitude",0)), float(bd.get("longitude",0)))
    d1 = chart.get("D1", {})
    lagna_sign = chart.get("lagna_sign", 1)

    SIGN_NAMES = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"]
    PLANET_LABELS_MAP = {"Sun":"Direction & Authority","Moon":"Emotional Processing","Mars":"Activation & Desire","Mercury":"Articulation & Analysis","Jupiter":"Expansion & Meaning","Venus":"Bonding & Attraction","Saturn":"Structure & Discipline","Rahu":"Intensity & Obsession","Ketu":"Detachment & Release"}
    PLANET_ORDER = ["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu"]

    fp = await db.planetary_force_profiles.find_one({"user_id": uid}, {"_id": 0})
    force_scores = {p: fp[p] for p in PLANET_ORDER if p in (fp or {})} if fp else {}

    from interpretation import _get_mechanism
    planets = []
    for planet in PLANET_ORDER:
        if planet not in d1:
            continue
        pdata = d1[planet]
        sign = pdata.get("sign", 1) or 1
        if sign < 1 or sign > 12:
            sign = (sign % 12) or 12
        house = pdata.get("house", 1) or 1
        if house < 1 or house > 12:
            house = (house % 12) or 12
        sign_name = SIGN_NAMES[sign - 1]
        planets.append({
            "planet": planet,
            "label": PLANET_LABELS_MAP.get(planet, planet),
            "sign": sign,
            "sign_name": sign_name,
            "house": house,
            "dignity": pdata.get("dignity", ""),
            "retrograde": pdata.get("retrograde", False),
            "degree": round(pdata.get("longitude", 0) % 30, 1),
            "force_score": round(force_scores.get(planet, 50), 1),
            "interpretation": _get_mechanism(planet, sign, tone="direct", lang="en"),
        })

    return {
        "lagna_sign": lagna_sign,
        "lagna_name": SIGN_NAMES[(lagna_sign - 1) % 12],
        "planets": planets,
        "has_birth_time": bool(bd.get("birth_time")),
    }
async def submit_feedback(request: Request, user=Depends(get_current_user)):
    """Submit beta feedback."""
    body = await request.json()
    now = datetime.now(timezone.utc).isoformat()
    feedback_doc = {
        "feedback_id": f"fb_{uuid.uuid4().hex[:12]}",
        "user_id": user.get("user_id"),
        "user_name": user.get("display_name") or user.get("name") or "Anonymous",
        "user_email": user.get("email", ""),
        "category": body.get("category", "general"),
        "rating": body.get("rating"),
        "message": body.get("message", "").strip(),
        "page": body.get("page", ""),
        "screenshots": body.get("screenshots", []),  # list of base64 data URLs
        "timestamp": now,
        "date": now[:10],
        "read": False,
    }
    if not feedback_doc["message"]:
        raise HTTPException(status_code=400, detail="Message is required")
    await db.feedback.insert_one(feedback_doc)
    return {"ok": True}


@api_router.delete("/admin/feedback/{feedback_id}")
async def delete_feedback(feedback_id: str, key: str = ""):
    """Delete a feedback entry. Admin only."""
    if not key or key != ANALYTICS_KEY:
        raise HTTPException(status_code=403, detail="Invalid key")
    await db.feedback.delete_one({"feedback_id": feedback_id})
    return {"ok": True}


@api_router.patch("/admin/feedback/{feedback_id}/read")
async def mark_feedback_read(feedback_id: str, key: str = ""):
    """Mark feedback as read."""
    if not key or key != ANALYTICS_KEY:
        raise HTTPException(status_code=403, detail="Invalid key")
    await db.feedback.update_one({"feedback_id": feedback_id}, {"$set": {"read": True}})
    return {"ok": True}
async def track_event(data: AnalyticsEvent, request: Request):
    """Track a page view. No auth required. IP geo-looked up async."""
    ip = request.headers.get("x-forwarded-for", request.client.host if request.client else "").split(",")[0].strip()
    now = datetime.now(timezone.utc).isoformat()
    event_doc = {
        "event_id": f"evt_{uuid.uuid4().hex[:12]}",
        "type": "pageview",
        "path": data.path,
        "session_id": data.session_id,
        "user_id": data.user_id,
        "referrer": data.referrer,
        "ip": ip,
        "country": None,
        "city": None,
        "timestamp": now,
        "date": now[:10],
    }
    # IP geolocation (non-blocking)
    try:
        import httpx
        async with httpx.AsyncClient(timeout=2.0) as client_http:
            geo = await client_http.get(f"http://ip-api.com/json/{ip}?fields=country,city,countryCode")
            if geo.status_code == 200:
                geo_data = geo.json()
                event_doc["country"] = geo_data.get("country")
                event_doc["city"] = geo_data.get("city")
                event_doc["country_code"] = geo_data.get("countryCode")
    except Exception:
        pass
    await db.analytics_events.insert_one(event_doc)
    return {"ok": True}


@api_router.get("/admin/analytics")
async def get_analytics(key: str = "", days: int = 30):
    """Analytics dashboard data. Protected by secret key."""
    if not key or key != ANALYTICS_KEY:
        raise HTTPException(status_code=403, detail="Invalid key")

    from_date = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()[:10]

    # ─ Overview counts ─
    total_users = await db.users.count_documents({"is_celebrity": {"$ne": True}})
    total_celebs = await db.users.count_documents({"is_celebrity": True})
    total_events = await db.analytics_events.count_documents({})
    online_now = await db.analytics_events.count_documents({
        "timestamp": {"$gte": (datetime.now(timezone.utc) - timedelta(minutes=5)).isoformat()}
    })

    # ─ Daily page views (last N days) ─
    pipeline_pv = [
        {"$match": {"date": {"$gte": from_date}, "type": "pageview"}},
        {"$group": {"_id": "$date", "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}}
    ]
    daily_pageviews = await db.analytics_events.aggregate(pipeline_pv).to_list(None)

    # ─ Daily new users ─
    pipeline_users = [
        {"$match": {"created_at": {"$gte": from_date}, "is_celebrity": {"$ne": True}}},
        {"$group": {"_id": {"$substr": ["$created_at", 0, 10]}, "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}}
    ]
    daily_users = await db.users.aggregate(pipeline_users).to_list(None)

    # ─ Country distribution ─
    pipeline_countries = [
        {"$match": {"country": {"$ne": None}, "type": "pageview"}},
        {"$group": {"_id": "$country", "count": {"$sum": 1}, "code": {"$first": "$country_code"}}},
        {"$sort": {"count": -1}},
        {"$limit": 10}
    ]
    countries = await db.analytics_events.aggregate(pipeline_countries).to_list(None)

    # ─ Top cities ─
    pipeline_cities = [
        {"$match": {"city": {"$ne": None}, "type": "pageview"}},
        {"$group": {"_id": "$city", "count": {"$sum": 1}, "country": {"$first": "$country"}}},
        {"$sort": {"count": -1}},
        {"$limit": 8}
    ]
    cities = await db.analytics_events.aggregate(pipeline_cities).to_list(None)

    # ─ Top pages ─
    pipeline_pages = [
        {"$match": {"type": "pageview", "date": {"$gte": from_date}}},
        {"$group": {"_id": "$path", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10}
    ]
    top_pages = await db.analytics_events.aggregate(pipeline_pages).to_list(None)

    # ─ Unique sessions ─
    pipeline_sessions = [
        {"$match": {"date": {"$gte": from_date}}},
        {"$group": {"_id": "$session_id", "pages": {"$sum": 1}}},
    ]
    sessions = await db.analytics_events.aggregate(pipeline_sessions).to_list(None)
    total_sessions = len(sessions)
    avg_pages = round(sum(s["pages"] for s in sessions) / max(total_sessions, 1), 1)

    # ─ Invite funnel ─
    total_ghosts = await db.decks.aggregate([
        {"$unwind": "$members"},
        {"$match": {"members.is_ghost": True}},
        {"$count": "total"}
    ]).to_list(None)
    total_invites_sent = await db.invites.count_documents({})
    total_invites_opened = await db.analytics_events.count_documents({"path": {"$regex": "^/invite/"}})
    total_claims = await db.users.count_documents({"onboarded": False, "password_hash": {"$exists": True}})
    total_claimed = await db.users.count_documents({
        "is_celebrity": {"$ne": True},
        "$or": [{"claimed_from_invite": True}, {"password_hash": {"$exists": True, "$ne": None}}]
    })
    ghost_count = total_ghosts[0]["total"] if total_ghosts else 0

    # ─ Language distribution ─
    pipeline_langs = [
        {"$match": {"is_celebrity": {"$ne": True}}},
        {"$group": {"_id": {"$ifNull": ["$language", "en"]}, "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    languages = await db.users.aggregate(pipeline_langs).to_list(None)

    # ─ Feedback ─
    all_feedback = await db.feedback.find({}, {"_id": 0}).sort("timestamp", -1).to_list(None)
    unread_count = sum(1 for f in all_feedback if not f.get("read"))

    return {
        "overview": {
            "total_users": total_users,
            "total_celebs": total_celebs,
            "total_sessions": total_sessions,
            "total_pageviews": total_events,
            "online_now": online_now,
            "avg_pages_per_session": avg_pages,
            "unread_feedback": unread_count,
        },
        "daily_pageviews": [{"date": d["_id"], "count": d["count"]} for d in daily_pageviews],
        "daily_users": [{"date": d["_id"], "count": d["count"]} for d in daily_users],
        "countries": [{"country": c["_id"], "code": c.get("code", ""), "count": c["count"]} for c in countries],
        "cities": [{"city": c["_id"], "country": c.get("country", ""), "count": c["count"]} for c in cities],
        "top_pages": [{"path": p["_id"], "count": p["count"]} for p in top_pages],
        "invite_funnel": {
            "ghosts_created": ghost_count,
            "invites_sent": total_invites_sent,
            "invites_opened": total_invites_opened,
            "claimed": total_claimed,
        },
        "languages": [{"lang": l["_id"] or "en", "count": l["count"]} for l in languages],
        "feedback": all_feedback,
    }


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db_check():
    """Verify MongoDB is reachable, ensure indexes, purge stale sessions."""
    try:
        await client.admin.command("ping")
        logger.info("MongoDB connection verified at startup.")
    except Exception as e:
        logger.critical(f"MongoDB unreachable at startup: {e}")
        raise RuntimeError(f"Cannot connect to MongoDB: {e}")

    # TTL index: MongoDB auto-purges expired sessions (runs ~60s interval)
    try:
        await db.user_sessions.create_index(
            "expires_at",
            expireAfterSeconds=0,
            name="session_ttl"
        )
        logger.info("Session TTL index ensured.")
    except Exception as e:
        logger.warning(f"Session TTL index skipped: {e}")

    # Immediate sweep: delete already-expired sessions on startup
    try:
        from datetime import datetime, timezone
        result = await db.user_sessions.delete_many(
            {"expires_at": {"$lt": datetime.now(timezone.utc).isoformat()}}
        )
        if result.deleted_count:
            logger.info(f"Purged {result.deleted_count} expired sessions at startup.")
    except Exception as e:
        logger.warning(f"Session sweep failed: {e}")

    # TTL index for password reset tokens (auto-expire after 1 hour)
    try:
        await db.password_resets.create_index(
            "expires_at",
            expireAfterSeconds=0,
            name="password_reset_ttl"
        )
        logger.info("Password reset TTL index ensured.")
    except Exception as e:
        logger.warning(f"Password reset TTL index skipped: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    """Graceful shutdown: close DB connections, log shutdown."""
    logger.info("Shutting down PRISM server...")
    try:
        client.close()
        logger.info("MongoDB connection closed gracefully.")
    except Exception as e:
        logger.error(f"Error closing MongoDB connection: {e}")
    logger.info("PRISM server shutdown complete.")

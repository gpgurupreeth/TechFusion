"""
Authentication routes — signup, login, logout, and session check.
JWT is stored in an httpOnly cookie (same approach as the Express backend).
"""

import re
import bcrypt
import jwt
from datetime import datetime, timezone
from fastapi import APIRouter, Response, Depends, HTTPException
from models.user import UserCreate, UserLogin
from middleware.auth import get_current_user
from config import JWT_SECRET, JWT_EXPIRY_DELTA, ENVIRONMENT
from database import get_db

router = APIRouter(prefix="/api/auth", tags=["auth"])

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def generate_token(user_id: str, email: str) -> str:
    """Create a signed JWT with the user id and email."""
    payload = {
        "id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + JWT_EXPIRY_DELTA,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def set_token_cookie(response: Response, token: str):
    """Set the httpOnly JWT cookie (7-day expiry, same-site lax)."""
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        secure=ENVIRONMENT == "production",
        samesite="lax",
        max_age=int(JWT_EXPIRY_DELTA.total_seconds()),
        path="/",
    )


# ---------------------------------------------------------------------------
# POST /api/auth/signup
# ---------------------------------------------------------------------------

@router.post("/signup")
async def signup(body: UserCreate, response: Response):
    # Validate name
    name = body.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Name is required")

    # Validate email
    email = body.email.strip().lower()
    if not EMAIL_REGEX.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email")

    # Validate password
    password = body.password
    if len(password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
    if not re.search(r"[a-zA-Z]", password):
        raise HTTPException(status_code=400, detail="Password must contain at least one letter")
    if not re.search(r"\d", password):
        raise HTTPException(status_code=400, detail="Password must contain at least one number")

    db = get_db()
    if db is None:
        raise HTTPException(status_code=503, detail="Database not connected")

    # Check for existing user
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Hash password and create user
    hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(12)).decode("utf-8")
    now = datetime.now(timezone.utc)
    result = await db.users.insert_one({
        "name": name,
        "email": email,
        "password": hashed,
        "createdAt": now,
        "updatedAt": now,
    })

    user_id = str(result.inserted_id)
    token = generate_token(user_id, email)
    set_token_cookie(response, token)

    return {"user": {"id": user_id, "name": name, "email": email}}


# ---------------------------------------------------------------------------
# POST /api/auth/login
# ---------------------------------------------------------------------------

@router.post("/login")
async def login(body: UserLogin, response: Response):
    email = body.email.strip().lower()
    password = body.password

    db = get_db()
    if db is None:
        raise HTTPException(status_code=503, detail="Database not connected")

    user = await db.users.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Compare password
    stored_hash = user["password"].encode("utf-8")
    if not bcrypt.checkpw(password.encode("utf-8"), stored_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user_id = str(user["_id"])
    token = generate_token(user_id, user["email"])
    set_token_cookie(response, token)

    return {"user": {"id": user_id, "name": user["name"], "email": user["email"]}}


# ---------------------------------------------------------------------------
# POST /api/auth/logout
# ---------------------------------------------------------------------------

@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("token", path="/")
    return {"message": "Logged out"}


# ---------------------------------------------------------------------------
# GET /api/auth/me
# ---------------------------------------------------------------------------

@router.get("/me")
async def me(user: dict = Depends(get_current_user)):
    return {"user": {"id": str(user["_id"]), "name": user["name"], "email": user["email"]}}

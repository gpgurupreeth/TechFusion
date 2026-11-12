"""
LLM settings routes — lets each user save their own API key and provider.
Keys are encrypted at rest and never returned in API responses.
"""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from models.user import LLMSettingsUpdate
from middleware.auth import get_current_user
from services.encryption import encrypt_key
from services.llm import validate_llm_key
from config import PROVIDER_CONFIGS
from database import get_db

router = APIRouter(prefix="/api/user", tags=["settings"])


# ---------------------------------------------------------------------------
# GET /api/user/llm-settings
# ---------------------------------------------------------------------------

@router.get("/llm-settings")
async def get_llm_settings(user: dict = Depends(get_current_user)):
    """Return the user's provider and model. Never returns the actual key."""
    return {
        "provider": user.get("llm_provider"),
        "model": user.get("llm_model"),
        "has_key": bool(user.get("llm_api_key")),
    }


# ---------------------------------------------------------------------------
# POST /api/user/llm-settings
# ---------------------------------------------------------------------------

@router.post("/llm-settings")
async def save_llm_settings(body: LLMSettingsUpdate, user: dict = Depends(get_current_user)):
    """Validate and save the user's LLM provider settings."""
    provider = body.provider

    # Mock mode — no key needed
    if provider == "mock":
        db = get_db()
        await db.users.update_one(
            {"_id": user["_id"]},
            {"$set": {
                "llm_provider": "mock",
                "llm_api_key": None,
                "llm_model": None,
                "updatedAt": datetime.now(timezone.utc),
            }},
        )
        return {"success": True, "message": "Mock mode enabled"}

    # Validate provider
    if provider not in PROVIDER_CONFIGS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid provider. Choose from: {', '.join(PROVIDER_CONFIGS.keys())}",
        )

    api_key = body.api_key.strip()
    if not api_key:
        raise HTTPException(status_code=400, detail="API key is required")

    # Resolve model (use provided or default for this provider)
    model = body.model or PROVIDER_CONFIGS[provider]["default_model"]

    # Validate the key with a minimal test call
    is_valid, message = await validate_llm_key(provider, api_key, model)
    if not is_valid:
        raise HTTPException(status_code=400, detail=message)

    # Encrypt and save
    encrypted = encrypt_key(api_key)
    db = get_db()
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "llm_provider": provider,
            "llm_api_key": encrypted,
            "llm_model": model,
            "updatedAt": datetime.now(timezone.utc),
        }},
    )

    return {"success": True, "message": message}


# ---------------------------------------------------------------------------
# DELETE /api/user/llm-settings
# ---------------------------------------------------------------------------

@router.delete("/llm-settings")
async def delete_llm_settings(user: dict = Depends(get_current_user)):
    """Clear the user's LLM provider settings."""
    db = get_db()
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "llm_provider": None,
            "llm_api_key": None,
            "llm_model": None,
            "updatedAt": datetime.now(timezone.utc),
        }},
    )
    return {"success": True, "message": "LLM settings cleared"}

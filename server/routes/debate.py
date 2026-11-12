"""
Debate routes — create, list, view, and stream debates via SSE.
All routes require authentication and enforce per-user ownership.
"""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from bson import ObjectId
from models.debate import DebateCreate, debate_to_dict
from middleware.auth import get_current_user
from services.debate_engine import run_debate_stream
from database import get_db

router = APIRouter(tags=["debate"])


# ---------------------------------------------------------------------------
# POST /api/debate — create a new debate
# ---------------------------------------------------------------------------

@router.post("/api/debate")
async def create_debate(body: DebateCreate, user: dict = Depends(get_current_user)):
    db = get_db()
    if db is None:
        raise HTTPException(status_code=503, detail="Database not connected")

    try:
        result = await db.debates.insert_one({
            "question": body.question,
            "status": "pending",
            "agent_opinions": [],
            "cross_exam_rounds": [],
            "final_verdict": None,
            "confidence_scores": {},
            "user": user["_id"],
            "created_at": datetime.now(timezone.utc),
            "completed_at": None,
        })
        return {"debate_id": str(result.inserted_id)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create debate: {str(e)}")


# ---------------------------------------------------------------------------
# GET /api/debate/history — list all debates for the authenticated user
# (MUST be before :id route to avoid "history" matching as a debate_id)
# ---------------------------------------------------------------------------

@router.get("/api/debate/history")
async def get_debate_history(user: dict = Depends(get_current_user)):
    db = get_db()
    if db is None:
        raise HTTPException(status_code=503, detail="Database not connected")

    cursor = db.debates.find({"user": user["_id"]}).sort("created_at", -1)
    debates = await cursor.to_list(length=100)
    return [debate_to_dict(d) for d in debates]


# ---------------------------------------------------------------------------
# GET /api/debate/{debate_id} — get debate metadata
# ---------------------------------------------------------------------------

@router.get("/api/debate/{debate_id}")
async def get_debate(debate_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    if db is None:
        raise HTTPException(status_code=503, detail="Database not connected")

    try:
        debate = await db.debates.find_one({"_id": ObjectId(debate_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Debate not found")

    if not debate:
        raise HTTPException(status_code=404, detail="Debate not found")

    # Ownership check
    if debate.get("user") != user["_id"]:
        raise HTTPException(status_code=403, detail="Access denied")

    return {"question": debate["question"]}


# ---------------------------------------------------------------------------
# GET /api/debate/{debate_id}/stream — SSE debate stream
# ---------------------------------------------------------------------------

@router.get("/api/debate/{debate_id}/stream")
async def stream_debate(debate_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    if db is None:
        raise HTTPException(status_code=503, detail="Database not connected")

    try:
        debate = await db.debates.find_one({"_id": ObjectId(debate_id)})
    except Exception:
        raise HTTPException(status_code=404, detail="Debate not found")

    if not debate:
        raise HTTPException(status_code=404, detail="Debate not found")

    # Ownership check
    if debate.get("user") != user["_id"]:
        raise HTTPException(status_code=403, detail="Access denied")

    return StreamingResponse(
        run_debate_stream(debate_id, db),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )

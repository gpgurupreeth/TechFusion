"""
Pydantic models for debate-related request/response bodies.
"""

from pydantic import BaseModel
from typing import Optional


class DebateCreate(BaseModel):
    question: str


class AgentOpinion(BaseModel):
    agent: str
    stance: str  # "for" | "against" | "neutral"
    summary: str = ""
    arguments: list[str] = []
    confidence: int = 70
    influenced_by: list[str] = []


def debate_to_dict(doc: dict) -> dict:
    """Convert a MongoDB debate document to the frontend-expected JSON format."""
    created = doc.get("created_at")
    completed = doc.get("completed_at")
    return {
        "id": str(doc["_id"]),
        "question": doc.get("question", ""),
        "status": doc.get("status", "pending"),
        "agent_opinions": doc.get("agent_opinions", []),
        "cross_exam_rounds": doc.get("cross_exam_rounds", []),
        "final_verdict": doc.get("final_verdict"),
        "confidence_scores": doc.get("confidence_scores", {}),
        "created_at": created.isoformat() if hasattr(created, "isoformat") else str(created) if created else None,
        "completed_at": completed.isoformat() if hasattr(completed, "isoformat") else str(completed) if completed else None,
    }

"""
Pydantic models for user-related request/response bodies.
Constraints are validated manually in route handlers to match the
original Express error messages exactly.
"""

from pydantic import BaseModel
from typing import Optional


class UserCreate(BaseModel):
    name: str
    email: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: str
    name: str
    email: str


class LLMSettingsUpdate(BaseModel):
    """Request body for saving/updating LLM provider settings."""
    provider: str  # "openrouter" | "groq" | "gemini" | "mock"
    api_key: str = ""
    model: Optional[str] = None


class LLMSettingsResponse(BaseModel):
    """Response body for GET LLM settings — never includes the actual key."""
    provider: Optional[str] = None
    model: Optional[str] = None
    has_key: bool = False

"""
Application configuration — loads environment variables from the project root .env
and exposes them as module-level constants.
"""

import os
import re
from pathlib import Path
from datetime import timedelta
from dotenv import load_dotenv

# Load .env from project root (one level up from server/) — local dev only.
# In Docker, env vars are injected directly via docker-compose env_file / environment,
# so this is a no-op there (file won't exist). Both paths work correctly.
load_dotenv(Path(__file__).parent.parent / ".env", override=False)
load_dotenv(Path(__file__).parent / ".env", override=False)

# --- Server ---
PORT = int(os.getenv("PORT", "8000"))
ENVIRONMENT = os.getenv("NODE_ENV", "development")

# --- MongoDB ---
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/ai-parliament")

# --- JWT ---
JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret-change-in-production")
JWT_EXPIRES_IN = os.getenv("JWT_EXPIRES_IN", "7d")

# --- Encryption (for user API keys at rest) ---
APP_ENCRYPTION_KEY = os.getenv("APP_ENCRYPTION_KEY", "")

# --- Provider defaults (URLs, default models, extra headers) ---
PROVIDER_CONFIGS = {
    "openrouter": {
        "url": "https://openrouter.ai/api/v1/chat/completions",
        "default_model": "nvidia/nemotron-3.5-content-safety:free",
        "name": "OpenRouter",
        "extra_headers": {
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "AI Parliament",
        },
    },
    "groq": {
        "url": "https://api.groq.com/openai/v1/chat/completions",
        "default_model": "llama-3.3-70b-versatile",
        "name": "Groq",
        "extra_headers": {},
    },
    "gemini": {
        "url": "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        "default_model": "gemini-2.0-flash",
        "name": "Google Gemini",
        "extra_headers": {},
    },
}


def parse_jwt_expiry(expiry_str: str) -> timedelta:
    """Parse JWT expiry strings like '7d', '24h', '30m' into timedelta."""
    match = re.match(r"(\d+)([smhdw])", expiry_str)
    if not match:
        return timedelta(days=7)
    num = int(match.group(1))
    unit = match.group(2)
    multipliers = {"s": 1, "m": 60, "h": 3600, "d": 86400, "w": 604800}
    return timedelta(seconds=num * multipliers.get(unit, 86400))


JWT_EXPIRY_DELTA = parse_jwt_expiry(JWT_EXPIRES_IN)

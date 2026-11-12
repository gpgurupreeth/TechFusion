"""
MongoDB connection management using Motor (async driver).
"""

from motor.motor_asyncio import AsyncIOMotorClient
from config import MONGO_URI

client: AsyncIOMotorClient | None = None
db = None
_db_healthy: bool = False


async def connect_db():
    """Connect to MongoDB on application startup."""
    global client, db, _db_healthy
    client = AsyncIOMotorClient(
        MONGO_URI,
        serverSelectionTimeoutMS=5000,  # fail fast — don't hang for 30 s
    )
    db = client.get_default_database("ai-parliament")
    try:
        await client.admin.command("ping")
        _db_healthy = True
        print(f"[DB] Connected to MongoDB: {MONGO_URI}")
    except Exception as e:
        _db_healthy = False
        print(f"[ERROR] MongoDB connection failed: {e}")
        print("[WARN] Starting without database -- data will not persist")


async def close_db():
    """Close the MongoDB connection on application shutdown."""
    global client, _db_healthy
    if client:
        client.close()
    _db_healthy = False


def get_db():
    """Return the database instance (set during startup)."""
    return db


def is_db_healthy() -> bool:
    """Return True if MongoDB was reachable at startup."""
    return _db_healthy

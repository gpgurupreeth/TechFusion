"""
AI Parliament — FastAPI backend entry point.
Run with:  uvicorn main:app --reload --port 8000
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from config import PORT
from database import connect_db, close_db, is_db_healthy
from routes.auth import router as auth_router
from routes.settings import router as settings_router
from routes.debate import router as debate_router


# ---------------------------------------------------------------------------
# Lifespan — connect/disconnect MongoDB
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


import os

# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

app = FastAPI(title="AI Parliament API", version="1.0.0", lifespan=lifespan)

# CORS — in production traffic arrives via nginx on the same origin,
# so the frontend never makes cross-origin requests. We still keep a
# permissive list for local dev (Vite proxy also handles it, but just in case).
_CORS_ORIGINS = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:3000,http://localhost:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Custom exception handlers — match the Express error format { "error": "..." }
# The frontend reads err.response.data.error, not err.response.data.detail
# ---------------------------------------------------------------------------

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail},
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    # Extract the first error message for a cleaner response
    if exc.errors():
        msg = exc.errors()[0].get("msg", "Validation error")
    else:
        msg = "Validation error"
    return JSONResponse(
        status_code=422,
        content={"error": msg},
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

app.include_router(auth_router)
app.include_router(settings_router)
app.include_router(debate_router)


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------

@app.get("/api/health")
async def health():
    db_ok = is_db_healthy()
    if not db_ok:
        return JSONResponse(
            status_code=503,
            content={"status": "degraded", "db": "unreachable"},
        )
    return {"status": "ok", "db": "connected"}


# ---------------------------------------------------------------------------
# Entrypoint
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)

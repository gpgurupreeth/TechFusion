# syntax=docker/dockerfile:1.7
# ─── Backend Dockerfile ────────────────────────────────────────────
# python:3.13-slim (not alpine) — manylinux wheels for cryptography
# and bcrypt work here; alpine would force a Rust/C compile (~10 min).
# ───────────────────────────────────────────────────────────────────

FROM python:3.13-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1
# Note: PIP_NO_CACHE_DIR is intentionally NOT set so the
# --mount=type=cache below actually works across builds.

WORKDIR /app

# Layer 1 — dependencies (only re-runs when requirements.txt changes)
COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install -r requirements.txt

# Layer 2 — application code
COPY . .

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

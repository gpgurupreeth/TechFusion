#!/usr/bin/env bash
# =============================================================================
# AI Parliament — macOS / Linux Setup Script
# Run once after cloning from GitHub:  bash setup.sh
# =============================================================================

set -e

echo ""
echo "========================================"
echo "  AI Parliament — Project Setup"
echo "========================================"
echo ""

# 1. Check Python
echo "[1/5] Checking Python..."
if ! command -v python3 &>/dev/null; then
    echo "ERROR: python3 not found. Install Python 3.13+ from https://python.org"
    exit 1
fi
echo "      Found: $(python3 --version)"

# 2. Create virtual environment
echo "[2/5] Creating Python virtual environment..."
if [ -d "venv" ]; then
    echo "      venv already exists, skipping."
else
    python3 -m venv venv
    echo "      Created venv/"
fi

# 3. Install Python dependencies
echo "[3/5] Installing Python dependencies..."
./venv/bin/pip install -r server/requirements.txt --quiet
echo "      Done."

# 4. Install Node dependencies
echo "[4/5] Installing Node.js dependencies..."
if ! command -v node &>/dev/null; then
    echo "ERROR: node not found. Install Node 20+ from https://nodejs.org"
    exit 1
fi
npm install --silent
echo "      Done."

# 5. Set up .env
echo "[5/5] Setting up environment file..."
if [ -f ".env" ]; then
    echo "      .env already exists, skipping."
else
    cp .env.example .env
    echo "      Created .env from .env.example"

    # Auto-generate Fernet key
    FERNET_KEY=$(./venv/bin/python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())")
    sed -i.bak "s|your-fernet-encryption-key-here|$FERNET_KEY|" .env && rm -f .env.bak
    echo "      Auto-generated APP_ENCRYPTION_KEY"

    echo ""
    echo "ACTION REQUIRED: Open .env and set JWT_SECRET to a random string."
fi

echo ""
echo "========================================"
echo "  Setup complete!"
echo "========================================"
echo ""
echo "To run with Docker (recommended):"
echo "  docker compose up --build"
echo ""
echo "To run locally (dev mode):"
echo "  Terminal 1 — Backend:"
echo "    source venv/bin/activate"
echo "    cd server"
echo "    uvicorn main:app --reload --port 8000"
echo ""
echo "  Terminal 2 — Frontend:"
echo "    npm run dev"
echo ""

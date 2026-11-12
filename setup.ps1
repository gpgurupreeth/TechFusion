# =============================================================================
# AI Parliament - Windows Setup Script (PowerShell)
# Run once after cloning from GitHub:  .\setup.ps1
# =============================================================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  AI Parliament - Project Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check Python
Write-Host "[1/5] Checking Python..." -ForegroundColor Yellow
$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "ERROR: Python not found. Install Python 3.13+ from https://python.org" -ForegroundColor Red
    exit 1
}
$pyVersion = python --version
Write-Host "      Found: $pyVersion" -ForegroundColor Green

# 2. Create virtual environment
Write-Host "[2/5] Creating Python virtual environment..." -ForegroundColor Yellow
if (Test-Path "venv") {
    Write-Host "      venv already exists, skipping." -ForegroundColor Gray
} else {
    python -m venv venv
    Write-Host "      Created venv/" -ForegroundColor Green
}

# 3. Install Python dependencies
Write-Host "[3/5] Installing Python dependencies..." -ForegroundColor Yellow
& .\venv\Scripts\pip.exe install -r server\requirements.txt --quiet
Write-Host "      Done." -ForegroundColor Green

# 4. Install Node dependencies
Write-Host "[4/5] Installing Node.js dependencies..." -ForegroundColor Yellow
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Host "ERROR: Node.js not found. Install Node 20+ from https://nodejs.org" -ForegroundColor Red
    exit 1
}
npm install --silent
Write-Host "      Done." -ForegroundColor Green

# 5. Set up .env
Write-Host "[5/5] Setting up environment file..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Write-Host "      .env already exists, skipping." -ForegroundColor Gray
} else {
    Copy-Item ".env.example" ".env"
    Write-Host "      Created .env from .env.example" -ForegroundColor Green

    $fernetKey = & .\venv\Scripts\python.exe -c 'from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())'
    (Get-Content .env) -replace "your-fernet-encryption-key-here", $fernetKey | Set-Content .env
    Write-Host "      Auto-generated APP_ENCRYPTION_KEY" -ForegroundColor Green

    Write-Host ""
    Write-Host "ACTION REQUIRED: Open .env and set JWT_SECRET to a random string." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Run with Docker (recommended):" -ForegroundColor White
Write-Host "  docker compose up --build" -ForegroundColor Cyan
Write-Host ""
Write-Host "Run locally (dev mode):" -ForegroundColor White
Write-Host "  Terminal 1 - Backend:" -ForegroundColor White
Write-Host "    .\venv\Scripts\Activate.ps1" -ForegroundColor Cyan
Write-Host "    cd server" -ForegroundColor Cyan
Write-Host "    uvicorn main:app --reload --port 8000" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Terminal 2 - Frontend:" -ForegroundColor White
Write-Host "    npm run dev" -ForegroundColor Cyan
Write-Host ""

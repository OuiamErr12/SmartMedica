# Script de demarrage global pour SmartMedica on Windows (ASCII ONLY to prevent PS encoding bugs)
Clear-Host
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "   STARTING ALL SERVICES - SMARTMEDICA   " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Demarrer le serveur MCP (Port 8001)
Write-Host "[1/3] Starting MCP Server (Port 8001)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command ""cd mcp_server; .venv\Scripts\python.exe server.py""" -WindowStyle Normal

# 2. Demarrer le Backend FastAPI (Port 8000)
Write-Host "[2/3] Starting FastAPI Backend (Port 8000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command ""cd backend; .venv\Scripts\python.exe -m uvicorn app.api:app --host 0.0.0.0 --port 8000 --reload""" -WindowStyle Normal

# 3. Demarrer le Frontend React (Port 5173)
Write-Host "[3/3] Starting React Frontend (Port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command ""cd frontend; npm run dev""" -WindowStyle Normal

Write-Host "=========================================" -ForegroundColor Green
Write-Host "ALL SERVICES HAVE BEEN LAUNCHED!" -ForegroundColor Green
Write-Host "Open your browser at: http://localhost:5173" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green

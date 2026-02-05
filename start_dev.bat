@echo off
echo Starting Skin Analyzer LINE OA System...

:: 1. Start Backend
start "Backend API (Port 8000)" cmd /k "call .venv\Scripts\activate && cd backend && python -m uvicorn src.main:app --reload --port 8000"

:: 2. Start Frontend
start "Frontend (Vite)" cmd /k "cd frontend && npm run dev"

:: 3. Start Ngrok Tunnel
:: Waiting 5 seconds to ensure backend is ready
timeout /t 5
start "Ngrok Tunnel" cmd /k "call .venv\Scripts\activate && cd backend && python run_tunnel.py"

echo ========================================================
echo All services are starting in new windows.
echo Please check the "Ngrok Tunnel" window for the Public URL.
echo ========================================================
pause

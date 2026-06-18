@echo off
echo ==============================
echo  MediCare Clinic Management
echo ==============================
echo.

echo Starting Backend (FastAPI) on port 8000...
cd /d "%~dp0backend"
start "MediCare Backend" cmd /k "python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo Starting Frontend (React) on port 5173...
cd /d "%~dp0frontend"
start "MediCare Frontend" cmd /k "npx vite --host"

echo.
echo ==============================
echo  Backend:  http://localhost:8000
echo  Frontend: http://localhost:5173
echo  API Docs: http://localhost:8000/docs
echo ==============================
echo.
echo Login: admin / admin123
echo.
pause

@echo off
cd /d "%~dp0"
if not exist .env copy .env.example .env
if not exist .venv\Scripts\python.exe (
  py -3.12 -m venv .venv || goto fail
)
.venv\Scripts\python.exe -m pip install -r requirements.txt || goto fail
echo Open http://localhost:8000 in your browser when startup completes.
.venv\Scripts\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8000 --no-access-log
:fail
pause

@echo off
echo Starting Travel Planner 2.0 Frontend...
echo.
cd frontend
echo Installing dependencies...
call npm install
echo.
echo Starting frontend development server...
call npm start
pause

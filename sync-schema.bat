@echo off
echo ======================================================
echo    Udyam Sandhi - Schema Sync after Feature Update
echo ======================================================
echo.
echo [1/3] Stopping any conflicting node processes...
taskkill /F /IM node.exe /T > nul 2>&1
timeout /t 2 /nobreak > nul

echo [2/3] Running Prisma db push (syncs new schema to DB)...
call npx prisma db push --skip-generate
if %errorlevel% EQU 0 (
    echo       [OK] Schema synced.
) else (
    echo       [WARN] db push failed - ensure PostgreSQL is running on port 5432
)

echo [3/3] Regenerating Prisma Client with new types...
call npx prisma generate
if %errorlevel% EQU 0 (
    echo       [OK] Prisma client regenerated.
) else (
    echo       [ERROR] Generate failed.
)

echo.
echo ======================================================
echo  Done. Now run: run.bat dev
echo  to start the development server.
echo ======================================================
pause

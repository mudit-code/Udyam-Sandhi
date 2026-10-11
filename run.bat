@echo off
setlocal enabledelayedexpansion

title Udyam Sandhi - Project Launcher

cd /d "%~dp0"

if /i "%~1"=="help" goto :help
if /i "%~1"=="--help" goto :help
if /i "%~1"=="-h" goto :help
if /i "%~1"=="dev" goto :dev_only
if /i "%~1"=="build" goto :build_app
if /i "%~1"=="prod" goto :start_prod
if /i "%~1"=="start" goto :start_prod
if /i "%~1"=="db" goto :start_db
if /i "%~1"=="push" goto :push_schema
if /i "%~1"=="seed" goto :seed_database
if /i "%~1"=="install" goto :install_dependencies
if /i "%~1"=="clean" goto :clean_cache

:main_flow
echo ======================================================================
echo                  UDYAM SANDHI - PROJECT LAUNCHER
echo     Bridging Emerging Innovators with Government Scale [SIH_26136]
echo ======================================================================
echo.

:: Step 1: Check Node.js
echo [1/6] Checking Node.js runtime...
where node >nul 2>nul
if !errorlevel! NEQ 0 (
    echo [ERROR] Node.js is not found in your system PATH!
    echo         Please download and install Node.js [v20 or higher] from:
    echo         https://nodejs.org/
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node -v 2^>nul') do set "NODE_VERSION=%%v"
echo       [OK] Node.js found: !NODE_VERSION!

:: Step 2: Check npm
where npm >nul 2>nul
if !errorlevel! NEQ 0 (
    echo [ERROR] npm is not found in your system PATH!
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('npm -v 2^>nul') do set "NPM_VERSION=%%v"
echo       [OK] npm found: !NPM_VERSION!

:: Step 3: Check Environment Variables (.env)
echo.
echo [2/6] Checking environment configuration [.env]...
if not exist ".env" (
    if exist ".env.example" (
        echo       - No .env found. Copying .env.example to .env...
        copy ".env.example" ".env" >nul
        echo       [OK] .env file created successfully.
    ) else (
        echo       - Creating default .env configuration...
        echo DATABASE_URL="postgresql://postgres:password@localhost:5432/udyamsandhi?schema=public" > .env
        echo       [OK] Default .env created.
    )
) else (
    echo       [OK] .env file is present.
)

:: Step 4: Check Dependencies (node_modules)
echo.
echo [3/6] Checking project dependencies...
if not exist "node_modules\" (
    echo       - node_modules folder missing. Running 'npm install'...
    echo         [This may take 1-2 minutes on initial setup]
    echo.
    call npm install
    if !errorlevel! NEQ 0 (
        echo.
        echo [ERROR] 'npm install' failed. Please check your network and npm logs.
        echo.
        pause
        exit /b 1
    )
    echo.
    echo       [OK] Dependencies installed successfully.
) else (
    echo       [OK] Dependencies already installed [node_modules present].
)

:: Step 5: Check Database (Docker PostgreSQL)
echo.
echo [4/6] Checking PostgreSQL database service...
where docker >nul 2>nul
if !errorlevel! EQU 0 (
    docker info >nul 2>nul
    if !errorlevel! EQU 0 (
        echo       - Docker is active. Starting database container via docker compose...
        docker compose up -d >nul 2>nul
        if !errorlevel! EQU 0 (
            echo       [OK] PostgreSQL database container is ready.
        ) else (
            echo       - Note: 'docker compose up' encountered an issue. Using existing PostgreSQL instance.
        )
    ) else (
        echo       - Docker is installed but daemon is not running.
        echo         Make sure Docker Desktop or local PostgreSQL is running on port 5432.
    )
) else (
    echo       - Docker not found in PATH.
    echo         Ensure a local PostgreSQL server is running on port 5432
    echo         [matching DATABASE_URL in your .env file].
)

:: Step 6: Generate Prisma Client & Sync Database
echo.
echo [5/6] Generating Prisma Client...
call npx prisma generate
if !errorlevel! NEQ 0 (
    echo       - [Notice] Prisma generate reported a warning.
) else (
    echo       [OK] Prisma Client generated successfully.
)

echo.
echo [6/6] Synchronizing Database Schema and Seed Data...
call npx prisma db push --skip-generate
if !errorlevel! EQU 0 (
    echo       [OK] Database schema synced.
    echo       - Checking / seeding initial demo roles and accounts...
    call npx prisma db seed
    if !errorlevel! EQU 0 (
        echo       [OK] Seed data ready.
    ) else (
        echo       - [Notice] Seed script completed or data already seeded.
    )
) else (
    echo.
    echo       ------------------------------------------------------------------
    echo       [NOTE] Could not connect to PostgreSQL on localhost:5432.
    echo       The Next.js web application will still start, but pages requiring
    echo       database access will require PostgreSQL to be started:
    echo         1. Start Docker Desktop and run: docker compose up -d OR
    echo         2. Start local PostgreSQL service and update .env if needed.
    echo       ------------------------------------------------------------------
)

:: Launch Server & Browser
echo.
echo ======================================================================
echo    Starting Development Server at: http://localhost:3000
echo ======================================================================
echo.
echo  Pre-configured Demo Accounts [Instant Login]:
echo    - Department Admin:    admin@gov.in
echo    - Challenge Owner:     owner@gov.in
echo    - Pilot Manager:       pilot@gov.in
echo    - Procurement Officer: procurement@gov.in
echo    - Startup Innovator:   startup@example.com
echo.
echo  Press Ctrl+C at any time in this window to stop the server.
echo ======================================================================
echo.

:: Open default browser to localhost:3000
start "" "http://localhost:3000"

:: Start Next.js development server
call npm run dev

if !errorlevel! NEQ 0 (
    echo.
    echo [ERROR] The development server stopped with an error code.
    pause
)
goto :eof

:: ========================================================================
:: Subcommands
:: ========================================================================

:dev_only
echo [*] Starting Next.js development server...
start "" "http://localhost:3000"
call npm run dev
goto :eof

:build_app
echo [*] Building production bundle...
call npm run build
pause
goto :eof

:start_prod
echo [*] Starting production server at http://localhost:3000...
start "" "http://localhost:3000"
call npm run start
pause
goto :eof

:start_db
echo [*] Starting PostgreSQL container via Docker Compose...
docker compose up -d
pause
goto :eof

:push_schema
echo [*] Pushing Prisma schema to database...
call npx prisma db push
pause
goto :eof

:seed_database
echo [*] Seeding database with initial roles and users...
call npx prisma db seed
pause
goto :eof

:install_dependencies
echo [*] Installing dependencies with npm...
call npm install
pause
goto :eof

:clean_cache
echo [*] Cleaning Next.js build cache and temporary files...
if exist ".next" (
    rmdir /s /q ".next"
    echo   - Removed .next directory
)
echo [OK] Cache cleaned.
pause
goto :eof

:help
echo.
echo Udyam Sandhi - Command Line Options:
echo.
echo   run.bat              Full automatic startup [checks, DB, Prisma, npm dev]
echo   run.bat dev          Quick-start Next.js dev server directly
echo   run.bat build        Build production Next.js bundle
echo   run.bat prod / start Run production server [npm run start]
echo   run.bat db           Start Docker Compose PostgreSQL container
echo   run.bat push         Push Prisma schema to PostgreSQL
echo   run.bat seed         Seed database with demo personas and departments
echo   run.bat install      Run npm install
echo   run.bat clean        Remove .next build cache
echo   run.bat help         Display this help message
echo.
pause
goto :eof

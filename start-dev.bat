@echo off
echo ============================================
echo   BikeStore - Entorno de Desarrollo Docker
echo ============================================
echo.
echo Iniciando contenedores en modo desarrollo...
echo.

REM Verificar si Docker Desktop está corriendo
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker Desktop no está corriendo.
    echo Por favor abre Docker Desktop primero.
    pause
    exit /b 1
)

REM Crear archivo .env para Docker si no existe
if not exist .env (
    echo Creando archivo .env de ejemplo...
    copy .env.example .env >nul
)

docker-compose -f docker-compose.dev.yml up --build

echo.
echo Para detener los contenedores, presiona Ctrl+C
echo Luego ejecuta: docker-compose -f docker-compose.dev.yml down
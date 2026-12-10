@echo off
echo ============================================
echo   Deteniendo contenedores de desarrollo
echo ============================================
echo.

docker-compose -f docker-compose.dev.yml down

echo.
echo Contenedores detenidos.
echo Para reiniciar: start-dev.bat
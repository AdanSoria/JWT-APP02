@echo off
REM ============================================================
REM  JWT-APP02 — Script de ejecución Newman
REM  Prerrequisito: backend corriendo en http://localhost:4000
REM ============================================================

set COLLECTION=tests\postman\JWT-APP02.postman_collection.json
set ENVIRONMENT=tests\postman\JWT-APP02.postman_environment.json
set REPORT_HTML=tests\reports\reporte.html
set REPORT_JSON=tests\reports\results.json

echo.
echo [JWT-APP02] Verificando que Newman esta instalado...
call newman --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Newman no encontrado. Instalando globalmente...
    call npm install -g newman newman-reporter-htmlextra
)

echo.
echo [JWT-APP02] Ejecutando coleccion de pruebas...
echo.

call newman run %COLLECTION% ^
    -e %ENVIRONMENT% ^
    --reporters cli,htmlextra ^
    --reporter-htmlextra-export %REPORT_HTML% ^
    --reporter-htmlextra-title "JWT-APP02 Reporte de Pruebas" ^
    --reporter-htmlextra-showOnlyFails false ^
    --color on

echo.
if %ERRORLEVEL% EQU 0 (
    echo [OK] Todas las pruebas pasaron.
) else (
    echo [ALERTA] Algunas pruebas fallaron. Ver reporte para detalle.
)

echo.
echo [INFO] Reporte HTML generado en: %REPORT_HTML%
echo [INFO] Para abrir el reporte: start %REPORT_HTML%
echo.
pause

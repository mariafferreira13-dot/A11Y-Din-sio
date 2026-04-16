
@echo off
cd /d "%~dp0"
echo Instalando dependências...
call npm install
if errorlevel 1 (
    echo Erro ao instalar dependências.
    pause
    exit /b 1
)
echo.
echo Iniciando servidor de desenvolvimento...
call npm run dev
pause

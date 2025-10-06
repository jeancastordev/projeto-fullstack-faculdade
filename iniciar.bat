@echo off
REM Script para iniciar backend e frontend simultaneamente (Windows)

echo 🚀 Iniciando Sistema de Controle de Estoque...
echo.

REM Verificar se as dependências estão instaladas
if not exist "backend\node_modules" (
    echo ❌ Dependências do backend não encontradas!
    echo Execute primeiro: instalar.bat
    pause
    exit /b 1
)

if not exist "frontend\node_modules" (
    echo ❌ Dependências do frontend não encontradas!
    echo Execute primeiro: instalar.bat
    pause
    exit /b 1
)

echo 🔧 Iniciando backend...
start "Backend" cmd /k "cd backend && npm start"

echo 🎨 Aguardando backend iniciar...
timeout /t 5 /nobreak > nul

echo 🎨 Iniciando frontend...
start "Frontend" cmd /k "cd frontend && npm start"

echo.
echo ✅ Sistema iniciado com sucesso!
echo 📊 Backend: http://localhost:5000
echo 🌐 Frontend: http://localhost:3000
echo.
echo Feche as janelas do terminal para parar os serviços
pause

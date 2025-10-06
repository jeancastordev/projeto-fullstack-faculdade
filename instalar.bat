@echo off
REM Script de instalação para Windows
REM Execute este arquivo para instalar todas as dependências

echo 🚀 Iniciando instalação do Sistema de Controle de Estoque...
echo.

REM Verificar se Node.js está instalado
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js não encontrado!
    echo Por favor, instale o Node.js (versão 14 ou superior) antes de continuar.
    echo Download: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js encontrado: 
node --version
echo.

REM Instalar dependências do backend
echo 📦 Instalando dependências do backend...
cd backend
call npm install
if errorlevel 1 (
    echo ❌ Erro ao instalar dependências do backend!
    pause
    exit /b 1
)
echo ✅ Dependências do backend instaladas com sucesso!
cd ..
echo.

REM Instalar dependências do frontend
echo 🎨 Instalando dependências do frontend...
cd frontend
call npm install
if errorlevel 1 (
    echo ❌ Erro ao instalar dependências do frontend!
    pause
    exit /b 1
)
echo ✅ Dependências do frontend instaladas com sucesso!
cd ..
echo.

echo 🎉 Instalação concluída com sucesso!
echo.
echo Para iniciar o sistema:
echo 1. Backend:  cd backend ^&^& npm start
echo 2. Frontend: cd frontend ^&^& npm start
echo.
echo Ou execute: iniciar.bat
pause

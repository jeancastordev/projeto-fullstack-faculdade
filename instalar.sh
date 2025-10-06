#!/bin/bash

# Script de instalação para Linux/MacOS
# Execute este arquivo para instalar todas as dependências

echo "🚀 Iniciando instalação do Sistema de Controle de Estoque..."
echo ""

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado!"
    echo "Por favor, instale o Node.js (versão 14 ou superior) antes de continuar."
    echo "Download: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js encontrado: $(node --version)"
echo ""

# Instalar dependências do backend
echo "📦 Instalando dependências do backend..."
cd backend
if npm install; then
    echo "✅ Dependências do backend instaladas com sucesso!"
else
    echo "❌ Erro ao instalar dependências do backend!"
    exit 1
fi
cd ..
echo ""

# Instalar dependências do frontend
echo "🎨 Instalando dependências do frontend..."
cd frontend
if npm install; then
    echo "✅ Dependências do frontend instaladas com sucesso!"
else
    echo "❌ Erro ao instalar dependências do frontend!"
    exit 1
fi
cd ..
echo ""

echo "🎉 Instalação concluída com sucesso!"
echo ""
echo "Para iniciar o sistema:"
echo "1. Backend:  cd backend && npm start"
echo "2. Frontend: cd frontend && npm start"
echo ""
echo "Ou execute: ./iniciar.sh"

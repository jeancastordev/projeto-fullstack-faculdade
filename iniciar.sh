#!/bin/bash

# Script para iniciar backend e frontend simultaneamente (Linux/MacOS)

echo "🚀 Iniciando Sistema de Controle de Estoque..."
echo ""

# Verificar se as dependências estão instaladas
if [ ! -d "backend/node_modules" ]; then
    echo "❌ Dependências do backend não encontradas!"
    echo "Execute primeiro: ./instalar.sh"
    exit 1
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "❌ Dependências do frontend não encontradas!"
    echo "Execute primeiro: ./instalar.sh"
    exit 1
fi

echo "🔧 Iniciando backend..."
cd backend
npm start &
BACKEND_PID=$!
cd ..

echo "🎨 Aguardando backend iniciar..."
sleep 5

echo "🎨 Iniciando frontend..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Sistema iniciado com sucesso!"
echo "📊 Backend: http://localhost:5000"
echo "🌐 Frontend: http://localhost:3000"
echo ""
echo "Pressione Ctrl+C para parar ambos os serviços"

# Aguardar interrupção
wait $BACKEND_PID $FRONTEND_PID

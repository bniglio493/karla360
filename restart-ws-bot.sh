#!/bin/bash

# Script para reiniciar o ws-bot com as correções aplicadas

echo "🔄 Reiniciando ws-bot..."

# Parar processo existente
WS_BOT_PID=$(lsof -ti :8080)
if [ ! -z "$WS_BOT_PID" ]; then
    echo "⏹️  Parando ws-bot (PID: $WS_BOT_PID)..."
    kill $WS_BOT_PID
    sleep 2
    echo "✅ ws-bot parado"
else
    echo "✅ Nenhum ws-bot rodando"
fi

# Compilar
echo ""
echo "📦 Compilando ws-bot..."
cd ws-bot
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Erro ao compilar"
    exit 1
fi

# Iniciar
echo ""
echo "🚀 Iniciando ws-bot..."
nohup npm start > ../logs/ws-bot.log 2>&1 &
WS_BOT_PID=$!
cd ..

echo "✅ ws-bot iniciado (PID: $WS_BOT_PID)"
echo ""
echo "📋 Logs disponíveis em: logs/ws-bot.log"
echo "📋 Para ver logs em tempo real: tail -f logs/ws-bot.log"
echo ""
echo "✅ Pronto para testar! Envie uma mensagem pelo WhatsApp."





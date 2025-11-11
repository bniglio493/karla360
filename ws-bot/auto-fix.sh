#!/bin/bash
# Script de auto-recuperação do WS-Bot
# Verifica se está bloqueado e corrige automaticamente

echo "🔍 Verificando status do WS-Bot..."

# Verificar se está rodando
if ! lsof -i :8080 > /dev/null 2>&1; then
    echo "❌ WS-Bot não está rodando!"
    echo "💡 Inicie com: cd ws-bot && npm start"
    exit 1
fi

# Verificar status
STATUS=$(curl -s http://localhost:8080/status)
STATE=$(echo $STATUS | grep -o '"state":"[^"]*"' | cut -d'"' -f4)
CIRCUIT_OPEN=$(echo $STATUS | grep -o '"circuitOpen":[^,}]*' | cut -d':' -f2)

echo "📊 Estado atual: $STATE"
echo "🔒 Circuit Breaker: $CIRCUIT_OPEN"

# Se estiver bloqueado, resetar
if [ "$STATE" = "blocked" ] || [ "$CIRCUIT_OPEN" = "true" ]; then
    echo "⚠️ WS-Bot bloqueado! Resetando..."
    curl -s -X POST http://localhost:8080/reset-auth > /dev/null
    echo "✅ Auth resetado!"
    sleep 2
    curl -s -X POST http://localhost:8080/init > /dev/null
    echo "✅ WS-Bot reiniciado!"
    sleep 3
    echo "✅ Pronto! QR Code disponível."
elif [ "$STATE" = "closed" ] || [ "$STATE" = "idle" ]; then
    echo "⚠️ WS-Bot não conectado! Iniciando..."
    curl -s -X POST http://localhost:8080/init > /dev/null
    echo "✅ WS-Bot iniciado!"
    sleep 3
    echo "✅ Pronto! QR Code disponível."
elif [ "$STATE" = "open" ]; then
    echo "✅ WS-Bot já está conectado!"
else
    echo "⏳ WS-Bot está iniciando... Estado: $STATE"
fi

echo ""
echo "📱 Para ver o QR Code: http://localhost:3000/dashboard/corretor/agentes-ia/[id]?tab=canais"


#!/bin/bash

# Script para resolver problemas de conexão do WebSocket/WhatsApp
# Uso: ./scripts/restart-whatsapp-connection.sh

echo "🔍 Verificando status do WS-Bot..."
STATUS=$(curl -s http://localhost:8080/status)
echo "$STATUS" | jq .

STATE=$(echo "$STATUS" | jq -r '.state')
CIRCUIT_OPEN=$(echo "$STATUS" | jq -r '.circuitOpen')

if [ "$STATE" = "blocked" ] || [ "$CIRCUIT_OPEN" = "true" ]; then
    echo ""
    echo "⚠️  Problema detectado: Estado bloqueado ou circuit breaker ativo"
    echo "🔄 Resetando autenticação..."
    curl -X POST http://localhost:8080/reset-auth
    echo ""
    
    echo "⏳ Aguardando 2 segundos..."
    sleep 2
    
    echo "🚀 Iniciando nova conexão..."
    curl -X POST http://localhost:8080/init
    echo ""
    
    echo "⏳ Aguardando geração do QR Code (5 segundos)..."
    sleep 5
    
    echo "📡 Notificando clientes WebSocket..."
    curl -X POST http://localhost:8080/notify-status
    echo ""
    
    echo "✅ Status atualizado:"
    curl -s http://localhost:8080/status | jq .
    echo ""
    echo "🎉 Processo concluído! Atualize a página para ver o novo QR Code."
elif [ "$STATE" = "open" ]; then
    echo ""
    echo "✅ WhatsApp já está conectado!"
elif [ "$STATE" = "connecting" ]; then
    echo ""
    echo "⏳ Já está conectando... Aguarde alguns segundos."
    echo "📡 Notificando clientes WebSocket..."
    curl -X POST http://localhost:8080/notify-status
else
    echo ""
    echo "🔄 Estado atual: $STATE"
    echo "💡 Tentando iniciar conexão..."
    curl -X POST http://localhost:8080/init
    echo ""
    
    echo "⏳ Aguardando 5 segundos..."
    sleep 5
    
    echo "📡 Notificando clientes WebSocket..."
    curl -X POST http://localhost:8080/notify-status
    echo ""
    
    echo "✅ Verifique o novo status:"
    curl -s http://localhost:8080/status | jq .
fi


#!/bin/bash

echo "🚀 Aplicando Trigger V2..."
echo ""

# Tentar aplicar via API
echo "📡 Tentando aplicar via API..."
RESPONSE=$(curl -s -X POST http://localhost:3000/api/admin/apply-migration-direct 2>&1)

if echo "$RESPONSE" | grep -q "success.*true"; then
    echo "✅ Trigger V2 aplicado com sucesso via API!"
    echo "$RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$RESPONSE"
else
    echo "⚠️ Não foi possível aplicar via API"
    echo "Resposta: $RESPONSE"
    echo ""
    echo "💡 Tente executar manualmente:"
    echo "   curl -X POST http://localhost:3000/api/admin/apply-migration-direct"
    echo ""
    echo "Ou acesse no navegador:"
    echo "   http://localhost:3000/api/admin/apply-migration-direct"
fi

echo ""
echo "📱 Próximo passo: Envie uma mensagem no WhatsApp e verifique o CRM!"





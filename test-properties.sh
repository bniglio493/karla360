#!/bin/bash

# TESTE DE PROPRIEDADES - MÓDULO CRÍTICO
echo "🧪 TESTANDO MÓDULO PROPRIEDADES"
echo "=================================="

# 1. Verificar se Supabase está configurado
echo "1️⃣ Verificando configuração Supabase..."
if [ -f .env.local ]; then
    if grep -q "SUPABASE_URL" .env.local && grep -q "SUPABASE_ANON_KEY" .env.local; then
        echo "✅ Supabase configurado"
    else
        echo "❌ Supabase NÃO configurado"
        echo "   Adicione SUPABASE_URL e SUPABASE_ANON_KEY em .env.local"
        exit 1
    fi
else
    echo "❌ Arquivo .env.local não encontrado"
    exit 1
fi

# 2. Verificar se servidor está rodando
echo ""
echo "2️⃣ Verificando se servidor está rodando..."
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Servidor rodando em http://localhost:3000"
else
    echo "⚠️ Servidor NÃO está rodando"
    echo "   Execute: npm run dev"
    exit 1
fi

# 3. Testar endpoint de propriedades
echo ""
echo "3️⃣ Testando endpoint GET /api/properties..."
RESPONSE=$(curl -s http://localhost:3000/api/properties)
if [[ $RESPONSE == *"properties"* ]]; then
    echo "✅ Endpoint respondendo corretamente"
    echo "   Resposta: $(echo $RESPONSE | jq -r '.message // "OK"')"
else
    echo "❌ Endpoint com erro"
    echo "   Resposta: $RESPONSE"
fi

echo ""
echo "✅ Teste concluído!"
echo ""
echo "📝 PRÓXIMOS PASSOS:"
echo "1. Abrir http://localhost:3000/dashboard/corretor/properties"
echo "2. Criar uma propriedade de teste"
echo "3. Verificar se aparece na lista"
echo "4. Se tudo OK → prosseguir para Billing"

#!/bin/bash

# Script para testar RLS após aplicar migration
# 
# Como usar:
# 1. Aplicar migration: supabase migration up (ou via Supabase Dashboard)
# 2. Executar: ./scripts/test-rls-after-migration.sh

echo "🔒 TESTE DE RLS APÓS MIGRATION"
echo "=============================="
echo ""

# 1. Executar teste de segurança
echo "1️⃣ Executando teste de segurança RLS..."
if npx ts-node src/scripts/test-rls-security.ts; then
    echo "✅ Teste de segurança passou!"
else
    echo "❌ Teste de segurança falhou!"
    exit 1
fi

echo ""
echo "2️⃣ Verificando status do RLS no banco..."
if [ -f "scripts/check-rls-status.js" ]; then
    node scripts/check-rls-status.js
else
    echo "⚠️  Script check-rls-status.js não encontrado"
fi

echo ""
echo "3️⃣ Próximos passos recomendados:"
echo "   - Testar dashboards (corretor, admin, broker) manualmente"
echo "   - Verificar se queries dos serviços de métricas funcionam"
echo "   - Monitorar logs por erros de permissão"
echo ""


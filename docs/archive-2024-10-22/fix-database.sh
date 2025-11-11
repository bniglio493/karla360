#!/bin/bash

echo "🔧 CORREÇÃO AUTOMÁTICA DO BANCO DE DADOS"
echo "========================================"
echo ""

# Verificar se o Supabase CLI está instalado
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI não encontrado!"
    echo ""
    echo "📋 INSTRUÇÕES MANUAIS:"
    echo "1. Abra seu Supabase Dashboard no navegador"
    echo "2. Vá para 'SQL Editor'"
    echo "3. Cole o conteúdo do arquivo 'CORRECAO_URGENTE.sql'"
    echo "4. Clique em 'Run'"
    echo ""
    echo "📁 Arquivo criado: CORRECAO_URGENTE.sql"
    exit 1
fi

echo "✅ Supabase CLI encontrado!"
echo "🚀 Aplicando correção..."

# Aplicar migração
supabase db push

if [ $? -eq 0 ]; then
    echo "✅ Correção aplicada com sucesso!"
    echo ""
    echo "🧪 Testando se funcionou..."
    
    # Testar se a correção funcionou
    curl -X POST http://localhost:3000/api/test/create-message-minimal
    
    echo ""
    echo "🎉 PRONTO! O sistema deve estar funcionando agora."
else
    echo "❌ Erro ao aplicar migração."
    echo ""
    echo "📋 Use as instruções manuais acima."
fi







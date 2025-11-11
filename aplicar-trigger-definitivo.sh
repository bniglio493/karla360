#!/bin/bash

# Script para aplicar trigger definitivo diretamente no banco

echo "🔧 Aplicando trigger definitivo no banco..."

# Verificar se DATABASE_URL existe
if [ -z "$DATABASE_URL" ]; then
    DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"
    echo "⚠️  DATABASE_URL não definido, usando padrão: $DATABASE_URL"
fi

# Verificar se psql está disponível
if command -v psql &> /dev/null; then
    echo "✅ psql encontrado, aplicando SQL..."
    psql "$DATABASE_URL" -f fix-lead-trigger-DEFINITIVE.sql
    if [ $? -eq 0 ]; then
        echo "✅✅✅ SQL aplicado com sucesso!"
        echo ""
        echo "📱 TESTE AGORA:"
        echo "  1. Envie uma mensagem no WhatsApp"
        echo "  2. Verifique o CRM: http://localhost:3000/dashboard/corretor/crm"
    else
        echo "❌ Erro ao aplicar SQL"
        exit 1
    fi
else
    echo "❌ psql não encontrado"
    echo ""
    echo "📋 INSTRUÇÕES MANUAIS:"
    echo "  1. Acesse: http://127.0.0.1:54323/project/default/sql"
    echo "  2. Abra o arquivo: fix-lead-trigger-DEFINITIVE.sql"
    echo "  3. Cole todo o conteúdo no editor SQL"
    echo "  4. Clique em 'Run'"
    echo ""
    echo "OU instale psql e execute novamente este script"
    exit 1
fi





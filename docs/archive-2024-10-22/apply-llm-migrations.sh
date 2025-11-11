#!/bin/bash

# Script para aplicar migrations de LLM no Supabase
# Execute: bash apply-llm-migrations.sh

echo "🚀 Aplicando migrations de LLM..."
echo ""

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar se está conectado ao Supabase
echo -e "${YELLOW}📡 Verificando conexão com Supabase...${NC}"

# Opção 1: Usar Supabase CLI (se estiver linkado)
if npx supabase db push 2>/dev/null; then
    echo -e "${GREEN}✅ Migrations aplicadas via Supabase CLI${NC}"
    exit 0
fi

# Opção 2: Instruções manuais
echo -e "${YELLOW}⚠️  Supabase CLI não configurado. Aplicar manualmente:${NC}"
echo ""
echo -e "${YELLOW}PASSO 1: Acesse o Supabase Dashboard${NC}"
echo "https://supabase.com/dashboard"
echo ""
echo -e "${YELLOW}PASSO 2: Vá para SQL Editor${NC}"
echo ""
echo -e "${YELLOW}PASSO 3: Execute o arquivo:${NC}"
echo "supabase/migrations/030_create_llm_providers.sql"
echo ""
echo -e "${YELLOW}PASSO 4: Execute o arquivo:${NC}"
echo "supabase/migrations/031_create_organization_settings.sql"
echo ""
echo -e "${GREEN}✅ Depois disso, a integração estará completa!${NC}"
echo ""

# Oferecer copiar o SQL
echo -e "${YELLOW}📋 Quer copiar o SQL agora?${NC}"
echo "1) Sim, mostrar SQL da migration 030"
echo "2) Sim, mostrar SQL da migration 031"
echo "3) Não, vou aplicar manualmente"
echo ""
read -p "Escolha (1-3): " choice

case $choice in
    1)
        echo ""
        echo -e "${GREEN}=== SQL Migration 030 (llm_providers) ===${NC}"
        cat supabase/migrations/030_create_llm_providers.sql
        ;;
    2)
        echo ""
        echo -e "${GREEN}=== SQL Migration 031 (organization_settings) ===${NC}"
        cat supabase/migrations/031_create_organization_settings.sql
        ;;
    3)
        echo -e "${GREEN}Ok! Aplique manualmente pelo Supabase Dashboard${NC}"
        ;;
    *)
        echo -e "${RED}Opção inválida${NC}"
        ;;
esac

echo ""
echo -e "${GREEN}📚 Documentação completa em: ADMIN_LLM_INTEGRATION_COMPLETE.md${NC}"


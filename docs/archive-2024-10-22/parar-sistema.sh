#!/bin/bash

echo "🛑 Parando Fokus360..."
echo "======================"
echo ""

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

# 1. Parar Next.js
echo "Parando Next.js..."
if pkill -f "next dev" 2>/dev/null; then
    echo -e "${GREEN}✅ Next.js parado${NC}"
else
    echo "Nenhum processo Next.js encontrado"
fi

# 2. Parar Supabase
echo ""
echo "Parando Supabase..."
npx supabase stop
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Supabase parado${NC}"
else
    echo -e "${RED}❌ Erro ao parar Supabase${NC}"
fi

echo ""
echo -e "${GREEN}✅ Sistema parado com sucesso!${NC}"
echo ""


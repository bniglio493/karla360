#!/bin/bash

echo "🔍 Verificando Status do Sistema Fokus360"
echo "=========================================="
echo ""

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Verificar Supabase
echo "📊 Supabase:"
if docker ps | grep -q supabase_db_fokus360; then
    echo -e "${GREEN}  ✅ Rodando${NC}"
    echo "  URL Studio: http://127.0.0.1:54323"
    echo "  URL API: http://127.0.0.1:54321"
else
    echo -e "${RED}  ❌ Parado${NC}"
    echo "  Execute: ./INICIAR_DIARIO.sh"
fi

echo ""

# Verificar Next.js
echo "⚡ Next.js:"
if lsof -ti:3000 > /dev/null 2>&1; then
    PID=$(lsof -ti:3000)
    echo -e "${GREEN}  ✅ Rodando (PID: $PID)${NC}"
    echo "  URL: http://localhost:3000"
elif lsof -ti:3001 > /dev/null 2>&1; then
    PID=$(lsof -ti:3001)
    echo -e "${GREEN}  ✅ Rodando (PID: $PID)${NC}"
    echo "  URL: http://localhost:3001"
else
    echo -e "${RED}  ❌ Parado${NC}"
    echo "  Execute: ./INICIAR_DIARIO.sh"
fi

echo ""
echo "=========================================="
echo ""

# Teste de conexão rápido
echo "🧪 Teste Rápido de Conexão:"
echo ""

# Testar Supabase
if curl -s http://127.0.0.1:54321 > /dev/null 2>&1; then
    echo -e "${GREEN}  ✅ Supabase respondendo${NC}"
else
    echo -e "${RED}  ❌ Supabase não responde${NC}"
fi

# Testar Next.js
if curl -s http://localhost:3000 > /dev/null 2>&1 || curl -s http://localhost:3001 > /dev/null 2>&1; then
    echo -e "${GREEN}  ✅ Next.js respondendo${NC}"
else
    echo -e "${RED}  ❌ Next.js não responde${NC}"
fi

echo ""


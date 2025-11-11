#!/bin/bash

echo "🚀 Iniciando Fokus360 - Sistema de Desenvolvimento"
echo "=================================================="
echo ""

# Cores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Verificar se Supabase está rodando
echo "📊 Passo 1/3: Verificando Supabase..."
if docker ps | grep -q supabase_db_fokus360; then
    echo -e "${GREEN}✅ Supabase já está rodando!${NC}"
else
    echo -e "${YELLOW}⚠️  Supabase não está rodando. Iniciando...${NC}"
    npx supabase start
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Supabase iniciado com sucesso!${NC}"
    else
        echo -e "${RED}❌ Erro ao iniciar Supabase${NC}"
        exit 1
    fi
fi

echo ""

# 2. Limpar processos antigos do Next.js
echo "🧹 Passo 2/3: Limpando processos antigos..."
pkill -f "next dev" 2>/dev/null && echo -e "${GREEN}✅ Processos antigos removidos${NC}" || echo "Nenhum processo antigo encontrado"

echo ""

# 3. Iniciar Next.js
echo "⚡ Passo 3/3: Iniciando Next.js..."
echo -e "${YELLOW}Aguarde aproximadamente 10 segundos...${NC}"

# Remover cache antigo
rm -rf .next

# Iniciar Next.js em background
npm run dev > /dev/null 2>&1 &
NEXT_PID=$!

echo -e "${GREEN}✅ Next.js iniciado (PID: $NEXT_PID)${NC}"

# Aguardar servidor ficar pronto
echo ""
echo "⏳ Aguardando servidor ficar pronto..."
sleep 8

# Verificar se está respondendo
if lsof -ti:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Servidor Next.js está rodando na porta 3000!${NC}"
else
    if lsof -ti:3001 > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Servidor Next.js está rodando na porta 3001!${NC}"
    else
        echo -e "${YELLOW}⚠️  Servidor ainda iniciando... aguarde mais alguns segundos${NC}"
    fi
fi

echo ""
echo "=========================================="
echo -e "${GREEN}🎉 SISTEMA PRONTO PARA USAR!${NC}"
echo "=========================================="
echo ""
echo "📱 URLs Disponíveis:"
echo "   • App Principal: http://localhost:3000"
echo "   • Supabase Studio: http://127.0.0.1:54323"
echo "   • Login: http://localhost:3000/auth/signin"
echo ""
echo "👤 Usuário de Teste:"
echo "   Email: corretor@teste.com"
echo "   Senha: senha123"
echo ""
echo "💡 Dica: Se a porta 3000 não abrir, tente:"
echo "   http://localhost:3001"
echo ""
echo "🛑 Para parar o sistema: ./parar-sistema.sh"
echo ""


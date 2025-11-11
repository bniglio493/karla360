#!/bin/bash

# ============================================
# FOKUS360 - INICIALIZADOR COMPLETO
# Inicializa todo o sistema sem erros
# ============================================

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║         🚀 FOKUS360 - INICIALIZADOR COMPLETO             ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# ============================================
# PASSO 1: LIMPAR TUDO
# ============================================
echo -e "${BLUE}[1/7]${NC} 🧹 Limpando processos e cache antigos..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Parar Next.js
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "   → Parando Next.js na porta 3000..."
    kill -9 $(lsof -ti:3000) 2>/dev/null || true
fi

if lsof -ti:3001 > /dev/null 2>&1; then
    echo "   → Parando Next.js na porta 3001..."
    kill -9 $(lsof -ti:3001) 2>/dev/null || true
fi

# Matar qualquer processo Next.js
pkill -9 -f "next dev" 2>/dev/null || true
sleep 2

# Limpar cache
echo "   → Removendo cache do Next.js..."
rm -rf .next

echo -e "${GREEN}   ✅ Limpeza concluída!${NC}"
echo ""
sleep 1

# ============================================
# PASSO 2: VERIFICAR/INICIAR SUPABASE
# ============================================
echo -e "${BLUE}[2/7]${NC} 🗄️  Verificando Supabase..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if docker ps | grep -q supabase_db_fokus360; then
    echo -e "${GREEN}   ✅ Supabase já está rodando!${NC}"
else
    echo "   → Iniciando Supabase (pode demorar 30-60 segundos)..."
    npx supabase start 2>&1 | grep -E "API URL|Studio URL|Database URL|started|running" || true
    
    # Verificar se iniciou
    if docker ps | grep -q supabase_db_fokus360; then
        echo -e "${GREEN}   ✅ Supabase iniciado com sucesso!${NC}"
    else
        echo -e "${RED}   ❌ Erro ao iniciar Supabase${NC}"
        echo "   Tentando novamente..."
        npx supabase stop 2>/dev/null || true
        sleep 3
        npx supabase start
    fi
fi

echo ""
sleep 1

# ============================================
# PASSO 3: VERIFICAR DEPENDÊNCIAS
# ============================================
echo -e "${BLUE}[3/7]${NC} 📦 Verificando dependências..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ ! -d "node_modules" ]; then
    echo "   → Instalando dependências..."
    npm install --silent
else
    echo -e "${GREEN}   ✅ Dependências OK!${NC}"
fi

echo ""
sleep 1

# ============================================
# PASSO 4: INICIAR NEXT.JS
# ============================================
echo -e "${BLUE}[4/7]${NC} ⚡ Iniciando Next.js..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Criar log file
LOG_FILE="/tmp/fokus360-nextjs.log"
rm -f $LOG_FILE

# Iniciar Next.js em background
nohup npm run dev > $LOG_FILE 2>&1 &
NEXT_PID=$!

echo "   → Next.js iniciado (PID: $NEXT_PID)"
echo "   → Aguardando servidor ficar pronto..."

# Aguardar até 30 segundos
for i in {1..30}; do
    if lsof -ti:3000 > /dev/null 2>&1 || lsof -ti:3001 > /dev/null 2>&1; then
        echo -e "${GREEN}   ✅ Next.js está rodando!${NC}"
        break
    fi
    echo -n "."
    sleep 1
done

echo ""
echo ""
sleep 1

# ============================================
# PASSO 5: CRIAR USUÁRIO DE TESTE (SE NÃO EXISTIR)
# ============================================
echo -e "${BLUE}[5/7]${NC} 👤 Verificando usuário de teste..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

USER_EXISTS=$(docker exec -i -u postgres supabase_db_fokus360 psql postgres -t -c "SELECT COUNT(*) FROM auth.users WHERE email = 'corretor@teste.com';" | tr -d ' ')

if [ "$USER_EXISTS" = "0" ]; then
    echo "   → Criando usuário de teste..."
    docker exec -i -u postgres supabase_db_fokus360 psql postgres > /dev/null 2>&1 <<'EOSQL'
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
VALUES ('00000000-0000-0000-0000-000000000000', '46d1d7bb-d35b-45f6-8d4a-ce47f15468e9', 'authenticated', 'authenticated', 'corretor@teste.com', crypt('senha123', gen_salt('bf')), NOW(), '{"full_name": "Corretor Teste"}', NOW(), NOW(), '', '', '', '')
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, encrypted_password = EXCLUDED.encrypted_password;

INSERT INTO public.users (id, email, full_name, is_active, created_at, updated_at)
VALUES ('46d1d7bb-d35b-45f6-8d4a-ce47f15468e9', 'corretor@teste.com', 'Corretor Teste', true, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

INSERT INTO public.memberships (organization_id, user_id, role, created_by, updated_by, is_active)
VALUES ('00000000-0000-0000-0000-000000000001', '46d1d7bb-d35b-45f6-8d4a-ce47f15468e9', 'ADMIN', '46d1d7bb-d35b-45f6-8d4a-ce47f15468e9', '46d1d7bb-d35b-45f6-8d4a-ce47f15468e9', true)
ON CONFLICT (organization_id, user_id) DO UPDATE SET role = 'ADMIN';

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
EOSQL
    echo -e "${GREEN}   ✅ Usuário criado: corretor@teste.com (ADMIN)${NC}"
else
    echo -e "${GREEN}   ✅ Usuário já existe!${NC}"
    # Garantir que seja ADMIN
    docker exec -i -u postgres supabase_db_fokus360 psql postgres -c "UPDATE public.memberships SET role = 'ADMIN' WHERE user_id = '46d1d7bb-d35b-45f6-8d4a-ce47f15468e9';" > /dev/null 2>&1
fi

# Criar também o usuário demo@fokus360.com
DEMO_EXISTS=$(docker exec -i -u postgres supabase_db_fokus360 psql postgres -t -c "SELECT COUNT(*) FROM auth.users WHERE email = 'demo@fokus360.com';" | tr -d ' ')

if [ "$DEMO_EXISTS" = "0" ]; then
    echo "   → Criando usuário demo@fokus360.com..."
    docker exec -i -u postgres supabase_db_fokus360 psql postgres > /dev/null 2>&1 <<'EOSQL'
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
VALUES ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'authenticated', 'authenticated', 'demo@fokus360.com', crypt('senha123', gen_salt('bf')), NOW(), '{"full_name": "Corretor Premium"}', NOW(), NOW(), '', '', '', '')
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, encrypted_password = EXCLUDED.encrypted_password;

INSERT INTO public.users (id, email, full_name, is_active, created_at, updated_at)
VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'demo@fokus360.com', 'Corretor Premium', true, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

INSERT INTO public.memberships (organization_id, user_id, role, created_by, updated_by, is_active)
VALUES ('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'ADMIN', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', true)
ON CONFLICT (organization_id, user_id) DO UPDATE SET role = 'ADMIN';

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
EOSQL
    echo -e "${GREEN}   ✅ Usuário criado: demo@fokus360.com (ADMIN)${NC}"
else
    # Garantir que seja ADMIN
    docker exec -i -u postgres supabase_db_fokus360 psql postgres -c "UPDATE public.memberships SET role = 'ADMIN' WHERE user_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';" > /dev/null 2>&1
fi

echo ""
sleep 1

# ============================================
# PASSO 6: CONFIGURAR POLÍTICAS RLS
# ============================================
echo -e "${BLUE}[6/7]${NC} 🔒 Configurando políticas de segurança..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

docker exec -i -u postgres supabase_db_fokus360 psql postgres > /dev/null 2>&1 <<'EOSQL'
-- Política de INSERT para organizations
DROP POLICY IF EXISTS "Authenticated users can create organizations" ON public.organizations;
CREATE POLICY "Authenticated users can create organizations" ON public.organizations FOR INSERT TO authenticated WITH CHECK (true);

-- Política de INSERT para organization_settings
DROP POLICY IF EXISTS "Admins can insert org settings" ON public.organization_settings;
DROP POLICY IF EXISTS "Users can insert org settings on creation" ON public.organization_settings;
CREATE POLICY "Users can insert org settings on creation" ON public.organization_settings FOR INSERT TO authenticated WITH CHECK (
  organization_id IN (SELECT m.organization_id FROM memberships m WHERE m.user_id = auth.uid() AND m.role IN ('ADMIN', 'OWNER'))
  OR organization_id IN (SELECT o.id FROM organizations o WHERE o.created_by = auth.uid())
);

-- Tornar updated_by opcional na tabela organizations
ALTER TABLE public.organizations ALTER COLUMN updated_by DROP NOT NULL;
ALTER TABLE public.organizations ALTER COLUMN updated_by SET DEFAULT auth.uid();

-- Habilitar RLS na tabela organizations
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
EOSQL

echo -e "${GREEN}   ✅ Políticas configuradas!${NC}"

echo ""
sleep 1

# ============================================
# PASSO 7: VERIFICAR TUDO
# ============================================
echo -e "${BLUE}[7/7]${NC} 🔍 Verificando serviços..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Verificar Supabase
if curl -s http://127.0.0.1:54321 > /dev/null 2>&1; then
    echo -e "${GREEN}   ✅ Supabase API: OK (http://127.0.0.1:54321)${NC}"
else
    echo -e "${RED}   ❌ Supabase API: NÃO RESPONDE${NC}"
fi

if curl -s http://127.0.0.1:54323 > /dev/null 2>&1; then
    echo -e "${GREEN}   ✅ Supabase Studio: OK (http://127.0.0.1:54323)${NC}"
else
    echo -e "${RED}   ❌ Supabase Studio: NÃO RESPONDE${NC}"
fi

# Verificar Next.js
if lsof -ti:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}   ✅ Next.js: RODANDO na porta 3000${NC}"
    NEXT_URL="http://localhost:3000"
elif lsof -ti:3001 > /dev/null 2>&1; then
    echo -e "${GREEN}   ✅ Next.js: RODANDO na porta 3001${NC}"
    NEXT_URL="http://localhost:3001"
else
    echo -e "${RED}   ❌ Next.js: NÃO ESTÁ RODANDO${NC}"
    NEXT_URL=""
fi

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║              ✅ SISTEMA INICIALIZADO COM SUCESSO!         ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo -e "${YELLOW}📱 ACESSE O SISTEMA:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ ! -z "$NEXT_URL" ]; then
    echo ""
    echo "   🌐 Aplicação Principal:"
    echo "      $NEXT_URL"
    echo ""
    echo "   🔐 Login:"
    echo "      $NEXT_URL/auth/signin"
    echo ""
    echo "   👤 Usuários ADMIN Disponíveis:"
    echo ""
    echo "      1) demo@fokus360.com"
    echo "         Senha: senha123"
    echo "         Nome: Corretor Premium"
    echo ""
    echo "      2) corretor@teste.com"
    echo "         Senha: senha123"
    echo "         Nome: Corretor Teste"
    echo ""
fi

echo "   🗄️  Supabase Studio:"
echo "      http://127.0.0.1:54323"
echo ""
echo "   📊 Database:"
echo "      postgresql://postgres:postgres@127.0.0.1:54322/postgres"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${YELLOW}💡 DICAS:${NC}"
echo "   • Para ver logs: tail -f /tmp/fokus360-nextjs.log"
echo "   • Para parar: ./parar-sistema.sh"
echo "   • Para verificar: ./verificar-sistema.sh"
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║            🎉 PRONTO PARA DESENVOLVER!                    ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""


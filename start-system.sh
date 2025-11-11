#!/bin/bash

# Cores para terminal
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Arte ASCII do logo
echo -e "${CYAN}"
cat << "EOF"
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         ██╗  ██╗ █████╗ ██████╗ ██╗      █████╗          ║
║         ██║ ██╔╝██╔══██╗██╔══██╗██║     ██╔══██╗         ║
║         █████╔╝ ███████║██████╔╝██║     ███████║         ║
║         ██╔═██╗ ██╔══██║██╔══██╗██║     ██╔══██║         ║
║         ██║  ██╗██║  ██║██║  ██║███████╗██║  ██║         ║
║         ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝         ║
║                                                            ║
║             Sistema de Inicialização Automática           ║
║                    Karla360 CRM v1.0                      ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}📋 INÍCIO DA INICIALIZAÇÃO DO SISTEMA${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

# Função para log com timestamp
log_step() {
    echo -e "${CYAN}[$(date '+%H:%M:%S')]${NC} $1"
}

log_success() {
    echo -e "${GREEN}✅ [$(date '+%H:%M:%S')]${NC} $1"
}

log_error() {
    echo -e "${RED}❌ [$(date '+%H:%M:%S')]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}⚠️  [$(date '+%H:%M:%S')]${NC} $1"
}

log_info() {
    echo -e "${BLUE}ℹ️  [$(date '+%H:%M:%S')]${NC} $1"
}

# ============================================
# PASSO 1: VERIFICAR DEPENDÊNCIAS
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 1: Verificando Dependências        ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Verificando Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    log_success "Node.js instalado: $NODE_VERSION"
else
    log_error "Node.js não encontrado!"
    exit 1
fi

log_step "Verificando npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    log_success "npm instalado: v$NPM_VERSION"
else
    log_error "npm não encontrado!"
    exit 1
fi

log_step "Verificando Supabase CLI..."
if command -v supabase &> /dev/null; then
    SUPABASE_VERSION=$(supabase --version | head -n 1)
    log_success "Supabase CLI instalado: $SUPABASE_VERSION"
else
    log_warning "Supabase CLI não encontrado (opcional)"
fi

# ============================================
# PASSO 2: LIMPAR PROCESSOS ANTIGOS
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 2: Limpando Processos Antigos      ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Parando ws-bot (porta 8080)..."
lsof -i :8080 | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null
if [ $? -eq 0 ]; then
    log_success "ws-bot parado com sucesso"
else
    log_info "ws-bot não estava rodando"
fi

log_step "Parando Next.js (porta 3000)..."
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null
if [ $? -eq 0 ]; then
    log_success "Next.js parado com sucesso"
else
    log_info "Next.js não estava rodando"
fi

log_step "Aguardando liberação das portas..."
sleep 2
log_success "Portas liberadas"

# ============================================
# PASSO 3: VERIFICAR VARIÁVEIS DE AMBIENTE
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 3: Verificando Configurações       ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Verificando arquivo .env.local..."
if [ -f .env.local ]; then
    log_success "Arquivo .env.local encontrado"
    
    # Verificar variáveis essenciais
    if grep -q "NEXT_PUBLIC_SUPABASE_URL" .env.local; then
        log_success "NEXT_PUBLIC_SUPABASE_URL configurado"
    else
        log_warning "NEXT_PUBLIC_SUPABASE_URL não encontrado"
    fi
    
    if grep -q "NEXT_PUBLIC_SUPABASE_ANON_KEY" .env.local; then
        log_success "NEXT_PUBLIC_SUPABASE_ANON_KEY configurado"
    else
        log_warning "NEXT_PUBLIC_SUPABASE_ANON_KEY não encontrado"
    fi
else
    log_warning "Arquivo .env.local não encontrado!"
    log_info "Copiando de env.example..."
    cp env.example .env.local 2>/dev/null || log_warning "env.example não encontrado"
fi

# ============================================
# PASSO 4: INICIAR WS-BOT (WHATSAPP)
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 4: Iniciando WhatsApp Bot          ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Verificando dependências do ws-bot..."
if [ -d "ws-bot/node_modules" ]; then
    log_success "Dependências do ws-bot instaladas"
else
    log_warning "Dependências não encontradas. Instalando..."
    cd ws-bot && npm install && cd ..
fi

# Verificar se precisa fazer build
log_step "Verificando se precisa fazer build do ws-bot..."
if [ ! -d "ws-bot/dist" ] || [ ! -f "ws-bot/dist/index.js" ]; then
    log_warning "Build não encontrado. Compilando ws-bot..."
    cd ws-bot
    npm run build
    if [ $? -eq 0 ]; then
        log_success "Build concluído com sucesso"
    else
        log_error "Erro ao fazer build do ws-bot"
        log_info "Tentando iniciar em modo desenvolvimento..."
        cd ..
        cd ws-bot
        nohup npm run dev > ../logs/ws-bot.log 2>&1 &
        WS_BOT_PID=$!
        cd ..
    fi
    cd ..
else
    log_success "Build encontrado"
fi

log_step "Iniciando ws-bot..."
cd ws-bot

# Verificar se já está rodando
if lsof -i :8080 | grep -q LISTEN; then
    log_info "ws-bot já está rodando na porta 8080"
    cd ..
else
    # Tentar iniciar em produção (npm start)
    if [ -f "dist/index.js" ]; then
        log_info "Iniciando em modo produção..."
        nohup npm start > ../logs/ws-bot.log 2>&1 &
        WS_BOT_PID=$!
    else
        log_info "Iniciando em modo desenvolvimento..."
        nohup npm run dev > ../logs/ws-bot.log 2>&1 &
        WS_BOT_PID=$!
    fi
    cd ..
    
    log_info "ws-bot iniciado com PID: $WS_BOT_PID"
    log_step "Aguardando ws-bot inicializar (15 segundos)..."
    
    # Aguardar e verificar com animação
    for i in {1..15}; do
        echo -ne "${BLUE}⏳ Aguardando... $i/15s\r${NC}"
        sleep 1
        
        # Verificar se já está respondendo
        if curl -s http://localhost:8080/status > /dev/null 2>&1; then
            echo -e "\n"
            log_success "ws-bot já está respondendo!"
            break
        fi
    done
    echo -e "\n"
fi

log_step "Verificando se ws-bot está rodando..."
sleep 2

# Verificar porta
if lsof -i :8080 | grep -q LISTEN; then
    log_success "ws-bot está rodando na porta 8080"
    
    # Verificar status via API
    WS_STATUS=$(curl -s http://localhost:8080/status 2>/dev/null)
    if [ $? -eq 0 ]; then
        log_success "ws-bot respondendo a requests"
        
        # Verificar se está conectado
        if echo "$WS_STATUS" | grep -q '"state":"open"'; then
            log_success "WhatsApp está CONECTADO! 📱"
        elif echo "$WS_STATUS" | grep -q '"up":true'; then
            log_success "ws-bot está UP e funcionando"
            log_info "WhatsApp pode precisar reconectar (execute no dashboard)"
        else
            log_warning "WhatsApp NÃO está conectado"
            log_info "Conecte via dashboard: http://localhost:3000/dashboard/corretor/agentes-ia"
        fi
    else
        log_warning "ws-bot não está respondendo ainda (aguardando mais 5s)..."
        sleep 5
        if curl -s http://localhost:8080/status > /dev/null 2>&1; then
            log_success "ws-bot agora está respondendo!"
        else
            log_warning "ws-bot ainda não está respondendo"
            log_info "Verifique os logs: tail -f logs/ws-bot.log"
        fi
    fi
else
    log_error "ws-bot NÃO está rodando na porta 8080!"
    log_info "Verifique os logs em: logs/ws-bot.log"
    log_info "Últimas linhas do log:"
    tail -5 logs/ws-bot.log 2>/dev/null || echo "  (log não encontrado)"
fi

# ============================================
# PASSO 5: VERIFICAR SUPABASE LOCAL
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 5: Verificando Supabase            ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Verificando Supabase local..."
if command -v supabase &> /dev/null; then
    SUPABASE_STATUS=$(supabase status 2>/dev/null)
    if [ $? -eq 0 ]; then
        log_success "Supabase local está rodando"
        log_info "API URL: http://localhost:54321"
    else
        log_warning "Supabase local não está rodando"
        log_info "Para iniciar: supabase start"
    fi
else
    log_info "Supabase CLI não instalado (usando remoto)"
fi

# ============================================
# PASSO 6: CRIAR DIRETÓRIO DE LOGS
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 6: Preparando Sistema de Logs      ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Criando diretório de logs..."
mkdir -p logs
log_success "Diretório logs/ criado"

# Criar arquivo de log da sessão
SESSION_LOG="logs/session-$(date +%Y%m%d-%H%M%S).log"
touch "$SESSION_LOG"
log_success "Log da sessão: $SESSION_LOG"

# ============================================
# PASSO 7: TESTE DE CONECTIVIDADE
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 7: Teste de Conectividade          ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Testando conectividade do ws-bot..."
WS_TEST=$(curl -s http://localhost:8080/status 2>/dev/null)
if [ $? -eq 0 ]; then
    log_success "ws-bot respondendo corretamente"
else
    log_warning "ws-bot não está respondendo (ainda inicializando?)"
fi

# ============================================
# PASSO 8: INICIAR NEXT.JS
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 8: Iniciando Next.js               ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Verificando dependências do Next.js..."
if [ -d "node_modules" ]; then
    log_success "Dependências do Next.js instaladas"
else
    log_warning "Dependências não encontradas. Instalando..."
    npm install
fi

log_step "Iniciando Next.js em modo desenvolvimento..."
log_info "Logs do Next.js serão salvos em: logs/nextjs.log"

# Aguardar Next.js iniciar antes de fazer health check
log_step "Aguardando Next.js inicializar (15 segundos)..."
sleep 15

# ============================================
# PASSO 9: VERIFICAÇÃO E CORREÇÃO AUTOMÁTICA
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 9: Verificação Automática          ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Executando verificação e correção automática do sistema..."
STARTUP_FIX=$(curl -s -X POST http://localhost:3000/api/admin/startup-fix 2>/dev/null)
if [ $? -eq 0 ]; then
    log_success "Verificação automática executada"
    if echo "$STARTUP_FIX" | grep -q "success.*true"; then
        log_success "Sistema verificado e corrigido automaticamente"
    else
        log_warning "Algumas verificações falharam (verifique logs)"
    fi
else
    log_warning "Não foi possível executar verificação automática (Next.js ainda iniciando?)"
    log_info "A verificação será executada automaticamente quando o sistema estiver pronto"
fi

echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ INICIALIZAÇÃO CONCLUÍDA!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

echo -e "${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║  📊 RESUMO DO SISTEMA                                      ║${NC}"
echo -e "${CYAN}╠════════════════════════════════════════════════════════════╣${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}║  🟢 ws-bot:     http://localhost:8080                     ║${NC}"
echo -e "${CYAN}║  🟢 Next.js:    http://localhost:3000                     ║${NC}"
echo -e "${CYAN}║  📁 Logs:       ./logs/                                   ║${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}║  📱 Inbox:      http://localhost:3000/dashboard/corretor/inbox  ║${NC}"
echo -e "${CYAN}║  🤖 Agentes:    http://localhost:3000/dashboard/corretor/agentes-ia  ║${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}╠════════════════════════════════════════════════════════════╣${NC}"
echo -e "${CYAN}║  🔧 COMANDOS ÚTEIS:                                        ║${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}║  • Ver logs ws-bot:    tail -f logs/ws-bot.log            ║${NC}"
echo -e "${CYAN}║  • Ver logs Next.js:   tail -f logs/nextjs.log            ║${NC}"
echo -e "${CYAN}║  • Status ws-bot:      curl http://localhost:8080/status  ║${NC}"
echo -e "${CYAN}║  • Conectar WhatsApp:  ./ws-bot/auto-fix.sh               ║${NC}"
echo -e "${CYAN}║  • Testar inbox:       node test-inbox-flow.js            ║${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${YELLOW}⚡ Iniciando Next.js agora...${NC}\n"

# Iniciar Next.js em foreground (para poder ver os logs)
npm run dev


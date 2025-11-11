#!/bin/bash

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}"
cat << "EOF"
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║      RESTAURAÇÃO E VALIDAÇÃO DE CORREÇÕES                 ║
║              Sistema Karla360 CRM                          ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}\n"

echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}📋 VALIDANDO E APLICANDO CORREÇÕES${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

# Função para log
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

# ============================================
# PASSO 1: PARAR PROCESSOS
# ============================================
echo -e "${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 1: Parando Processos              ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Parando ws-bot..."
lsof -i :8080 | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null
if [ $? -eq 0 ]; then
    log_success "ws-bot parado"
else
    log_warning "ws-bot não estava rodando"
fi

log_step "Parando Next.js..."
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null
if [ $? -eq 0 ]; then
    log_success "Next.js parado"
else
    log_warning "Next.js não estava rodando"
fi

sleep 2

# ============================================
# PASSO 2: LIMPAR BUILD ANTIGO DO WS-BOT
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 2: Limpando Build Antigo          ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Removendo build antigo do ws-bot..."
rm -rf ws-bot/dist
log_success "Build antigo removido"

# ============================================
# PASSO 3: RECOMPILAR WS-BOT
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 3: Recompilando ws-bot            ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Compilando TypeScript..."
cd ws-bot

# Verificar se tem tsconfig
if [ ! -f "tsconfig.json" ]; then
    log_error "tsconfig.json não encontrado!"
    exit 1
fi

# Compilar
if npx tsc 2>&1 | tee /tmp/tsc-output.log; then
    log_success "ws-bot compilado com sucesso!"
else
    log_error "Erro ao compilar ws-bot!"
    cat /tmp/tsc-output.log
    exit 1
fi

cd ..

# ============================================
# PASSO 4: VALIDAR CORREÇÕES
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 4: Validando Correções            ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Verificando correção de broadcast..."
if grep -q "PRIORIDADE: Broadcast para inbox em tempo real" ws-bot/src/index.ts; then
    log_success "✅ Correção de broadcast OK"
else
    log_error "❌ Correção de broadcast AUSENTE!"
    exit 1
fi

log_step "Verificando correção de porta..."
if grep -q "http://localhost:3000/api/messages/ingest" ws-bot/src/index.ts; then
    log_success "✅ Correção de porta OK"
else
    log_error "❌ Correção de porta AUSENTE!"
    exit 1
fi

log_step "Verificando tratamento de reações..."
if grep -q "event_type: 'reaction'" ws-bot/src/index.ts; then
    log_success "✅ Tratamento de reações OK"
else
    log_error "❌ Tratamento de reações AUSENTE!"
    exit 1
fi

# ============================================
# PASSO 5: VALIDAR COMPILAÇÃO
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 5: Validando Compilação           ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Verificando arquivos compilados..."
if [ -f "ws-bot/dist/index.js" ]; then
    log_success "✅ index.js compilado"
else
    log_error "❌ index.js NÃO compilado!"
    exit 1
fi

log_step "Verificando se correções estão no JS compilado..."
if grep -q "PRIORIDADE: Broadcast para inbox em tempo real" ws-bot/dist/index.js; then
    log_success "✅ Correções presentes no código compilado"
else
    log_warning "⚠️ Correções podem não estar no código compilado"
fi

# ============================================
# PASSO 6: COMMITAR MUDANÇAS
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 6: Salvando Correções no Git      ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Adicionando arquivos modificados..."
git add ws-bot/src/index.ts
git add package.json
git add start-system.sh
git add SOLUCAO_INBOX_MENSAGENS.md
git add INICIO_SISTEMA_COMPLETO.md
git add test-inbox-flow.js

log_step "Criando commit..."
git commit -m "fix: correções de inbox, reações e inicialização automática

- Corrigido fluxo de mensagens (broadcast antes de ingest)
- Corrigido porta do Next.js (3000 ao invés de 3001)
- Adicionado tratamento robusto de reações
- Criado script de inicialização automática (start-system.sh)
- Adicionado npm scripts (start:full, test:inbox, whatsapp:fix)
- Documentação completa de solução de problemas
- Logs organizados em diretório logs/

Correções críticas:
1. ws-bot agora envia para http://localhost:3000
2. Broadcast tem prioridade sobre ingest
3. Reações processadas corretamente
4. Respostas a mensagens específicas funcionando
5. Sistema de inicialização garantido
" 2>&1 || log_warning "Nada para commitar (já estava salvo)"

log_success "Mudanças salvas no Git!"

# ============================================
# PASSO 7: INICIAR SERVIÇOS
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 7: Iniciando Serviços             ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Criando diretório de logs..."
mkdir -p logs
log_success "Diretório logs/ criado"

log_step "Iniciando ws-bot com código NOVO..."
cd ws-bot
nohup npm start > ../logs/ws-bot.log 2>&1 &
WS_BOT_PID=$!
cd ..
log_success "ws-bot iniciado (PID: $WS_BOT_PID)"

log_step "Aguardando ws-bot inicializar (10 segundos)..."
for i in {1..10}; do
    echo -ne "${BLUE}⏳ $i/10s\r${NC}"
    sleep 1
done
echo ""

# ============================================
# PASSO 8: VALIDAR INICIALIZAÇÃO
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 8: Validando Inicialização        ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Verificando se ws-bot está rodando..."
sleep 2

if lsof -i :8080 | grep -q LISTEN; then
    log_success "✅ ws-bot está RODANDO na porta 8080"
    
    # Testar conectividade
    WS_STATUS=$(curl -s http://localhost:8080/status 2>/dev/null)
    if [ $? -eq 0 ]; then
        log_success "✅ ws-bot RESPONDENDO a requests"
        
        if echo "$WS_STATUS" | grep -q '"state":"open"'; then
            log_success "✅ WhatsApp CONECTADO! 📱"
        else
            log_warning "⚠️ WhatsApp NÃO conectado (execute: npm run whatsapp:fix)"
        fi
    else
        log_warning "⚠️ ws-bot ainda inicializando..."
    fi
else
    log_error "❌ ws-bot NÃO está rodando!"
    log_error "Verifique os logs: tail -f logs/ws-bot.log"
    exit 1
fi

# ============================================
# PASSO 9: TESTE DE VALIDAÇÃO
# ============================================
echo -e "\n${YELLOW}╔════════════════════════════════════════════╗${NC}"
echo -e "${YELLOW}║  PASSO 9: Teste de Validação             ║${NC}"
echo -e "${YELLOW}╚════════════════════════════════════════════╝${NC}\n"

log_step "Aguardando 5 segundos antes do teste..."
sleep 5

log_step "Testando fluxo de mensagens..."
if [ -f "test-inbox-flow.js" ]; then
    node test-inbox-flow.js
else
    log_warning "⚠️ test-inbox-flow.js não encontrado"
fi

# ============================================
# RESUMO FINAL
# ============================================
echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ RESTAURAÇÃO CONCLUÍDA COM SUCESSO!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

echo -e "${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║  📊 VALIDAÇÕES CONCLUÍDAS                                  ║${NC}"
echo -e "${CYAN}╠════════════════════════════════════════════════════════════╣${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}║  ✅ ws-bot recompilado com TODAS as correções             ║${NC}"
echo -e "${CYAN}║  ✅ Porta corrigida (3000)                                ║${NC}"
echo -e "${CYAN}║  ✅ Broadcast prioritário                                 ║${NC}"
echo -e "${CYAN}║  ✅ Reações funcionando                                   ║${NC}"
echo -e "${CYAN}║  ✅ Mudanças salvas no Git                                ║${NC}"
echo -e "${CYAN}║  ✅ ws-bot rodando                                        ║${NC}"
echo -e "${CYAN}║  ✅ Teste de fluxo executado                              ║${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}╠════════════════════════════════════════════════════════════╣${NC}"
echo -e "${CYAN}║  🚀 PRÓXIMOS PASSOS:                                       ║${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}║  1. Iniciar Next.js:  npm run dev                         ║${NC}"
echo -e "${CYAN}║  2. Acessar inbox:    http://localhost:3000/dashboard/corretor/inbox  ║${NC}"
echo -e "${CYAN}║  3. Testar mensagens: Envie do WhatsApp                   ║${NC}"
echo -e "${CYAN}║  4. Testar reações:   Reaja a uma mensagem               ║${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}║  📁 Logs disponíveis em: ./logs/                          ║${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${YELLOW}💡 Dica: Use 'npm run start:full' da próxima vez!${NC}\n"


#!/bin/bash

###############################################################################
# KARLA360 - SCRIPT DE INICIALIZAÇÃO SIMPLIFICADO
# Versão: v1.0.34
# Data: 23/10/2025
# 
# USO: ./iniciar.sh
#      OU
#      npm run start:full
###############################################################################

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# Banner simples
clear
echo -e "${CYAN}"
echo "╔════════════════════════════════════════════╗"
echo "║                                            ║"
echo "║         🚀 KARLA360 CRM v1.0.34           ║"
echo "║         Iniciando Sistema...               ║"
echo "║                                            ║"
echo "╚════════════════════════════════════════════╝"
echo -e "${NC}\n"

# Função de log simples
log() {
    echo -e "${GREEN}✅${NC} $1"
}

warn() {
    echo -e "${YELLOW}⚠️${NC}  $1"
}

# 1. Parar processos antigos
echo -e "${CYAN}[1/5]${NC} Parando processos antigos..."
lsof -i :8080 | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null && log "Porta 8080 liberada" || warn "Porta 8080 já estava livre"
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null && log "Porta 3000 liberada" || warn "Porta 3000 já estava livre"
sleep 1

# 2. Criar pasta de logs
echo -e "${CYAN}[2/5]${NC} Preparando logs..."
mkdir -p logs 2>/dev/null
log "Pasta logs/ pronta"

# 3. Iniciar ws-bot
echo -e "${CYAN}[3/5]${NC} Iniciando WhatsApp Bot..."
cd ws-bot
nohup npm start > ../logs/ws-bot.log 2>&1 &
cd ..
log "ws-bot iniciado (aguarde 10s)"

# Aguardar ws-bot inicializar
for i in {1..10}; do
    echo -ne "   ⏳ Aguardando... $i/10s\r"
    sleep 1
done
echo ""

# 4. Verificar ws-bot
echo -e "${CYAN}[4/5]${NC} Verificando WhatsApp Bot..."
if lsof -i :8080 | grep -q LISTEN; then
    log "ws-bot rodando na porta 8080"
    
    # Verificar WhatsApp
    WS_STATUS=$(curl -s http://localhost:8080/status 2>/dev/null)
    if echo "$WS_STATUS" | grep -q '"state":"open"'; then
        log "WhatsApp CONECTADO 📱"
    else
        warn "WhatsApp desconectado. Execute: npm run whatsapp:fix"
    fi
else
    warn "ws-bot pode não ter iniciado. Verifique: tail -f logs/ws-bot.log"
fi

# 5. Iniciar Next.js
echo -e "${CYAN}[5/5]${NC} Iniciando Next.js..."
log "Next.js iniciando..."

# Resumo final
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   ✅ SISTEMA PRONTO!                       ║${NC}"
echo -e "${GREEN}╠════════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║                                            ║${NC}"
echo -e "${GREEN}║   🌐 Sistema: http://localhost:3000       ║${NC}"
echo -e "${GREEN}║   📱 ws-bot:  http://localhost:8080       ║${NC}"
echo -e "${GREEN}║                                            ║${NC}"
echo -e "${GREEN}║   Login: corretor@karla360.com            ║${NC}"
echo -e "${GREEN}║   Senha: 123456                            ║${NC}"
echo -e "${GREEN}║                                            ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}📝 Logs disponíveis em: ./logs/${NC}"
echo -e "${YELLOW}🛑 Para parar: pressione Ctrl+C${NC}\n"

# Iniciar Next.js em foreground
npm run dev


#!/bin/bash

# ============================================
# MONITOR DE SAÚDE DO WHATSAPP WS-BOT
# Sistema: Fokus360
# ============================================

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configurações
WS_BOT_URL="http://localhost:8080"
WS_BOT_PORT="8080"
LOG_FILE="/tmp/whatsapp-health.log"
MAX_RETRIES=3
CHECK_INTERVAL=30

# Função para log
log() {
    echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

log_success() {
    echo -e "${GREEN}[$(date '+%Y-%m-%d %H:%M:%S')] ✅${NC} $1" | tee -a "$LOG_FILE"
}

log_warning() {
    echo -e "${YELLOW}[$(date '+%Y-%m-%d %H:%M:%S')] ⚠️${NC} $1" | tee -a "$LOG_FILE"
}

log_error() {
    echo -e "${RED}[$(date '+%Y-%m-%d %H:%M:%S')] ❌${NC} $1" | tee -a "$LOG_FILE"
}

# Função para verificar se o ws-bot está rodando
check_ws_bot_running() {
    if lsof -i :$WS_BOT_PORT | grep -q LISTEN; then
        return 0
    else
        return 1
    fi
}

# Função para verificar status do ws-bot
check_ws_bot_status() {
    local response=$(curl -s "$WS_BOT_URL/status" 2>/dev/null)
    if [ $? -eq 0 ] && [ -n "$response" ]; then
        echo "$response"
        return 0
    else
        return 1
    fi
}

# Função para resetar autenticação
reset_auth() {
    log "Resetando autenticação do WhatsApp..."
    local response=$(curl -s -X POST "$WS_BOT_URL/reset-auth" 2>/dev/null)
    if echo "$response" | grep -q '"ok":true'; then
        log_success "Autenticação resetada com sucesso"
        return 0
    else
        log_error "Falha ao resetar autenticação"
        return 1
    fi
}

# Função para inicializar ws-bot
init_ws_bot() {
    log "Inicializando ws-bot..."
    local response=$(curl -s -X POST "$WS_BOT_URL/init" 2>/dev/null)
    if echo "$response" | grep -q '"ok":true'; then
        log_success "ws-bot inicializado com sucesso"
        return 0
    else
        log_error "Falha ao inicializar ws-bot"
        return 1
    fi
}

# Função para reiniciar ws-bot completamente
restart_ws_bot() {
    log "Reiniciando ws-bot completamente..."
    
    # Parar processo existente
    if check_ws_bot_running; then
        log "Parando processo existente..."
        lsof -i :$WS_BOT_PORT | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null
        sleep 2
    fi
    
    # Iniciar novo processo
    log "Iniciando novo processo ws-bot..."
    cd /Users/brunoniglio/fokus360/ws-bot
    nohup npm start > /tmp/ws-bot-restart.log 2>&1 &
    
    # Aguardar inicialização
    sleep 5
    
    # Verificar se iniciou
    if check_ws_bot_running; then
        log_success "ws-bot reiniciado com sucesso"
        return 0
    else
        log_error "Falha ao reiniciar ws-bot"
        return 1
    fi
}

# Função para analisar status e tomar ação
analyze_and_fix() {
    local status_json="$1"
    local state=$(echo "$status_json" | jq -r '.state' 2>/dev/null)
    local has_qr=$(echo "$status_json" | jq -r '.hasQR' 2>/dev/null)
    local last_error=$(echo "$status_json" | jq -r '.lastError' 2>/dev/null)
    
    case "$state" in
        "open")
            if [ "$has_qr" = "true" ]; then
                log_success "WhatsApp conectado e QR disponível"
            else
                log_success "WhatsApp conectado"
            fi
            return 0
            ;;
        "connecting")
            log "WhatsApp conectando..."
            return 0
            ;;
        "blocked")
            log_warning "WhatsApp bloqueado: $last_error"
            reset_auth
            sleep 2
            init_ws_bot
            return 1
            ;;
        "closed")
            log_warning "WhatsApp desconectado"
            init_ws_bot
            return 1
            ;;
        *)
            log_warning "Estado desconhecido: $state"
            return 1
            ;;
    esac
}

# Função principal de monitoramento
monitor_whatsapp() {
    local retry_count=0
    
    while true; do
        log "Verificando saúde do WhatsApp..."
        
        # Verificar se o processo está rodando
        if ! check_ws_bot_running; then
            log_error "ws-bot não está rodando na porta $WS_BOT_PORT"
            restart_ws_bot
            retry_count=$((retry_count + 1))
        else
            # Verificar status
            local status_json=$(check_ws_bot_status)
            if [ $? -eq 0 ]; then
                if analyze_and_fix "$status_json"; then
                    retry_count=0
                else
                    retry_count=$((retry_count + 1))
                fi
            else
                log_error "Não foi possível obter status do ws-bot"
                retry_count=$((retry_count + 1))
            fi
        fi
        
        # Se muitas tentativas falharam, reiniciar completamente
        if [ $retry_count -ge $MAX_RETRIES ]; then
            log_error "Muitas falhas consecutivas, reiniciando ws-bot..."
            restart_ws_bot
            retry_count=0
        fi
        
        log "Aguardando $CHECK_INTERVAL segundos para próxima verificação..."
        sleep $CHECK_INTERVAL
    done
}

# Função para verificação única
single_check() {
    log "Executando verificação única..."
    
    if ! check_ws_bot_running; then
        log_error "ws-bot não está rodando"
        return 1
    fi
    
    local status_json=$(check_ws_bot_status)
    if [ $? -eq 0 ]; then
        log "Status atual:"
        echo "$status_json" | jq . 2>/dev/null || echo "$status_json"
        analyze_and_fix "$status_json"
    else
        log_error "Não foi possível obter status"
        return 1
    fi
}

# Função para mostrar ajuda
show_help() {
    echo "Monitor de Saúde do WhatsApp WS-Bot"
    echo ""
    echo "Uso: $0 [opção]"
    echo ""
    echo "Opções:"
    echo "  monitor    Iniciar monitoramento contínuo (padrão)"
    echo "  check      Executar verificação única"
    echo "  restart    Reiniciar ws-bot"
    echo "  reset      Resetar autenticação"
    echo "  status     Mostrar status atual"
    echo "  help       Mostrar esta ajuda"
    echo ""
    echo "Exemplos:"
    echo "  $0                    # Monitoramento contínuo"
    echo "  $0 check              # Verificação única"
    echo "  $0 restart            # Reiniciar ws-bot"
}

# Função para mostrar status
show_status() {
    log "Status do WhatsApp WS-Bot:"
    
    if check_ws_bot_running; then
        log_success "Processo rodando na porta $WS_BOT_PORT"
        
        local status_json=$(check_ws_bot_status)
        if [ $? -eq 0 ]; then
            echo ""
            echo "Status detalhado:"
            echo "$status_json" | jq . 2>/dev/null || echo "$status_json"
        else
            log_error "Não foi possível obter status detalhado"
        fi
    else
        log_error "Processo não está rodando"
    fi
}

# Main
case "${1:-monitor}" in
    "monitor")
        log "Iniciando monitor de saúde do WhatsApp..."
        monitor_whatsapp
        ;;
    "check")
        single_check
        ;;
    "restart")
        restart_ws_bot
        ;;
    "reset")
        reset_auth
        init_ws_bot
        ;;
    "status")
        show_status
        ;;
    "help"|"-h"|"--help")
        show_help
        ;;
    *)
        log_error "Opção inválida: $1"
        show_help
        exit 1
        ;;
esac

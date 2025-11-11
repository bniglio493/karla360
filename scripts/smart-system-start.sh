#!/bin/bash

# ============================================
# INICIALIZADOR INTELIGENTE DO SISTEMA
# Sistema: Fokus360
# ============================================

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configurações
PROJECT_ROOT="/Users/brunoniglio/fokus360"
WS_BOT_PORT="8080"
NEXTJS_PORT="3000"
HEALTH_MONITOR_SCRIPT="$PROJECT_ROOT/scripts/whatsapp-health-monitor.sh"

# Função para log
log() {
    echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[$(date '+%Y-%m-%d %H:%M:%S')] ✅${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[$(date '+%Y-%m-%d %H:%M:%S')] ⚠️${NC} $1"
}

log_error() {
    echo -e "${RED}[$(date '+%Y-%m-%d %H:%M:%S')] ❌${NC} $1"
}

log_info() {
    echo -e "${CYAN}[$(date '+%Y-%m-%d %H:%M:%S')] ℹ️${NC} $1"
}

# Função para verificar se uma porta está em uso
check_port() {
    local port=$1
    if lsof -i :$port | grep -q LISTEN; then
        return 0
    else
        return 1
    fi
}

# Função para liberar porta
free_port() {
    local port=$1
    log "Liberando porta $port..."
    lsof -i :$port | grep LISTEN | awk '{print $2}' | xargs kill -9 2>/dev/null
    sleep 2
}

# Função para verificar saúde do ws-bot
check_ws_bot_health() {
    local response=$(curl -s "http://localhost:$WS_BOT_PORT/status" 2>/dev/null)
    if [ $? -eq 0 ] && [ -n "$response" ]; then
        local state=$(echo "$response" | jq -r '.state' 2>/dev/null)
        case "$state" in
            "open"|"connecting")
                return 0
                ;;
            "blocked"|"closed")
                return 1
                ;;
            *)
                return 1
                ;;
        esac
    else
        return 1
    fi
}

# Função para iniciar ws-bot com verificação de saúde
start_ws_bot() {
    log "Iniciando ws-bot..."
    
    cd "$PROJECT_ROOT/ws-bot"
    
    # Verificar se já está rodando e saudável
    if check_port $WS_BOT_PORT && check_ws_bot_health; then
        log_success "ws-bot já está rodando e saudável"
        return 0
    fi
    
    # Liberar porta se necessário
    if check_port $WS_BOT_PORT; then
        log_warning "Porta $WS_BOT_PORT ocupada, liberando..."
        free_port $WS_BOT_PORT
    fi
    
    # Iniciar ws-bot
    log "Iniciando novo processo ws-bot..."
    nohup npm start > /tmp/ws-bot-startup.log 2>&1 &
    
    # Aguardar inicialização
    log "Aguardando inicialização do ws-bot..."
    for i in {1..10}; do
        sleep 2
        if check_port $WS_BOT_PORT; then
            log_success "ws-bot iniciado na porta $WS_BOT_PORT"
            
            # Verificar saúde após inicialização
            sleep 3
            if check_ws_bot_health; then
                log_success "ws-bot está saudável"
                return 0
            else
                log_warning "ws-bot iniciado mas não saudável, tentando corrigir..."
                "$HEALTH_MONITOR_SCRIPT" reset
                return 0
            fi
        fi
    done
    
    log_error "Falha ao iniciar ws-bot"
    return 1
}

# Função para iniciar Next.js
start_nextjs() {
    log "Iniciando Next.js..."
    
    cd "$PROJECT_ROOT"
    
    # Verificar se já está rodando
    if check_port $NEXTJS_PORT; then
        log_success "Next.js já está rodando na porta $NEXTJS_PORT"
        return 0
    fi
    
    # Liberar porta se necessário
    if check_port $NEXTJS_PORT; then
        log_warning "Porta $NEXTJS_PORT ocupada, liberando..."
        free_port $NEXTJS_PORT
    fi
    
    # Iniciar Next.js
    log "Iniciando Next.js..."
    nohup npm run dev > /tmp/nextjs-startup.log 2>&1 &
    
    # Aguardar inicialização
    log "Aguardando inicialização do Next.js..."
    for i in {1..15}; do
        sleep 2
        if curl -s "http://localhost:$NEXTJS_PORT" > /dev/null 2>&1; then
            log_success "Next.js iniciado na porta $NEXTJS_PORT"
            return 0
        fi
    done
    
    log_error "Falha ao iniciar Next.js"
    return 1
}

# Função para iniciar monitor de saúde em background
start_health_monitor() {
    log "Iniciando monitor de saúde do WhatsApp..."
    
    # Verificar se já está rodando
    if pgrep -f "whatsapp-health-monitor" > /dev/null; then
        log_success "Monitor de saúde já está rodando"
        return 0
    fi
    
    # Iniciar monitor em background
    nohup "$HEALTH_MONITOR_SCRIPT" monitor > /tmp/whatsapp-monitor.log 2>&1 &
    
    sleep 2
    if pgrep -f "whatsapp-health-monitor" > /dev/null; then
        log_success "Monitor de saúde iniciado"
        return 0
    else
        log_error "Falha ao iniciar monitor de saúde"
        return 1
    fi
}

# Função para mostrar status do sistema
show_system_status() {
    echo ""
    echo -e "${CYAN}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║                    STATUS DO SISTEMA                        ║${NC}"
    echo -e "${CYAN}╠══════════════════════════════════════════════════════════════╣${NC}"
    
    # Status Next.js
    if check_port $NEXTJS_PORT; then
        echo -e "${CYAN}║  🟢 Next.js:     http://localhost:$NEXTJS_PORT                    ║${NC}"
    else
        echo -e "${CYAN}║  🔴 Next.js:     Não está rodando                              ║${NC}"
    fi
    
    # Status ws-bot
    if check_port $WS_BOT_PORT; then
        if check_ws_bot_health; then
            echo -e "${CYAN}║  🟢 ws-bot:      http://localhost:$WS_BOT_PORT (Saudável)         ║${NC}"
        else
            echo -e "${CYAN}║  🟡 ws-bot:      http://localhost:$WS_BOT_PORT (Problemas)         ║${NC}"
        fi
    else
        echo -e "${CYAN}║  🔴 ws-bot:      Não está rodando                              ║${NC}"
    fi
    
    # Status monitor
    if pgrep -f "whatsapp-health-monitor" > /dev/null; then
        echo -e "${CYAN}║  🟢 Monitor:     Ativo                                        ║${NC}"
    else
        echo -e "${CYAN}║  🔴 Monitor:     Inativo                                      ║${NC}"
    fi
    
    echo -e "${CYAN}╚══════════════════════════════════════════════════════════════╝${NC}"
    echo ""
}

# Função para parar todos os serviços
stop_all_services() {
    log "Parando todos os serviços..."
    
    # Parar monitor de saúde
    pkill -f "whatsapp-health-monitor" 2>/dev/null
    log "Monitor de saúde parado"
    
    # Parar ws-bot
    if check_port $WS_BOT_PORT; then
        free_port $WS_BOT_PORT
        log "ws-bot parado"
    fi
    
    # Parar Next.js
    if check_port $NEXTJS_PORT; then
        free_port $NEXTJS_PORT
        log "Next.js parado"
    fi
    
    log_success "Todos os serviços parados"
}

# Função principal
main() {
    case "${1:-start}" in
        "start")
            log_info "Iniciando sistema Fokus360..."
            
            # Iniciar ws-bot primeiro
            if start_ws_bot; then
                log_success "ws-bot iniciado com sucesso"
            else
                log_error "Falha ao iniciar ws-bot"
                exit 1
            fi
            
            # Iniciar Next.js
            if start_nextjs; then
                log_success "Next.js iniciado com sucesso"
            else
                log_error "Falha ao iniciar Next.js"
                exit 1
            fi
            
            # Iniciar monitor de saúde
            if start_health_monitor; then
                log_success "Monitor de saúde iniciado"
            else
                log_warning "Monitor de saúde não pôde ser iniciado"
            fi
            
            # Mostrar status final
            show_system_status
            
            log_success "Sistema iniciado com sucesso!"
            log_info "Para parar o sistema: $0 stop"
            log_info "Para ver status: $0 status"
            ;;
            
        "stop")
            stop_all_services
            ;;
            
        "restart")
            log_info "Reiniciando sistema..."
            stop_all_services
            sleep 3
            main start
            ;;
            
        "status")
            show_system_status
            ;;
            
        "help"|"-h"|"--help")
            echo "Sistema Fokus360 - Inicializador Inteligente"
            echo ""
            echo "Uso: $0 [comando]"
            echo ""
            echo "Comandos:"
            echo "  start     Iniciar todos os serviços (padrão)"
            echo "  stop      Parar todos os serviços"
            echo "  restart   Reiniciar todos os serviços"
            echo "  status    Mostrar status do sistema"
            echo "  help      Mostrar esta ajuda"
            echo ""
            echo "Exemplos:"
            echo "  $0                # Iniciar sistema"
            echo "  $0 stop           # Parar sistema"
            echo "  $0 restart        # Reiniciar sistema"
            echo "  $0 status         # Ver status"
            ;;
            
        *)
            log_error "Comando inválido: $1"
            echo "Use '$0 help' para ver os comandos disponíveis"
            exit 1
            ;;
    esac
}

# Executar função principal
main "$@"

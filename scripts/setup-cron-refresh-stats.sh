#!/bin/bash

# Script para configurar cron job de refresh automático de stats
# Executa: ./scripts/setup-cron-refresh-stats.sh

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CRON_JOB="*/15 * * * * cd ${PROJECT_DIR} && npm run refresh:stats >> /tmp/refresh-stats.log 2>&1"

echo "🔧 Configurando cron job para refresh automático de stats..."
echo ""
echo "Cron job que será adicionado:"
echo "${CRON_JOB}"
echo ""

# Verificar se já existe
if crontab -l 2>/dev/null | grep -q "refresh:stats"; then
    echo "⚠️  Cron job já existe. Deseja atualizar? (s/n)"
    read -r response
    if [[ ! "$response" =~ ^[Ss]$ ]]; then
        echo "❌ Operação cancelada."
        exit 0
    fi
    # Remover job antigo
    crontab -l 2>/dev/null | grep -v "refresh:stats" | crontab -
fi

# Adicionar novo job
(crontab -l 2>/dev/null; echo "${CRON_JOB}") | crontab -

echo "✅ Cron job configurado com sucesso!"
echo ""
echo "Para verificar: crontab -l"
echo "Para remover: crontab -e (e remover a linha)"
echo ""
echo "Logs serão salvos em: /tmp/refresh-stats.log"


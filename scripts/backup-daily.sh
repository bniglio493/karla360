#!/bin/bash

# Script de Backup Diário
# Data: 05/11/2025
# Uso: ./scripts/backup-daily.sh

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Diretório do projeto
PROJECT_DIR="/Users/brunoniglio/fokus360"
BACKUP_DIR="/Users/brunoniglio/fokus360_backups"

# Criar diretório de backups se não existir
mkdir -p "$BACKUP_DIR"

# Data e hora para nome do backup
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="fokus360_backup_${TIMESTAMP}"

echo -e "${GREEN}🔄 Iniciando backup diário...${NC}"
echo -e "${YELLOW}Data: $(date '+%d/%m/%Y %H:%M:%S')${NC}"
echo ""

# 1. Backup do código (Git)
echo -e "${GREEN}📦 Fazendo commit do código...${NC}"
cd "$PROJECT_DIR"
git add .
git commit -m "backup: $(date +%Y%m%d_%H%M%S) - backup diário automático" || echo "Nenhuma mudança para commitar"
git push origin main || echo "Erro ao fazer push (pode ser normal se não houver mudanças)"

# 2. Backup completo do diretório
echo -e "${GREEN}📁 Criando backup completo do diretório...${NC}"
cp -r "$PROJECT_DIR" "$BACKUP_DIR/$BACKUP_NAME"

# 3. Remover backups antigos (manter apenas últimos 7 dias)
echo -e "${GREEN}🧹 Limpando backups antigos (mantendo últimos 7 dias)...${NC}"
find "$BACKUP_DIR" -maxdepth 1 -type d -name "fokus360_backup_*" -mtime +7 -exec rm -rf {} \;

# 4. Criar arquivo de log
echo -e "${GREEN}📝 Criando log do backup...${NC}"
LOG_FILE="$BACKUP_DIR/backup_log.txt"
echo "[$(date '+%d/%m/%Y %H:%M:%S')] Backup criado: $BACKUP_NAME" >> "$LOG_FILE"

# 5. Estatísticas
BACKUP_SIZE=$(du -sh "$BACKUP_DIR/$BACKUP_NAME" | cut -f1)
BACKUP_COUNT=$(find "$BACKUP_DIR" -maxdepth 1 -type d -name "fokus360_backup_*" | wc -l | tr -d ' ')

echo ""
echo -e "${GREEN}✅ Backup concluído com sucesso!${NC}"
echo -e "${GREEN}📦 Nome: $BACKUP_NAME${NC}"
echo -e "${GREEN}💾 Tamanho: $BACKUP_SIZE${NC}"
echo -e "${GREEN}📊 Total de backups: $BACKUP_COUNT${NC}"
echo -e "${GREEN}📍 Local: $BACKUP_DIR/$BACKUP_NAME${NC}"
echo ""


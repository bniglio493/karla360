#!/bin/bash

# Script de backup completo do projeto
# Cria backup de código, configurações e database schema

BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_NAME="fokus360_backup_${TIMESTAMP}"
BACKUP_PATH="${BACKUP_DIR}/${BACKUP_NAME}"

echo "📦 Criando backup completo..."
echo ""

# Criar diretório de backups se não existir
mkdir -p "${BACKUP_DIR}"

# Criar estrutura do backup
mkdir -p "${BACKUP_PATH}"/{code,database,config,logs}

# 1. Backup do código (ignorando node_modules e .next)
echo "📁 Copiando código fonte..."
rsync -av --exclude='node_modules' \
          --exclude='.next' \
          --exclude='.git' \
          --exclude='baileys_session' \
          --exclude='whatsapp_sessions' \
          --exclude='ws-bot/node_modules' \
          --exclude='ws-bot/.next' \
          --exclude='backups' \
          --exclude='logs' \
          --exclude='*.log' \
          --exclude='temp' \
          ./ "${BACKUP_PATH}/code/" > /dev/null 2>&1

# 2. Backup do schema do banco (Supabase migrations)
echo "🗄️  Copiando migrations do banco..."
if [ -d "./supabase/migrations" ]; then
  cp -r ./supabase/migrations "${BACKUP_PATH}/database/"
fi

# Backup de tipos do banco se existir
if [ -f "./src/lib/database.types.ts" ] || [ -f "./lib/database.types.ts" ]; then
  cp ./src/lib/database.types.ts "${BACKUP_PATH}/database/" 2>/dev/null || \
  cp ./lib/database.types.ts "${BACKUP_PATH}/database/" 2>/dev/null || true
fi

# 3. Backup de configurações importantes
echo "⚙️  Copiando configurações..."
for file in package.json package-lock.json next.config.js tsconfig.json tailwind.config.js jest.config.js .env.example; do
  if [ -f "./${file}" ]; then
    cp "./${file}" "${BACKUP_PATH}/config/"
  fi
done

# 4. Backup de documentação crítica
echo "📚 Copiando documentação..."
for file in PLANO_ESTABILIZACAO_PRODUCAO.md INVENTORY.md INICIO_DIARIO.md README.md; do
  if [ -f "./${file}" ]; then
    cp "./${file}" "${BACKUP_PATH}/"
  fi
done

# 5. Criar arquivo de informações do backup
echo "📝 Criando informações do backup..."
cat > "${BACKUP_PATH}/BACKUP_INFO.txt" << EOF
FOKUS360 - BACKUP COMPLETO
==========================
Data/Hora: $(date)
Versão Git: $(git rev-parse --short HEAD 2>/dev/null || echo 'N/A')
Branch: $(git branch --show-current 2>/dev/null || echo 'N/A')
Tag: v1.0.40-fase3-completa
FASE: 3 (Otimização e Performance) - COMPLETA

Conteúdo do Backup:
- Código fonte completo (sem node_modules)
- Migrations do banco de dados
- Configurações do projeto
- Documentação crítica

Para restaurar:
1. Copiar conteúdo de code/ para raiz do projeto
2. Restaurar migrations de database/migrations/
3. Instalar dependências: npm install
4. Executar migrations: supabase db push

Próximo passo: FASE 4 - Integrações Completas
EOF

# 6. Criar arquivo compactado (opcional)
echo "🗜️  Compactando backup..."
cd "${BACKUP_DIR}"
tar -czf "${BACKUP_NAME}.tar.gz" "${BACKUP_NAME}" 2>/dev/null || zip -r "${BACKUP_NAME}.zip" "${BACKUP_NAME}" > /dev/null 2>&1 || echo "⚠️  Não foi possível compactar (pode ser manualmente)"

cd - > /dev/null

# 7. Estatísticas do backup
BACKUP_SIZE=$(du -sh "${BACKUP_PATH}" | cut -f1)
COMPRESSED_SIZE=$(du -sh "${BACKUP_DIR}/${BACKUP_NAME}.tar.gz" 2>/dev/null | cut -f1 || du -sh "${BACKUP_DIR}/${BACKUP_NAME}.zip" 2>/dev/null | cut -f1 || echo 'N/A')

echo ""
echo "✅ Backup criado com sucesso!"
echo ""
echo "📦 Informações:"
echo "   Nome: ${BACKUP_NAME}"
echo "   Localização: ${BACKUP_PATH}"
echo "   Tamanho: ${BACKUP_SIZE}"
if [ -f "${BACKUP_DIR}/${BACKUP_NAME}.tar.gz" ] || [ -f "${BACKUP_DIR}/${BACKUP_NAME}.zip" ]; then
  echo "   Compactado: ${COMPRESSED_SIZE}"
fi
echo ""
echo "📋 Detalhes: ${BACKUP_PATH}/BACKUP_INFO.txt"
echo ""









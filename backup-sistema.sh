#!/bin/bash

# 🛡️ SCRIPT DE BACKUP COMPLETO DO SISTEMA
# Executar ANTES de qualquer mudança importante!

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🛡️  BACKUP COMPLETO DO SISTEMA FOKUS360"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Criar pasta de backup com timestamp
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="backup/backup_${TIMESTAMP}"
mkdir -p "$BACKUP_DIR"

echo "📁 Pasta de backup: $BACKUP_DIR"
echo ""

# 1. Backup do banco de dados
echo "1️⃣  Fazendo backup do banco de dados..."
npx supabase db dump -f "${BACKUP_DIR}/database.sql"
if [ $? -eq 0 ]; then
    echo "   ✅ Banco de dados salvo!"
else
    echo "   ❌ Erro ao fazer backup do banco!"
    exit 1
fi
echo ""

# 2. Backup das migrations
echo "2️⃣  Copiando migrations..."
cp -r supabase/migrations "${BACKUP_DIR}/"
echo "   ✅ Migrations copiadas!"
echo ""

# 3. Backup do .env.local
echo "3️⃣  Salvando configurações (.env.local)..."
if [ -f .env.local ]; then
    cp .env.local "${BACKUP_DIR}/env.local.backup"
    echo "   ✅ .env.local salvo!"
else
    echo "   ⚠️  .env.local não encontrado"
fi
echo ""

# 4. Commit do código atual
echo "4️⃣  Fazendo commit do código atual..."
git add .
git commit -m "backup: Estado do sistema antes de mudanças (${TIMESTAMP})" || echo "   ℹ️  Nada para commitar (código já está salvo)"
echo "   ✅ Código commitado!"
echo ""

# 5. Criar tag de versão
echo "5️⃣  Criando tag de versão..."
TAG_NAME="backup-${TIMESTAMP}"
git tag -a "$TAG_NAME" -m "Backup automático do sistema - ${TIMESTAMP}"
echo "   ✅ Tag criada: $TAG_NAME"
echo ""

# 6. Salvar informações do backup
echo "6️⃣  Salvando informações do backup..."
cat > "${BACKUP_DIR}/README.txt" << EOF
🛡️ BACKUP DO SISTEMA FOKUS360
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Data: $(date)
Tag Git: $TAG_NAME

📁 CONTEÚDO:
- database.sql         → Dump completo do banco Supabase
- migrations/          → Todas as migrations SQL
- env.local.backup     → Configurações do .env.local

🔄 COMO RESTAURAR:

1. Restaurar banco de dados:
   npx supabase db reset
   psql -h localhost -U postgres -d postgres -f ${BACKUP_DIR}/database.sql

2. Restaurar código:
   git checkout $TAG_NAME

3. Restaurar .env.local:
   cp ${BACKUP_DIR}/env.local.backup .env.local

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
echo "   ✅ README.txt criado!"
echo ""

# Resumo final
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ BACKUP COMPLETO REALIZADO COM SUCESSO!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📁 Localização: $BACKUP_DIR"
echo "🏷️  Tag Git: $TAG_NAME"
echo ""
echo "🔄 Para restaurar, veja: ${BACKUP_DIR}/README.txt"
echo ""
echo "✅ Agora você pode fazer mudanças com segurança!"
echo "   Se algo der errado, é só executar:"
echo "   ./restaurar-backup.sh $BACKUP_DIR"
echo ""



#!/bin/bash

# 🔄 SCRIPT DE RESTAURAÇÃO DE BACKUP
# Usa este script se algo der errado!

if [ -z "$1" ]; then
    echo "❌ Erro: Especifique a pasta de backup!"
    echo ""
    echo "Uso: ./restaurar-backup.sh backup/backup_YYYYMMDD_HHMMSS"
    echo ""
    echo "📁 Backups disponíveis:"
    ls -dt backup/backup_* 2>/dev/null | head -5
    exit 1
fi

BACKUP_DIR="$1"

if [ ! -d "$BACKUP_DIR" ]; then
    echo "❌ Erro: Pasta de backup não encontrada: $BACKUP_DIR"
    exit 1
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔄 RESTAURAÇÃO DE BACKUP - FOKUS360"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📁 Backup a restaurar: $BACKUP_DIR"
echo ""
echo "⚠️  ATENÇÃO: Isso vai SOBRESCREVER o estado atual!"
echo ""
read -p "Tem certeza? (digite 'SIM' para confirmar): " confirmacao

if [ "$confirmacao" != "SIM" ]; then
    echo "❌ Restauração cancelada."
    exit 0
fi

echo ""
echo "🔄 Iniciando restauração..."
echo ""

# 1. Restaurar código via Git
echo "1️⃣  Restaurando código..."
TAG_NAME=$(basename "$BACKUP_DIR" | sed 's/backup_/backup-/')
git checkout "$TAG_NAME" 2>/dev/null
if [ $? -eq 0 ]; then
    echo "   ✅ Código restaurado para tag: $TAG_NAME"
else
    echo "   ⚠️  Tag não encontrada, pulando..."
fi
echo ""

# 2. Restaurar .env.local
echo "2️⃣  Restaurando .env.local..."
if [ -f "${BACKUP_DIR}/env.local.backup" ]; then
    cp "${BACKUP_DIR}/env.local.backup" .env.local
    echo "   ✅ .env.local restaurado!"
else
    echo "   ⚠️  .env.local backup não encontrado"
fi
echo ""

# 3. Restaurar banco de dados
echo "3️⃣  Restaurando banco de dados..."
echo "   ⚠️  Isso vai apagar TODOS os dados atuais!"
read -p "   Continuar? (digite 'SIM'): " db_confirm

if [ "$db_confirm" = "SIM" ]; then
    echo "   🔄 Resetando banco..."
    npx supabase db reset
    
    echo "   🔄 Restaurando dados do backup..."
    PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -f "${BACKUP_DIR}/database.sql" > /dev/null 2>&1
    
    if [ $? -eq 0 ]; then
        echo "   ✅ Banco de dados restaurado!"
    else
        echo "   ❌ Erro ao restaurar banco de dados!"
        echo "   💡 Tente manualmente:"
        echo "      npx supabase db reset"
        echo "      psql -h localhost -U postgres -d postgres -f ${BACKUP_DIR}/database.sql"
    fi
else
    echo "   ⏭️  Pulando restauração do banco"
fi
echo ""

# 4. Reinstalar dependências (caso necessário)
echo "4️⃣  Verificando dependências..."
if [ -f "package.json" ]; then
    echo "   🔄 Instalando dependências..."
    npm install > /dev/null 2>&1
    echo "   ✅ Dependências atualizadas!"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ RESTAURAÇÃO CONCLUÍDA!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🚀 Próximos passos:"
echo "   1. Iniciar Supabase: npx supabase start"
echo "   2. Iniciar Next.js: npm run dev"
echo "   3. Testar o sistema"
echo ""
echo "✅ Sistema restaurado para o backup de: $BACKUP_DIR"
echo ""



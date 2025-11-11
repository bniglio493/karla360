#!/bin/bash

# Script para preparar o sistema para teste de criação automática de leads
# Data: 05/11/2025

echo "🔧 Preparando sistema para teste..."
echo ""

# 1. Compilar ws-bot com as correções
echo "📦 [1/4] Compilando ws-bot com correções..."
cd ws-bot
npm run build
if [ $? -eq 0 ]; then
    echo "✅ ws-bot compilado com sucesso!"
else
    echo "❌ Erro ao compilar ws-bot"
    exit 1
fi
cd ..

# 2. Verificar se há processos ws-bot rodando
echo ""
echo "🔍 [2/4] Verificando processos ws-bot..."
WS_BOT_PID=$(lsof -ti :8080)
if [ ! -z "$WS_BOT_PID" ]; then
    echo "⚠️  ws-bot já está rodando (PID: $WS_BOT_PID)"
    echo "💡 Para reiniciar, pare primeiro: kill $WS_BOT_PID"
    echo "   Ou deixe rodando se quiser usar o atual"
else
    echo "✅ Nenhum ws-bot rodando"
fi

# 3. Verificar migrations aplicadas
echo ""
echo "📊 [3/4] Verificando migrations..."
npx supabase migration list | tail -5
echo ""

# 4. Criar resumo
echo "✅ [4/4] Preparação concluída!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 PRÓXIMOS PASSOS PARA TESTAR:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1️⃣  Iniciar ws-bot (se não estiver rodando):"
echo "   cd ws-bot && npm start"
echo "   ou"
echo "   cd ws-bot && npm run dev"
echo ""
echo "2️⃣  Verificar se Next.js está rodando:"
echo "   http://localhost:3000"
echo ""
echo "3️⃣  Enviar uma mensagem pelo WhatsApp para o número conectado"
echo ""
echo "4️⃣  Verificar logs do servidor (terminal onde Next.js está rodando):"
echo "   - Procure por: '📥 [INGEST] API chamada!'"
echo "   - Procure por: '✅ [INGEST] Mensagem inserida com sucesso'"
echo "   - Procure por: '✅ [INGEST] Lead criado pelo trigger!'"
echo ""
echo "5️⃣  Verificar no CRM:"
echo "   http://localhost:3000/dashboard/corretor/crm"
echo "   - Deve aparecer um novo lead em 'Novos Leads Manual'"
echo ""
echo "6️⃣  Verificar diagnóstico:"
echo "   curl http://localhost:3000/api/admin/check-recent-messages"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""





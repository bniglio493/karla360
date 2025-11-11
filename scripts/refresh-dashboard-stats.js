#!/usr/bin/env node

/**
 * Script para atualizar views materializadas de dashboard
 * 
 * Pode ser executado manualmente ou configurado em cron
 * 
 * Exemplos de cron (adicionar ao crontab):
 * - A cada 15 minutos: 0,15,30,45 * * * * cd /path/to/project && npm run refresh:stats
 * - A cada hora: 0 * * * * cd /path/to/project && npm run refresh:stats
 */

const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

if (!supabaseKey) {
  console.error('❌ Erro: SUPABASE_SERVICE_ROLE_KEY ou NEXT_PUBLIC_SUPABASE_ANON_KEY não configurado')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function refreshStats() {
  console.log('🔄 Atualizando views materializadas...')
  
  try {
    // Atualizar stats de leads
    console.log('  📊 Atualizando stats de leads...')
    const { error: leadError } = await supabase.rpc('refresh_lead_stats')
    
    if (leadError) {
      console.error('  ❌ Erro ao atualizar lead stats:', leadError.message)
      return false
    }
    console.log('  ✅ Lead stats atualizados')
    
    // Atualizar stats de mensagens
    console.log('  💬 Atualizando stats de mensagens...')
    const { error: messageError } = await supabase.rpc('refresh_message_stats')
    
    if (messageError) {
      console.error('  ❌ Erro ao atualizar message stats:', messageError.message)
      return false
    }
    console.log('  ✅ Message stats atualizados')
    
    console.log('✅ Views materializadas atualizadas com sucesso!')
    return true
    
  } catch (error) {
    console.error('❌ Erro inesperado:', error)
    return false
  }
}

// Executar
refreshStats()
  .then((success) => {
    process.exit(success ? 0 : 1)
  })
  .catch((error) => {
    console.error('❌ Erro fatal:', error)
    process.exit(1)
  })


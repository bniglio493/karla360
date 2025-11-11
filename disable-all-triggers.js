#!/usr/bin/env node

// ============================================
// DESABILITAR TODOS OS TRIGGERS PROBLEMÁTICOS
// Sistema: Fokus360
// ============================================

const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(
  'http://localhost:54321',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'
)

async function disableAllProblematicTriggers() {
  console.log('🔧 Desabilitando todos os triggers problemáticos...\n')
  
  try {
    // Lista de triggers que podem estar causando problemas
    const triggersToDisable = [
      'trigger_increment_channel_message_count',
      'increment_channel_message_count_trigger', 
      'auto_create_lead_from_message_trigger',
      'trigger_create_conversation_from_message',
      'trigger_update_conversation_on_agent_response',
      'trigger_auto_create_lead_from_conversation'
    ]
    
    console.log('📋 Tentando desabilitar os seguintes triggers:')
    triggersToDisable.forEach((trigger, index) => {
      console.log(`${index + 1}. ${trigger}`)
    })
    
    // Executar comandos SQL para desabilitar triggers
    const sqlCommands = triggersToDisable.map(trigger => 
      `DROP TRIGGER IF EXISTS ${trigger} ON messages;`
    )
    
    // Adicionar comando para desabilitar na tabela conversations também
    sqlCommands.push(`DROP TRIGGER IF EXISTS trigger_auto_create_lead_from_conversation ON conversations;`)
    
    console.log('\n🔧 Executando comandos SQL...')
    
    for (const sql of sqlCommands) {
      try {
        console.log(`Executando: ${sql}`)
        
        // Usar uma abordagem diferente - tentar executar via RPC
        const { error } = await supabase.rpc('query', { sql })
        
        if (error) {
          console.log(`⚠️ Erro: ${error.message}`)
        } else {
          console.log(`✅ Sucesso`)
        }
      } catch (err) {
        console.log(`⚠️ Erro ao executar: ${err.message}`)
      }
    }
    
    console.log('\n✅ Processo concluído!')
    console.log('📝 Agora teste novamente a criação de mensagens')
    
  } catch (error) {
    console.error('❌ Erro geral:', error)
  }
}

// Executar desabilitação
disableAllProblematicTriggers()
  .then(() => {
    console.log('\n✅ Desabilitação concluída!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Erro na desabilitação:', error)
    process.exit(1)
  })

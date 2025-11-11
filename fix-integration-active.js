const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'http://localhost:54321'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

const supabase = createClient(supabaseUrl, supabaseKey)

async function fixIntegration() {
  const agentId = '97f660bf-3579-4478-9d14-ec77804ed8ec'
  
  console.log('🔧 Atualizando integração para is_active: true...\n')
  
  const { data, error } = await supabase
    .from('ai_agent_integrations')
    .update({ is_active: true })
    .eq('agent_id', agentId)
    .eq('integration_type', 'GOOGLE_CALENDAR')
    .select()
  
  if (error) {
    console.error('❌ Erro ao atualizar:', error)
    return
  }
  
  console.log('✅ Integração atualizada com sucesso!')
  console.log('   is_active:', data[0].is_active)
  console.log('\n🎯 Agora tente acessar a configuração novamente!')
}

fixIntegration().catch(console.error)


import { createServiceClient } from '@/lib/supabase/server'

export async function clearTestData() {
  const supabase = createServiceClient()
  
  try {
    console.log('🧹 Limpando dados de teste...')
    
    // Limpar mensagens de teste
    const { error: messagesError } = await supabase
      .from('messages')
      .delete()
      .or('created_by.eq.system,organization_id.eq.default-org,organization_id.eq.default')
    
    if (messagesError) {
      console.error('Erro ao limpar mensagens:', messagesError)
    } else {
      console.log('✅ Mensagens de teste removidas')
    }
    
    // Limpar contatos de teste
    const { error: contactsError } = await supabase
      .from('contacts')
      .delete()
      .or('created_by.eq.system,organization_id.eq.default')
    
    if (contactsError) {
      console.error('Erro ao limpar contatos:', contactsError)
    } else {
      console.log('✅ Contatos de teste removidos')
    }
    
    // Limpar conversas de teste
    const { error: conversationsError } = await supabase
      .from('conversations')
      .delete()
      .eq('created_by', 'system')
    
    if (conversationsError) {
      console.error('Erro ao limpar conversas:', conversationsError)
    } else {
      console.log('✅ Conversas de teste removidas')
    }
    
    console.log('🎉 Dados de teste limpos com sucesso!')
    
  } catch (error) {
    console.error('❌ Erro ao limpar dados de teste:', error)
  }
}


















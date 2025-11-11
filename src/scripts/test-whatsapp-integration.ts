import { createServiceClient } from '@/lib/supabase/server'

export async function testWhatsAppIntegration() {
  const supabase = createServiceClient()
  
  try {
    console.log('🧪 Testando integração WhatsApp Web com Inbox...')
    
    // 1. Verificar se há agentes WhatsApp Web ativos
    const { data: agents, error: agentsError } = await supabase
      .from('ai_agent_channels')
      .select(`
        agent_id,
        channel_type,
        is_active,
        config,
        ai_agents!inner(name, role, opening_message)
      `)
      .eq('is_active', true)
      .eq('channel_type', 'WHATSAPP_WEB')
    
    if (agentsError) {
      console.error('❌ Erro ao buscar agentes:', agentsError)
      return
    }
    
    console.log(`✅ Encontrados ${agents?.length || 0} agentes WhatsApp Web ativos`)
    
    if (!agents || agents.length === 0) {
      console.log('⚠️ Nenhum agente WhatsApp Web ativo encontrado')
      return
    }
    
    // 2. Verificar conversas existentes
    const { data: conversations, error: conversationsError } = await supabase
      .from('conversations')
      .select(`
        id,
        contact_id,
        agent_id,
        status,
        channel,
        contacts!inner(name, phone, source),
        ai_agents!inner(name)
      `)
      .eq('channel', 'WHATSAPP_WEB')
      .order('updated_at', { ascending: false })
      .limit(10)
    
    if (conversationsError) {
      console.error('❌ Erro ao buscar conversas:', conversationsError)
      return
    }
    
    console.log(`✅ Encontradas ${conversations?.length || 0} conversas WhatsApp Web`)
    
    // 3. Verificar mensagens recentes
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select(`
        id,
        content,
        direction,
        channel,
        created_at,
        contacts!inner(name, phone),
        ai_agents!inner(name)
      `)
      .eq('channel', 'WHATSAPP_WEB')
      .order('created_at', { ascending: false })
      .limit(10)
    
    if (messagesError) {
      console.error('❌ Erro ao buscar mensagens:', messagesError)
      return
    }
    
    console.log(`✅ Encontradas ${messages?.length || 0} mensagens WhatsApp Web`)
    
    // 4. Mostrar resumo
    console.log('\n📊 RESUMO DA INTEGRAÇÃO:')
    console.log(`- Agentes ativos: ${agents?.length || 0}`)
    console.log(`- Conversas: ${conversations?.length || 0}`)
    console.log(`- Mensagens: ${messages?.length || 0}`)
    
    if (conversations && conversations.length > 0) {
      console.log('\n💬 ÚLTIMAS CONVERSAS:')
      conversations.forEach((conv, index) => {
        console.log(`${index + 1}. ${conv.contacts?.name || 'Sem nome'} (${conv.contacts?.phone}) - ${conv.ai_agents?.name}`)
      })
    }
    
    if (messages && messages.length > 0) {
      console.log('\n📱 ÚLTIMAS MENSAGENS:')
      messages.forEach((msg, index) => {
        const direction = msg.direction === 'INBOUND' ? '📥' : '📤'
        console.log(`${index + 1}. ${direction} ${msg.contacts?.name || 'Sem nome'}: ${msg.content.substring(0, 50)}...`)
      })
    }
    
    console.log('\n🎉 Teste de integração concluído!')
    
  } catch (error) {
    console.error('❌ Erro no teste de integração:', error)
  }
}


















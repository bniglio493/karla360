import { supabase } from './supabase/client'

export async function seedTestData() {
  try {
    console.log('🌱 Iniciando seed de dados de teste...')

    // Criar contatos de teste
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .insert([
        {
          id: 'contact-1',
          name: 'João Silva',
          phone: '+55 11 99999-9999',
          email: 'joao.silva@email.com',
          organization_id: 'default-org',
          is_starred: false,
          is_archived: false,
          tags: ['apartamento', '3-quartos'],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'contact-2',
          name: 'Maria Santos',
          phone: '+55 11 88888-8888',
          email: 'maria.santos@email.com',
          organization_id: 'default-org',
          is_starred: true,
          is_archived: false,
          tags: ['condomínio', 'valor'],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'contact-3',
          name: 'Carlos Costa',
          phone: '+55 11 77777-7777',
          email: 'carlos.costa@email.com',
          organization_id: 'default-org',
          is_starred: false,
          is_archived: false,
          tags: ['proposta', 'negociação'],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'contact-4',
          name: 'Ana Oliveira',
          phone: '+55 11 66666-6666',
          email: 'ana.oliveira@email.com',
          organization_id: 'default-org',
          is_starred: false,
          is_archived: true,
          tags: ['financiamento', 'informações'],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select()

    if (contactsError) {
      console.log('⚠️ Contatos já existem ou erro:', contactsError.message)
    } else {
      console.log('✅ Contatos criados:', contacts?.length)
    }

    // Criar leads de teste
    const { error: leadsError } = await supabase
      .from('leads')
      .insert([
        {
          id: 'lead-1',
          contact_id: 'contact-1',
          organization_id: 'default-org',
          score: 85,
          status: 'qualified',
          intent: 'buy',
          source: 'website',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'lead-2',
          contact_id: 'contact-2',
          organization_id: 'default-org',
          score: 72,
          status: 'new',
          intent: 'rent',
          source: 'instagram',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'lead-3',
          contact_id: 'contact-3',
          organization_id: 'default-org',
          score: 95,
          status: 'negotiation',
          intent: 'buy',
          source: 'email',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'lead-4',
          contact_id: 'contact-4',
          organization_id: 'default-org',
          score: 68,
          status: 'qualified',
          intent: 'buy',
          source: 'messenger',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])

    if (leadsError) {
      console.log('⚠️ Leads já existem ou erro:', leadsError.message)
    } else {
      console.log('✅ Leads criados')
    }

    // Criar mensagens de teste
    const now = new Date()
    const messages = [
      {
        id: 'msg-1',
        contact_id: 'contact-1',
        organization_id: 'default-org',
        channel: 'WHATSAPP',
        direction: 'INBOUND',
        content: 'Olá, gostaria de saber mais sobre o apartamento de 3 quartos',
        status: 'READ',
        thread_id: 'contact-1',
        created_at: new Date(now.getTime() - 2 * 60 * 1000).toISOString(), // 2 min atrás
        updated_at: new Date(now.getTime() - 2 * 60 * 1000).toISOString()
      },
      {
        id: 'msg-2',
        contact_id: 'contact-1',
        organization_id: 'default-org',
        channel: 'WHATSAPP',
        direction: 'OUTBOUND',
        content: 'Olá João! Claro, posso te ajudar com informações sobre apartamentos de 3 quartos. Qual região você tem interesse?',
        status: 'READ',
        thread_id: 'contact-1',
        created_at: new Date(now.getTime() - 1 * 60 * 1000).toISOString(), // 1 min atrás
        updated_at: new Date(now.getTime() - 1 * 60 * 1000).toISOString()
      },
      {
        id: 'msg-3',
        contact_id: 'contact-2',
        organization_id: 'default-org',
        channel: 'INSTAGRAM',
        direction: 'INBOUND',
        content: 'Qual o valor do condomínio?',
        status: 'DELIVERED',
        thread_id: 'contact-2',
        created_at: new Date(now.getTime() - 5 * 60 * 1000).toISOString(), // 5 min atrás
        updated_at: new Date(now.getTime() - 5 * 60 * 1000).toISOString()
      },
      {
        id: 'msg-4',
        contact_id: 'contact-3',
        organization_id: 'default-org',
        channel: 'EMAIL',
        direction: 'OUTBOUND',
        content: 'Obrigado pelo contato. Vou analisar a proposta.',
        status: 'SENT',
        thread_id: 'contact-3',
        created_at: new Date(now.getTime() - 60 * 60 * 1000).toISOString(), // 1 hora atrás
        updated_at: new Date(now.getTime() - 60 * 60 * 1000).toISOString()
      },
      {
        id: 'msg-5',
        contact_id: 'contact-4',
        organization_id: 'default-org',
        channel: 'MESSENGER',
        direction: 'INBOUND',
        content: 'Preciso de mais informações sobre o financiamento',
        status: 'READ',
        thread_id: 'contact-4',
        created_at: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(), // 2 horas atrás
        updated_at: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString()
      }
    ]

    const { error: messagesError } = await supabase
      .from('messages')
      .insert(messages)

    if (messagesError) {
      console.log('⚠️ Mensagens já existem ou erro:', messagesError.message)
    } else {
      console.log('✅ Mensagens criadas:', messages.length)
    }

    console.log('🎉 Seed de dados de teste concluído!')
    return true
  } catch (error) {
    console.error('❌ Erro no seed de dados:', error)
    return false
  }
}

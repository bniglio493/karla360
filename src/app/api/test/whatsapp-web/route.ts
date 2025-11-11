import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    // Check if there are any WhatsApp Web agents
    const { data: agents, error: agentsError } = await supabase
      .from('ai_agent_channels')
      .select(`
        agent_id,
        channel_type,
        is_active,
        config,
        ai_agents!inner(name, avatar_url)
      `)
      .eq('channel_type', 'WHATSAPP_WEB')
      .eq('is_active', true)
    
    if (agentsError) {
      console.error('Error fetching agents:', agentsError)
      return NextResponse.json({ error: 'Failed to fetch agents' }, { status: 500 })
    }
    
    // Check recent messages
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select(`
        *,
        contacts(name, phone)
      `)
      .eq('channel', 'WHATSAPP_WEB')
      .order('created_at', { ascending: false })
      .limit(10)
    
    if (messagesError) {
      console.error('Error fetching messages:', messagesError)
      return NextResponse.json({ error: 'Failed to fetch messages', details: messagesError.message }, { status: 500 })
    }
    
    // Check contacts
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .select('*')
      .eq('source', 'whatsapp_web')
      .order('created_at', { ascending: false })
      .limit(10)
    
    if (contactsError) {
      console.error('Error fetching contacts:', contactsError)
      return NextResponse.json({ error: 'Failed to fetch contacts', details: contactsError.message }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      data: {
        agents: agents || [],
        messages: messages || [],
        contacts: contacts || [],
        counts: {
          agents: agents?.length || 0,
          messages: messages?.length || 0,
          contacts: contacts?.length || 0
        }
      }
    })
    
  } catch (error) {
    console.error('Test endpoint error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

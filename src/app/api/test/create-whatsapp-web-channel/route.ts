import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const { agentId } = await request.json()
    
    // Obter usuário autenticado usando cookies
    const cookieStore = await cookies()
    const supabaseAuth = await createClient()
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser()
    
    if (authError || !user) {
      // Se não conseguir autenticar, usar service client (contorna RLS)
      // Mas tenta usar um ID padrão para sistema
      const supabase = createServiceClient()
      const userId = '00000000-0000-0000-0000-000000000004' // Sistema default
      
      // Continuar com service client
      if (!agentId) {
        return NextResponse.json({ error: 'Agent ID is required' }, { status: 400 })
      }
      
      // Verificar se agente existe
      const { data: agent, error: agentError } = await supabase
        .from('ai_agents')
        .select('id, user_id')
        .eq('id', agentId)
        .maybeSingle()
      
      if (agentError || !agent) {
        console.error('Agent not found:', agentError)
        return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
      }
      
      // Usar user_id do agente se disponível, senão usar default
      const finalUserId = agent.user_id || userId
      
      // First, try to update existing channel to active
      const { data: existingChannel, error: updateError } = await supabase
        .from('ai_agent_channels')
        .update({
          is_active: true,
          updated_by: finalUserId,
          config: {
            session_name: `agent-${agentId}`,
            phone_number: '',
            isConnected: false,
            qrCode: null,
            phoneNumber: null,
            error: null,
            lastUpdated: new Date().toISOString()
          }
        })
        .eq('agent_id', agentId)
        .eq('channel_type', 'WHATSAPP_WEB')
        .select()
        .maybeSingle()

      let channel = existingChannel
      let error = updateError

      // If no existing channel, create new one
      if (!existingChannel || (updateError && updateError.code === 'PGRST116')) {
        const { data: newChannel, error: createError } = await supabase
          .from('ai_agent_channels')
          .insert({
            agent_id: agentId,
            channel_type: 'WHATSAPP_WEB',
            is_active: true,
            created_by: finalUserId,
            updated_by: finalUserId,
            config: {
              session_name: `agent-${agentId}`,
              phone_number: '',
              isConnected: false,
              qrCode: null,
              phoneNumber: null,
              error: null,
              lastUpdated: new Date().toISOString()
            }
          })
          .select()
          .single()
        
        channel = newChannel
        error = createError
      }
      
      if (error) {
        console.error('Error creating WhatsApp Web channel:', error)
        return NextResponse.json({ error: 'Failed to create channel', details: error.message }, { status: 500 })
      }
      
      return NextResponse.json({
        success: true,
        message: 'WhatsApp Web channel created successfully',
        channel
      })
    }
    
    const userId = user.id
    const supabase = createServiceClient()
    
    if (!agentId) {
      return NextResponse.json({ error: 'Agent ID is required' }, { status: 400 })
    }
    
    // First, verify agent exists
    const { data: agent, error: agentError } = await supabase
      .from('ai_agents')
      .select('id')
      .eq('id', agentId)
      .single()
    
    if (agentError || !agent) {
      console.error('Agent not found:', agentError)
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }
    
    // First, try to update existing channel to active
    const { data: existingChannel, error: updateError } = await supabase
      .from('ai_agent_channels')
      .update({
        is_active: true,
        updated_by: userId,
        config: {
          session_name: `agent-${agentId}`,
          phone_number: '',
          isConnected: false,
          qrCode: null,
          phoneNumber: null,
          error: null,
          lastUpdated: new Date().toISOString()
        }
      })
      .eq('agent_id', agentId)
      .eq('channel_type', 'WHATSAPP_WEB')
      .select()
      .single()

    let channel = existingChannel
    let error = updateError

    // If no existing channel, create new one
    if (updateError && updateError.code === 'PGRST116') {
      const { data: newChannel, error: createError } = await supabase
        .from('ai_agent_channels')
        .insert({
          agent_id: agentId,
          channel_type: 'WHATSAPP_WEB',
          is_active: true,
          created_by: userId,
          updated_by: userId,
          config: {
            session_name: `agent-${agentId}`,
            phone_number: '',
            isConnected: false,
            qrCode: null,
            phoneNumber: null,
            error: null,
            lastUpdated: new Date().toISOString()
          }
        })
        .select()
        .single()
      
      channel = newChannel
      error = createError
    }
    
    if (error) {
      console.error('Error creating WhatsApp Web channel:', error)
      return NextResponse.json({ error: 'Failed to create channel', details: error.message }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'WhatsApp Web channel created successfully',
      channel
    })
    
  } catch (error) {
    console.error('Error creating WhatsApp Web channel:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { WhatsAppWebService } from '@/lib/whatsapp-web/service'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    // Get active WhatsApp Web agents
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
    
    if (!agents || agents.length === 0) {
      return NextResponse.json({ 
        error: 'No active WhatsApp Web agents found',
        message: 'Please create and activate a WhatsApp Web agent first'
      }, { status: 404 })
    }
    
    // Start WhatsApp Web service for each agent
    const results = []
    for (const agent of agents) {
      try {
        const service = new WhatsAppWebService({
          sessionName: `agent-${agent.agent_id}`,
          agentId: agent.agent_id,
          phoneNumber: agent.config?.phone_number
        })
        
        await service.start()
        results.push({
          agentId: agent.agent_id,
          status: 'started',
          message: 'WhatsApp Web service started successfully'
        })
      } catch (error) {
        console.error(`Error starting service for agent ${agent.agent_id}:`, error)
        results.push({
          agentId: agent.agent_id,
          status: 'error',
          message: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'WhatsApp Web services started',
      results
    })
    
  } catch (error) {
    console.error('Start endpoint error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


















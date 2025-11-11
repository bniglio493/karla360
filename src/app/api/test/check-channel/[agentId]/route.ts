import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params
    const supabase = createServiceClient()
    
    const { data: channel, error } = await supabase
      .from('ai_agent_channels')
      .select('*')
      .eq('agent_id', agentId)
      .eq('channel_type', 'WHATSAPP_WEB')
      .single()
    
    if (error) {
      return NextResponse.json({ error: 'Channel not found', details: error.message }, { status: 404 })
    }
    
    return NextResponse.json({
      success: true,
      channel
    })
    
  } catch (error) {
    console.error('Error checking channel:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


















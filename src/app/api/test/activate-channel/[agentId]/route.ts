import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params
    const supabase = createServiceClient()
    
    const { data: channel, error } = await supabase
      .from('ai_agent_channels')
      .update({ is_active: true })
      .eq('agent_id', agentId)
      .eq('channel_type', 'WHATSAPP_WEB')
      .select()
      .single()
    
    if (error) {
      return NextResponse.json({ error: 'Failed to activate channel', details: error.message }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Channel activated successfully',
      channel
    })
    
  } catch (error) {
    console.error('Error activating channel:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


















import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const agentId = body.agentId as string
    const channel = body.channel as 'INSTAGRAM' | 'MESSENGER'
    if (!agentId || !channel) {
      return NextResponse.json({ error: 'Missing agentId/channel' }, { status: 400 })
    }

    const supabase = createServiceClient()

    // Resolve actor for updated_by
    let actorId = '00000000-0000-0000-0000-000000000000'
    try {
      const { data: agentRow } = await supabase
        .from('ai_agents')
        .select('created_by')
        .eq('id', agentId)
        .maybeSingle()
      actorId = agentRow?.created_by || actorId
    } catch {}

    // Clear credentials and deactivate
    const { error } = await supabase
      .from('ai_agent_channels')
      .update({
        is_active: false,
        updated_by: actorId,
        config: {
          oauth: 'meta',
          page_id: null,
          page_access_token: null,
          ig_business_id: null,
          user_access_token: null,
          is_connected: false,
          lastUpdated: new Date().toISOString(),
        },
      })
      .eq('agent_id', agentId)
      .eq('channel_type', channel)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[Meta Disconnect] Error:', err?.message || err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}









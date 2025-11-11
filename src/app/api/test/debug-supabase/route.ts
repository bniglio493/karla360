import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    console.log('🔍 Testing Supabase connection...')
    const supabase = createServiceClient()
    
    if (!supabase) {
      console.error('❌ Supabase client is null')
      return NextResponse.json({ error: 'Supabase client is null' }, { status: 500 })
    }

    console.log('✅ Supabase client created')

    // Test query - primeiro verificar se o agente existe
    const { data: agent, error: agentError } = await supabase
      .from('ai_agents')
      .select('id, name')
      .eq('id', '5267f7f9-40f0-4440-8559-7eaf4b3f47aa')
      .single()

    console.log('Agent check:', { agent, agentError })

    // Test query - buscar canais sem join
    const { data, error, count } = await supabase
      .from('ai_agent_channels')
      .select('*', { count: 'exact' })
      .eq('is_active', true)
      .eq('channel_type', 'WHATSAPP_WEB')

    if (error) {
      console.error('❌ Database query error:', error)
      return NextResponse.json({ error: 'Database query failed', details: error }, { status: 500 })
    }

    console.log('✅ Database query successful:', data)

    return NextResponse.json({
      success: true,
      message: 'Supabase connection working',
      agent: agent,
      agentError: agentError,
      count: count,
      data: data
    })

  } catch (error) {
    console.error('❌ General error:', error)
    return NextResponse.json({ error: 'General error', details: error }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    
    // Get all agents without user filter
    const { data: allAgents, error: allError } = await supabase
      .from('ai_agents')
      .select('id, name, user_id, organization_id, is_active')
      .order('created_at', { ascending: false })

    if (allError) {
      console.error('Error fetching all agents:', allError)
      return NextResponse.json({ error: 'Error fetching agents', details: allError }, { status: 500 })
    }

    // Get agents with specific user_id
    const { data: specificAgents, error: specificError } = await supabase
      .from('ai_agents')
      .select('id, name, user_id, organization_id, is_active')
      .eq('user_id', '442dae4b-1f2f-412f-8279-d32f4c6b5435')
      .order('created_at', { ascending: false })

    if (specificError) {
      console.error('Error fetching specific agents:', specificError)
      return NextResponse.json({ error: 'Error fetching specific agents', details: specificError }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'User session check completed',
      allAgents: allAgents || [],
      specificAgents: specificAgents || [],
      totalAll: allAgents?.length || 0,
      totalSpecific: specificAgents?.length || 0
    })

  } catch (error) {
    console.error('General error:', error)
    return NextResponse.json({ error: 'General error', details: error }, { status: 500 })
  }
}


















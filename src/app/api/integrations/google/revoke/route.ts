/**
 * Google Calendar OAuth Revoke Route
 * 
 * Revoga acesso ao Google Calendar
 */

import { NextResponse } from 'next/server'
import { revokeGoogleAccess } from '@/lib/integrations/google-calendar'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    const { agentId } = await req.json()

    if (!agentId) {
      return NextResponse.json(
        { error: 'agent_id is required' },
        { status: 400 }
      )
    }

    console.log(`🔓 [Google OAuth] Revogando acesso para agente ${agentId}`)

    await revokeGoogleAccess(agentId)

    return NextResponse.json({
      success: true,
      message: 'Google Calendar access revoked successfully'
    })

  } catch (error: any) {
    console.error('❌ [Google OAuth] Erro ao revogar acesso:', error)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}


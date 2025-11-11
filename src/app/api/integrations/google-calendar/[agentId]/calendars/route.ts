/**
 * API Route: Lista calendários do Google para um agente
 */

import { NextResponse } from 'next/server'
import { listGoogleCalendars } from '@/lib/integrations/google-calendar'

export async function GET(
  req: Request,
  { params }: { params: { agentId: string } }
) {
  try {
    const { agentId } = params

    if (!agentId) {
      return NextResponse.json(
        { error: 'agentId is required' },
        { status: 400 }
      )
    }

    console.log(`📅 [API] Buscando calendários para agente ${agentId}`)

    const calendars = await listGoogleCalendars(agentId)

    return NextResponse.json({ calendars })

  } catch (error: any) {
    console.error('❌ [API] Erro ao buscar calendários:', error)
    
    return NextResponse.json(
      { error: error.message || 'Failed to fetch calendars' },
      { status: 500 }
    )
  }
}


/**
 * API Route: Salva configuração do Google Calendar para um agente
 */

import { NextResponse } from 'next/server'
import { saveGoogleCalendarConfig } from '@/lib/integrations/google-calendar'
import type { GoogleCalendarConfig } from '@/lib/integrations/google-calendar'

export async function POST(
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

    const config: GoogleCalendarConfig = await req.json()

    console.log(`💾 [API] Salvando configuração do Google Calendar para agente ${agentId}`)

    await saveGoogleCalendarConfig(agentId, config)

    return NextResponse.json({ success: true })

  } catch (error: any) {
    console.error('❌ [API] Erro ao salvar configuração:', error)
    
    return NextResponse.json(
      { error: error.message || 'Failed to save configuration' },
      { status: 500 }
    )
  }
}


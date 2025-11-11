/**
 * Google Calendar OAuth Authorization Route
 * 
 * Inicia o fluxo de autenticação OAuth2 com Google Calendar
 */

import { NextResponse } from 'next/server'
import { getAuthorizationUrl } from '@/lib/integrations/google-calendar'

export const runtime = 'nodejs'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const agentId = searchParams.get('agent_id')
    const returnTo = searchParams.get('return_to') ?? undefined

    if (!agentId) {
      return NextResponse.json(
        { error: 'agent_id is required' },
        { status: 400 }
      )
    }

    console.log(`🔐 [Google OAuth] Iniciando autorização para agente ${agentId}`)

    // Gerar URL de autorização do Google
    const authUrl = getAuthorizationUrl(agentId, returnTo)

    console.log(`✅ [Google OAuth] URL de autorização gerada`)

    // Redirecionar para Google
    return NextResponse.redirect(authUrl)

  } catch (error: any) {
    console.error('❌ [Google OAuth] Erro ao iniciar autorização:', error)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}


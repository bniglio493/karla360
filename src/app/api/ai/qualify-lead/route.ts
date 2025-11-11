/**
 * API Endpoint: POST /api/ai/qualify-lead
 * 
 * Qualifica um lead usando IA baseado nas mensagens da conversa
 */

import { NextRequest, NextResponse } from 'next/server'
import { qualifyLead } from '@/lib/ai/lead-qualifier'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { contact_id, agent_id } = body

    // Validação
    if (!contact_id || !agent_id) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'contact_id e agent_id são obrigatórios' 
        },
        { status: 400 }
      )
    }

    console.log(`🎯 [API /ai/qualify-lead] Recebida solicitação - Contact: ${contact_id}, Agent: ${agent_id}`)

    // Executar qualificação
    const qualification = await qualifyLead(contact_id, agent_id)

    console.log(`✅ [API /ai/qualify-lead] Qualificação concluída com sucesso`)

    return NextResponse.json({
      success: true,
      qualification
    })

  } catch (error: any) {
    console.error('❌ [API /ai/qualify-lead] Erro:', error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Erro ao qualificar lead'
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/ai/qualify-lead?contact_id=XXX&agent_id=YYY
 * Permite testar via navegador
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const contact_id = searchParams.get('contact_id')
    const agent_id = searchParams.get('agent_id')

    if (!contact_id || !agent_id) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'contact_id e agent_id são obrigatórios como query params' 
        },
        { status: 400 }
      )
    }

    console.log(`🎯 [API /ai/qualify-lead GET] Contact: ${contact_id}, Agent: ${agent_id}`)

    const qualification = await qualifyLead(contact_id, agent_id)

    return NextResponse.json({
      success: true,
      qualification
    })

  } catch (error: any) {
    console.error('❌ [API /ai/qualify-lead GET] Erro:', error)

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Erro ao qualificar lead'
      },
      { status: 500 }
    )
  }
}


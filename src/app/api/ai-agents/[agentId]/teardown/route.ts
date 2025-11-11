import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { teardownAgent } from '@/lib/ai-agents/teardown-agent'

export async function POST(
  _request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const supabaseAuth = await createClient()
    const {
      data: { user }
    } = await supabaseAuth.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Usuário não autenticado' },
        { status: 401 }
      )
    }

    const supabase = createServiceClient()
    const agentId = params.agentId

    const { data: agent, error: agentError } = await supabase
      .from('ai_agents')
      .select('id, organization_id')
      .eq('id', agentId)
      .maybeSingle()

    if (agentError || !agent) {
      return NextResponse.json(
        { error: 'Agente não encontrado' },
        { status: 404 }
      )
    }

    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id, role')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    let userOrganizationId = membership?.organization_id ?? null

    if (!userOrganizationId) {
      const { data: userRecord } = await supabase
        .from('users')
        .select('primary_organization_id')
        .eq('id', user.id)
        .maybeSingle()

      userOrganizationId = userRecord?.primary_organization_id ?? null
    }

    if (!userOrganizationId || userOrganizationId !== agent.organization_id) {
      return NextResponse.json(
        { error: 'Sem permissão para desligar este agente' },
        { status: 403 }
      )
    }

    const teardownResult = await teardownAgent(agentId)

    if (!teardownResult.ok) {
      return NextResponse.json(
        {
          error: teardownResult.message,
          warnings: teardownResult.warnings,
          errors: teardownResult.errors
        },
        { status: teardownResult.status }
      )
    }

    const { status, ...payload } = teardownResult

    return NextResponse.json(payload, { status })
  } catch (error) {
    console.error('❌ Erro ao executar teardown do agente:', error)
    return NextResponse.json(
      { error: 'Erro inesperado ao desligar o agente' },
      { status: 500 }
    )
  }
}




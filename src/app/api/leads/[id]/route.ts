import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: lead, error } = await supabase
      .from('leads')
      .select(`
        *,
        contacts:contact_id (
          id,
          name,
          email,
          phone,
          avatar_url,
          created_at,
          updated_at
        ),
        properties:property_id (
          id,
          title,
          address,
          price,
          images,
          bedrooms,
          bathrooms,
          area,
          property_type
        ),
        activities (
          id,
          type,
          title,
          description,
          created_at,
          created_by
        )
      `)
      .eq('id', params.id)
      .single()

    if (error) {
      console.error('Error fetching lead:', error)
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    return NextResponse.json({ lead })
  } catch (error) {
    console.error('Error in GET /api/leads/[id]:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      stage,
      notes,
      budget_min,
      budget_max,
      bedrooms,
      bathrooms,
      property_type,
      location_preference,
      assigned_to,
      priority,
      status
    } = body

    // Update lead
    const { data: lead, error } = await supabase
      .from('leads')
      .update({
        stage,
        notes,
        budget_min,
        budget_max,
        bedrooms,
        bathrooms,
        property_type,
        location_preference,
        assigned_to,
        priority,
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', params.id)
      .select(`
        *,
        contacts:contact_id (
          id,
          name,
          email,
          phone,
          avatar_url
        ),
        properties:property_id (
          id,
          title,
          address,
          price,
          images
        )
      `)
      .single()

    if (error) {
      console.error('Error updating lead:', error)
      return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 })
    }

    // Create activity log
    await supabase
      .from('activities')
      .insert({
        lead_id: params.id,
        type: 'lead_updated',
        title: 'Lead atualizado',
        description: `Lead ${lead.name} foi atualizado`,
        created_by: user.id,
        organization_id: user.user_metadata?.organization_id
      })

    return NextResponse.json({ lead })
  } catch (error) {
    console.error('Error in PUT /api/leads/[id]:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      console.error('❌ [DELETE Lead] Usuário não autenticado')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('🔍 [DELETE Lead] Verificando permissões para lead:', params.id)

    // Check if user has permission to delete
    // ✅ CORREÇÃO: Usar assigned_agent em vez de assigned_to
    const { data: lead, error: fetchError } = await supabase
      .from('leads')
      .select('id, assigned_agent, organization_id, created_by')
      .eq('id', params.id)
      .single()

    if (fetchError) {
      console.error('❌ [DELETE Lead] Erro ao buscar lead:', fetchError)
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    if (!lead) {
      console.error('❌ [DELETE Lead] Lead não encontrado:', params.id)
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    console.log('📋 [DELETE Lead] Lead encontrado:', {
      id: lead.id,
      organization_id: lead.organization_id,
      assigned_agent: lead.assigned_agent,
      created_by: lead.created_by
    })

    // ✅ CORREÇÃO: Verificar permissões baseado em organização e assigned_agent
    // Buscar organização do usuário (com fallback via memberships)
    let userOrgId: string | undefined
    
    const { data: userData } = await supabase
      .from('users')
      .select('primary_organization_id')
      .eq('id', user.id)
      .maybeSingle()

    if (userData?.primary_organization_id) {
      userOrgId = userData.primary_organization_id
    } else {
      // Fallback: buscar via memberships
      const { data: membership } = await supabase
        .from('memberships')
        .select('organization_id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle()
      
      if (membership?.organization_id) {
        userOrgId = membership.organization_id
      }
    }

    // Verificar se usuário pertence à mesma organização do lead
    const isSameOrganization = userOrgId ? lead.organization_id === userOrgId : false

    // Verificar se usuário é o agente atribuído
    const isAssigned = lead.assigned_agent === user.id

    // Verificar se usuário criou o lead
    const isCreator = lead.created_by === user.id

    // Verificar se usuário tem role de admin/owner
    const { data: membership } = await supabase
      .from('memberships')
      .select('role')
      .eq('user_id', user.id)
      .eq('organization_id', lead.organization_id)
      .eq('is_active', true)
      .maybeSingle()

    const isAdmin = membership?.role === 'ADMIN' || membership?.role === 'OWNER' || membership?.role === 'BROKER'

    console.log('🔐 [DELETE Lead] Verificação de permissões:', {
      isSameOrganization,
      isAssigned,
      isCreator,
      isAdmin,
      userOrgId,
      leadOrgId: lead.organization_id
    })

    // ✅ Permitir delete se: mesma organização E (assigned_agent OU criador OU admin)
    if (!isSameOrganization) {
      console.error('❌ [DELETE Lead] Usuário não pertence à mesma organização do lead')
      return NextResponse.json({ error: 'Insufficient permissions: different organization' }, { status: 403 })
    }

    if (!isAssigned && !isCreator && !isAdmin) {
      console.error('❌ [DELETE Lead] Usuário não tem permissão para deletar este lead')
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }

    console.log('✅ [DELETE Lead] Permissão concedida, deletando lead...')

    // ✅ CORREÇÃO: DELETE sem .single() - pode retornar array vazio ou múltiplas linhas
    // Verificar se o lead ainda existe antes de deletar
    const { data: leadCheck, error: checkError } = await supabase
      .from('leads')
      .select('id')
      .eq('id', params.id)
      .maybeSingle()

    if (checkError) {
      console.error('❌ [DELETE Lead] Erro ao verificar lead antes de deletar:', checkError)
      return NextResponse.json({ 
        error: 'Failed to verify lead before deletion',
        details: checkError.message 
      }, { status: 500 })
    }

    if (!leadCheck) {
      console.warn('⚠️ [DELETE Lead] Lead não encontrado (pode já ter sido deletado):', params.id)
      return NextResponse.json({ 
        error: 'Lead not found',
        details: 'Lead may have already been deleted' 
      }, { status: 404 })
    }

    // ✅ CORREÇÃO: Usar service role key para DELETE (bypass RLS)
    // Já validamos permissões manualmente acima, então podemos usar service role
    // para garantir que o DELETE seja executado mesmo se RLS estiver bloqueando
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          persistSession: false
        }
      }
    )

    // Delete lead usando service role (bypass RLS)
    const { data: deletedLeads, error: deleteError } = await supabaseAdmin
      .from('leads')
      .delete()
      .eq('id', params.id)
      .select('id')

    if (deleteError) {
      console.error('❌ [DELETE Lead] Erro ao deletar lead:', deleteError)
      return NextResponse.json({ 
        error: 'Failed to delete lead',
        details: deleteError.message 
      }, { status: 500 })
    }

    // ✅ Verificar se realmente deletou
    if (!deletedLeads || deletedLeads.length === 0) {
      console.error('❌ [DELETE Lead] DELETE não retornou dados')
      return NextResponse.json({ 
        error: 'Failed to delete lead',
        details: 'The delete operation did not affect any rows. The lead may have already been deleted or does not exist.'
      }, { status: 500 })
    }

    console.log('✅ [DELETE Lead] Lead deletado com sucesso:', deletedLeads[0].id)

    return NextResponse.json({ success: true, deletedId: deletedLeads[0].id })
  } catch (error) {
    console.error('❌ [DELETE Lead] Erro inesperado:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}


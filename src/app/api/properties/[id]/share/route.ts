import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getAuthenticatedUserAndOrg } from '@/lib/supabase/auth-helpers'

/**
 * POST /api/properties/[id]/share
 * Compartilha uma propriedade com outra organização ou corretor
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServiceClient()
    const propertyId = params.id
    const body = await request.json()
    
    // Obter usuário autenticado
    const { user, organization } = await getAuthenticatedUserAndOrg()
    if (!user || !organization) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Validar campos obrigatórios
    const { shared_with_organization_id, shared_with_user_id, permissions, notes, expires_at } = body
    
    if (!shared_with_organization_id) {
      return NextResponse.json(
        { error: 'shared_with_organization_id é obrigatório' },
        { status: 400 }
      )
    }

    // Verificar se a propriedade existe e pertence à organização do usuário
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('id, organization_id')
      .eq('id', propertyId)
      .single()

    if (propertyError || !property) {
      return NextResponse.json(
        { error: 'Propriedade não encontrada' },
        { status: 404 }
      )
    }

    // Verificar se o usuário tem permissão para compartilhar (deve ser da organização da propriedade)
    if (property.organization_id !== organization.organizationId) {
      return NextResponse.json(
        { error: 'Você não tem permissão para compartilhar esta propriedade' },
        { status: 403 }
      )
    }

    // Nota: sharing_enabled não existe no schema atual. O compartilhamento está sempre disponível
    // se o usuário tem permissão na propriedade.

    // Verificar se já existe compartilhamento ativo
    const { data: existingShare } = await supabase
      .from('property_shares')
      .select('id')
      .eq('property_id', propertyId)
      .eq('shared_with_organization_id', shared_with_organization_id)
      .eq('status', 'active')
      .single()

    if (existingShare) {
      return NextResponse.json(
        { error: 'Propriedade já está compartilhada com esta organização' },
        { status: 400 }
      )
    }

    // Criar compartilhamento
    const shareData = {
      property_id: propertyId,
      shared_with_organization_id,
      shared_with_user_id: shared_with_user_id || null,
      shared_by_user_id: user.id,
      shared_by_organization_id: organization.organizationId,
      status: 'active',
      permissions: permissions || { view: true, edit: false, delete: false },
      notes: notes || null,
      expires_at: expires_at || null
    }

    const { data: share, error: shareError } = await supabase
      .from('property_shares')
      .insert(shareData)
      .select()
      .single()

    if (shareError) {
      console.error('❌ [Share API] Erro ao criar compartilhamento:', shareError)
      return NextResponse.json(
        { error: 'Erro ao compartilhar propriedade', details: shareError.message },
        { status: 500 }
      )
    }

    // Nota: is_shared não existe no schema atual. O status de compartilhamento
    // é gerenciado pela tabela property_shares.

    return NextResponse.json({
      success: true,
      share
    })

  } catch (error: any) {
    console.error('❌ [Share API] Erro:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao compartilhar propriedade' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/properties/[id]/share
 * Lista compartilhamentos de uma propriedade
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServiceClient()
    const propertyId = params.id
    
    // Obter usuário autenticado
    const { user, organization } = await getAuthenticatedUserAndOrg()
    if (!user || !organization) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Verificar se a propriedade existe e pertence à organização do usuário
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('id, organization_id')
      .eq('id', propertyId)
      .single()

    if (propertyError || !property) {
      return NextResponse.json(
        { error: 'Propriedade não encontrada' },
        { status: 404 }
      )
    }

    // Buscar compartilhamentos
    const { data: shares, error: sharesError } = await supabase
      .from('property_shares')
      .select(`
        *,
        shared_with_org:organizations!property_shares_shared_with_organization_id_fkey(id, name, slug),
        shared_by_user:users!property_shares_shared_by_user_id_fkey(id, full_name, email),
        shared_with_user:users!property_shares_shared_with_user_id_fkey(id, full_name, email)
      `)
      .eq('property_id', propertyId)
      .order('created_at', { ascending: false })

    if (sharesError) {
      console.error('❌ [Share API GET] Erro:', sharesError)
      return NextResponse.json(
        { error: 'Erro ao buscar compartilhamentos' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      shares: shares || []
    })

  } catch (error: any) {
    console.error('❌ [Share API GET] Erro:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao buscar compartilhamentos' },
      { status: 500 }
    )
  }
}


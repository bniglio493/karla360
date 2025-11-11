import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getAuthenticatedUserAndOrg } from '@/lib/supabase/auth-helpers'

/**
 * DELETE /api/properties/[id]/share/[shareId]
 * Revoga um compartilhamento de propriedade
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; shareId: string } }
) {
  try {
    const supabase = createServiceClient()
    const { id: propertyId, shareId } = params
    
    // Obter usuário autenticado
    const { user, organization } = await getAuthenticatedUserAndOrg()
    if (!user || !organization) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Verificar se o compartilhamento existe e pertence ao usuário
    const { data: share, error: shareError } = await supabase
      .from('property_shares')
      .select('id, shared_by_user_id, shared_by_organization_id, property_id')
      .eq('id', shareId)
      .eq('property_id', propertyId)
      .single()

    if (shareError || !share) {
      return NextResponse.json(
        { error: 'Compartilhamento não encontrado' },
        { status: 404 }
      )
    }

    // Verificar permissão (deve ser quem compartilhou)
    if (share.shared_by_user_id !== user.id || share.shared_by_organization_id !== organization.organizationId) {
      return NextResponse.json(
        { error: 'Você não tem permissão para revogar este compartilhamento' },
        { status: 403 }
      )
    }

    // Atualizar status para 'revoked' ao invés de deletar (para histórico)
    const { error: updateError } = await supabase
      .from('property_shares')
      .update({ status: 'revoked' })
      .eq('id', shareId)

    if (updateError) {
      console.error('❌ [Share API DELETE] Erro:', updateError)
      return NextResponse.json(
        { error: 'Erro ao revogar compartilhamento' },
        { status: 500 }
      )
    }

    // Verificar se ainda há compartilhamentos ativos
    const { data: activeShares } = await supabase
      .from('property_shares')
      .select('id')
      .eq('property_id', propertyId)
      .eq('status', 'active')

    // Nota: is_shared não existe no schema atual. O status de compartilhamento
    // é gerenciado pela tabela property_shares, então não precisamos atualizar nada.

    return NextResponse.json({
      success: true,
      message: 'Compartilhamento revogado com sucesso'
    })

  } catch (error: any) {
    console.error('❌ [Share API DELETE] Erro:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao revogar compartilhamento' },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/properties/[id]/share/[shareId]
 * Atualiza um compartilhamento (permissões, status, etc)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; shareId: string } }
) {
  try {
    const supabase = createServiceClient()
    const { id: propertyId, shareId } = params
    const body = await request.json()
    
    // Obter usuário autenticado
    const { user, organization } = await getAuthenticatedUserAndOrg()
    if (!user || !organization) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Verificar se o compartilhamento existe
    const { data: share, error: shareError } = await supabase
      .from('property_shares')
      .select('id, shared_by_user_id, shared_by_organization_id, property_id')
      .eq('id', shareId)
      .eq('property_id', propertyId)
      .single()

    if (shareError || !share) {
      return NextResponse.json(
        { error: 'Compartilhamento não encontrado' },
        { status: 404 }
      )
    }

    // Verificar permissão
    if (share.shared_by_user_id !== user.id || share.shared_by_organization_id !== organization.organizationId) {
      return NextResponse.json(
        { error: 'Você não tem permissão para atualizar este compartilhamento' },
        { status: 403 }
      )
    }

    // Preparar dados para atualização
    const updateData: any = {}
    if (body.permissions !== undefined) updateData.permissions = body.permissions
    if (body.status !== undefined) updateData.status = body.status
    if (body.notes !== undefined) updateData.notes = body.notes
    if (body.expires_at !== undefined) updateData.expires_at = body.expires_at

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'Nenhum campo para atualizar' },
        { status: 400 }
      )
    }

    // Atualizar compartilhamento
    const { data: updatedShare, error: updateError } = await supabase
      .from('property_shares')
      .update(updateData)
      .eq('id', shareId)
      .select()
      .single()

    if (updateError) {
      console.error('❌ [Share API PUT] Erro:', updateError)
      return NextResponse.json(
        { error: 'Erro ao atualizar compartilhamento' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      share: updatedShare
    })

  } catch (error: any) {
    console.error('❌ [Share API PUT] Erro:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao atualizar compartilhamento' },
      { status: 500 }
    )
  }
}


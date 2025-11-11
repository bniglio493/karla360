import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * API Route para criar organização e membership para usuário
 * Usa service client para contornar RLS
 * Acesse: POST /api/admin/setup-user-organization
 * Body: { userId?: string } (opcional - usa auth.uid() se não fornecido)
 */
export async function POST(request: NextRequest) {
  try {
    console.log('📥 [Setup] API chamada - setup-user-organization')
    
    const body = await request.json().catch((err) => {
      console.error('❌ [Setup] Erro ao parsear body:', err)
      return {}
    })
    const { userId: providedUserId, email: providedEmail } = body
    
    console.log('📥 [Setup] Body recebido:', { 
      providedUserId: providedUserId?.substring(0, 8) + '...', 
      providedEmail: !!providedEmail 
    })
    
    // Usar service client para operações que precisam contornar RLS
    const supabase = createServiceClient()
    
    // Se userId não foi fornecido, tentar buscar do auth
    let userId = providedUserId
    if (!userId) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return NextResponse.json({
          success: false,
          error: 'Usuário não autenticado'
        }, { status: 401 })
      }
      userId = user.id
    }

    // Validar que userId é um UUID válido
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(userId)) {
      return NextResponse.json({
        success: false,
        error: 'userId deve ser um UUID válido',
        providedUserId: userId
      }, { status: 400 })
    }

    // ✅ CRÍTICO: Verificar se usuário existe na tabela users, se não, criar
    let { data: userData, error: userCheckError } = await supabase
      .from('users')
      .select('id, email, full_name, primary_organization_id')
      .eq('id', userId)
      .maybeSingle()

    // Se usuário não existe na tabela users, criar baseado em auth.users
    if (!userData && !userCheckError) {
      console.log('⚠️ [Setup] Usuário não encontrado na tabela users, criando...')
      
      // Tentar obter email do request body ou usar formato padrão
      let email = providedEmail || `user-${userId.substring(0, 8)}@karla360.com`
      let fullName = providedEmail ? providedEmail.split('@')[0] : `Usuário ${userId.substring(0, 8)}`
      
      if (!providedEmail) {
        console.warn('⚠️ [Setup] Email não fornecido no body, usando formato padrão. O trigger handle_new_user deve sincronizar depois.')
      }
      
      // Criar usuário na tabela users
      console.log('📝 [Setup] Tentando criar usuário:', { userId, email, fullName })
      
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({
          id: userId,
          email: email,
          full_name: fullName,
          is_active: true
          // Não incluir created_at e updated_at - deixar o DEFAULT do banco
        })
        .select('id, email, full_name, primary_organization_id')
        .single()
      
      if (createError) {
        console.error('❌ [Setup] Erro detalhado ao criar usuário:', {
          message: createError.message,
          code: createError.code,
          details: createError.details,
          hint: createError.hint,
          userId,
          email,
          fullName
        })
        
        // Se o erro for de duplicação, tentar buscar o usuário existente
        if (createError.code === '23505' || createError.message?.includes('duplicate') || createError.message?.includes('unique')) {
          console.log('⚠️ [Setup] Usuário já existe (duplicação), buscando...')
          const { data: existingUser } = await supabase
            .from('users')
            .select('id, email, full_name, primary_organization_id')
            .eq('id', userId)
            .maybeSingle()
          
          if (existingUser) {
            userData = existingUser
            console.log('✅ [Setup] Usuário encontrado após tentativa de duplicação:', existingUser.id)
          } else {
            return NextResponse.json({
              success: false,
              error: 'Erro ao criar/buscar usuário na tabela users',
              details: createError.message,
              code: createError.code,
              hint: createError.hint
            }, { status: 500 })
          }
        } else {
          return NextResponse.json({
            success: false,
            error: 'Erro ao criar usuário na tabela users',
            details: createError.message,
            code: createError.code,
            hint: createError.hint
          }, { status: 500 })
        }
      } else if (newUser) {
        userData = newUser
        console.log('✅ [Setup] Usuário criado na tabela users:', newUser.id)
      } else {
        return NextResponse.json({
          success: false,
          error: 'Usuário não foi criado e nenhum erro foi retornado'
        }, { status: 500 })
      }
    } else if (userCheckError) {
      console.error('❌ [Setup] Erro ao verificar usuário:', userCheckError)
      return NextResponse.json({
        success: false,
        error: 'Erro ao verificar usuário',
        details: userCheckError.message
      }, { status: 500 })
    }

    if (userData?.primary_organization_id) {
      // Verificar se organização existe
      const { data: org } = await supabase
        .from('organizations')
        .select('id, name')
        .eq('id', userData.primary_organization_id)
        .maybeSingle()

      if (org) {
        return NextResponse.json({
          success: true,
          message: 'Usuário já tem organização',
          organizationId: org.id,
          organizationName: org.name
        })
      }
    }

    // Verificar se há membership ativo
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle()

    if (membership?.organization_id) {
      // Verificar se organização existe
      const { data: org } = await supabase
        .from('organizations')
        .select('id, name')
        .eq('id', membership.organization_id)
        .maybeSingle()

      if (org) {
        // Atualizar primary_organization_id
        await supabase
          .from('users')
          .update({ primary_organization_id: org.id })
          .eq('id', userId)

        return NextResponse.json({
          success: true,
          message: 'Usuário já tem membership',
          organizationId: org.id,
          organizationName: org.name
        })
      }
    }

    // Buscar primeira organização disponível
    const { data: existingOrg } = await supabase
      .from('organizations')
      .select('id, name')
      .limit(1)
      .maybeSingle()

    if (existingOrg) {
      // Criar membership para organização existente
      const { error: membershipError } = await supabase
        .from('memberships')
        .insert({
          user_id: userId,
          organization_id: existingOrg.id,
          role: 'OWNER',
          is_active: true,
          created_by: userId,
          updated_by: userId
        })

      if (!membershipError) {
        // Atualizar primary_organization_id
        await supabase
          .from('users')
          .update({ primary_organization_id: existingOrg.id })
          .eq('id', userId)

        return NextResponse.json({
          success: true,
          message: 'Usuário vinculado à organização existente',
          organizationId: existingOrg.id,
          organizationName: existingOrg.name
        })
      }
    }

    // Criar nova organização padrão usando service client (contorna RLS)
    const { data: userInfo } = await supabase
      .from('users')
      .select('email, full_name')
      .eq('id', userId)
      .maybeSingle()

    const orgName = userInfo?.full_name 
      ? `Organização ${userInfo.full_name}`
      : userInfo?.email 
      ? `Organização ${userInfo.email.split('@')[0]}`
      : 'Organização Padrão'

    // Gerar slug único baseado no UUID do usuário + timestamp + random
    // Isso garante unicidade mesmo em requisições simultâneas
    const timestamp = Date.now()
    const randomSuffix = Math.random().toString(36).substring(2, 8)
    const userIdShort = userId.replace(/-/g, '').substring(0, 8)
    const slug = `org-${userIdShort}-${timestamp}-${randomSuffix}`.toLowerCase().replace(/[^a-z0-9-]/g, '-')
    
    // Garantir que slug não excede tamanho máximo (geralmente 255 caracteres)
    const maxSlugLength = 100
    const finalSlug = slug.length > maxSlugLength ? slug.substring(0, maxSlugLength) : slug

    // Criar organização usando service client (contorna RLS)
    let organization: { id: string; name: string } | null = null
    let orgError: any = null
    
    const { data: orgData, error: orgErr } = await supabase
      .from('organizations')
      .insert({
        name: orgName,
        slug: finalSlug,
        created_by: userId,
        updated_by: userId,
        is_active: true
      })
      .select('id, name')
      .single()

    organization = orgData
    orgError = orgErr

    if (orgError) {
      console.error('❌ Erro detalhado ao criar organização:', {
        error: orgError,
        code: orgError.code,
        message: orgError.message,
        details: orgError.details,
        hint: orgError.hint,
        userId,
        orgName,
        slug: finalSlug,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL
      })
      
      // Se for erro de slug duplicado, tentar novamente com outro slug
      if (orgError.code === '23505' || orgError.message?.includes('duplicate') || orgError.message?.includes('unique')) {
        const retrySlug = `org-${userIdShort}-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`
        const { data: retryOrg, error: retryError } = await supabase
          .from('organizations')
          .insert({
            name: orgName,
            slug: retrySlug.substring(0, 100),
            created_by: userId,
            updated_by: userId,
            is_active: true
          })
          .select('id, name')
          .single()
        
        if (retryError || !retryOrg) {
          throw new Error(`Falha ao criar organização (retry): ${retryError?.message || 'Unknown error'}`)
        }
        
        // Usar organização criada no retry
        organization = retryOrg
      } else {
        throw new Error(`Falha ao criar organização: ${orgError.message || 'Unknown error'}`)
      }
    }

    if (!organization) {
      throw new Error('Organização criada mas não retornada')
    }

    // Criar membership
    const { error: membershipError } = await supabase
      .from('memberships')
      .insert({
        user_id: userId,
        organization_id: organization.id,
        role: 'OWNER',
        is_active: true,
        created_by: userId,
        updated_by: userId
      })

    if (membershipError) {
      // Se membership já existe, apenas atualizar
      await supabase
        .from('memberships')
        .update({
          role: 'OWNER',
          is_active: true
        })
        .eq('user_id', userId)
        .eq('organization_id', organization.id)
    }

    // Atualizar primary_organization_id do usuário
    await supabase
      .from('users')
      .update({ primary_organization_id: organization.id })
      .eq('id', userId)

    return NextResponse.json({
      success: true,
      message: 'Organização e membership criados com sucesso',
      organizationId: organization.id,
      organizationName: organization.name
    })

  } catch (error) {
    console.error('❌ [Setup] Erro ao configurar organização:', error)
    
    // Log detalhado do erro
    if (error instanceof Error) {
      console.error('❌ [Setup] Stack trace:', error.stack)
      console.error('❌ [Setup] Error name:', error.name)
      console.error('❌ [Setup] Error message:', error.message)
    } else {
      console.error('❌ [Setup] Erro não é uma instância de Error:', typeof error, error)
    }
    
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido'
    const errorDetails = error instanceof Error ? {
      name: error.name,
      message: error.message,
      stack: error.stack
    } : error
    
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao configurar organização',
        message: errorMessage,
        // Incluir mais detalhes em desenvolvimento
        ...(process.env.NODE_ENV === 'development' && {
          details: errorDetails
        })
      },
      { status: 500 }
    )
  }
}


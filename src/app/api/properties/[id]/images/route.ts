import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const BUCKET_NAME = 'property-images'
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic']

// GET /api/properties/[id]/images - Listar imagens da propriedade
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar organização do usuário
    let organizationId: string | null = null
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (membership) {
      organizationId = membership.organization_id
    } else {
      const { data: userData } = await supabase
        .from('users')
        .select('organization_id')
        .eq('id', user.id)
        .maybeSingle()

      if (userData?.organization_id) {
        organizationId = userData.organization_id
      }
    }

    if (!organizationId) {
      return NextResponse.json(
        { error: 'Usuário não possui organização ativa. Verifique sua conta.' },
        { status: 403 }
      )
    }

    const supabaseService = createServiceClient()
    const propertyId = params.id

    // Verificar se a propriedade existe e pertence à organização
    const { data: property, error: propertyError } = await supabaseService
      .from('properties')
      .select('organization_id')
      .eq('id', propertyId)
      .single()

    if (propertyError || !property) {
      return NextResponse.json(
        { error: 'Propriedade não encontrada' },
        { status: 404 }
      )
    }

    if (property.organization_id !== organizationId) {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }

    // Buscar imagens da propriedade
    let data = null
    let error = null
    
    try {
      const result = await supabaseService.storage
        .from(BUCKET_NAME)
        .list(propertyId, {
          limit: 100,
          offset: 0,
          sortBy: { column: 'created_at', order: 'asc' }
        })
      
      data = result.data
      error = result.error
    } catch (storageError: any) {
      // Se o bucket não existe ou há erro de acesso, retornar array vazio
      if (storageError.message?.includes('not found') || 
          storageError.message?.includes('does not exist') ||
          storageError.message?.includes('Bucket not found')) {
        return NextResponse.json({
          success: true,
          images: []
        })
      }
      return NextResponse.json(
        { error: 'Erro ao acessar storage', details: storageError.message },
        { status: 500 }
      )
    }

    if (error) {
      // Se a pasta não existe, retornar array vazio (normal para propriedades novas)
      if (error.message?.includes('not found') || 
          error.message?.includes('does not exist') ||
          error.message?.includes('Bucket not found')) {
        return NextResponse.json({
          success: true,
          images: []
        })
      }
      return NextResponse.json(
        { error: 'Erro ao listar imagens', details: error.message },
        { status: 500 }
      )
    }

    // Se não houver dados, retornar array vazio
    if (!data || data.length === 0) {
      return NextResponse.json({
        success: true,
        images: []
      })
    }

    // Ordenar por data de criação (mais antiga primeiro)
    const sortedFiles = [...(data || [])].sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0
      return dateA - dateB
    })

    // Converter para formato esperado pelo frontend
    const images = sortedFiles.map((file, index) => {
      const { data: urlData } = supabaseService.storage
        .from(BUCKET_NAME)
        .getPublicUrl(`${propertyId}/${file.name}`)
      
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const format = ext === 'jpeg' ? 'jpg' : ext
      const is_cover = index === 0
      
      return {
        id: file.name,
        property_id: propertyId,
        url: urlData.publicUrl,
        storage_path: `${propertyId}/${file.name}`,
        filename: file.name,
        size: file.metadata?.size || 0,
        width: null,
        height: null,
        format: format,
        is_cover: is_cover,
        order_index: index,
        created_at: file.created_at || new Date().toISOString()
      }
    })

    // Garantir que pelo menos uma imagem seja capa (se houver imagens)
    if (images.length > 0 && !images.some(img => img.is_cover)) {
      images[0].is_cover = true
    }

    return NextResponse.json({
      success: true,
      images
    })
  } catch (error: any) {
    console.error('Erro ao listar imagens:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao listar imagens' },
      { status: 500 }
    )
  }
}

// POST /api/properties/[id]/images - Upload de imagem
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar organização do usuário
    let organizationId: string | null = null
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (membership) {
      organizationId = membership.organization_id
    } else {
      const { data: userData } = await supabase
        .from('users')
        .select('organization_id')
        .eq('id', user.id)
        .maybeSingle()

      if (userData?.organization_id) {
        organizationId = userData.organization_id
      }
    }

    if (!organizationId) {
      return NextResponse.json(
        { error: 'Usuário não possui organização ativa. Verifique sua conta.' },
        { status: 403 }
      )
    }

    const supabaseService = createServiceClient()
    const propertyId = params.id

    // Verificar se a propriedade existe e pertence à organização
    const { data: property, error: propertyError } = await supabaseService
      .from('properties')
      .select('organization_id')
      .eq('id', propertyId)
      .single()

    if (propertyError || !property) {
      return NextResponse.json(
        { error: 'Propriedade não encontrada' },
        { status: 404 }
      )
    }

    if (property.organization_id !== organizationId) {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }

    // Obter FormData
    const formData = await request.formData()
    const files = formData.getAll('images') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'Nenhum arquivo enviado' },
        { status: 400 }
      )
    }

    const uploaded = []
    const failed = []

    // Upload de cada arquivo
    for (const file of files) {
      try {
        // Validar tipo
        if (!ALLOWED_TYPES.includes(file.type)) {
          failed.push({ filename: file.name, error: 'Tipo não suportado' })
          continue
        }

        // Validar tamanho
        if (file.size > MAX_FILE_SIZE) {
          failed.push({ filename: file.name, error: 'Arquivo muito grande (máximo 10MB)' })
          continue
        }

        // Gerar nome único
        const timestamp = Date.now()
        const randomStr = Math.random().toString(36).substring(2, 8)
        const ext = file.name.split('.').pop() || 'jpg'
        const filename = `${timestamp}-${randomStr}.${ext}`
        const storage_path = `${propertyId}/${filename}`

        // Fazer upload usando supabaseService para garantir permissões corretas
        const { data: uploadData, error: uploadError } = await supabaseService.storage
          .from(BUCKET_NAME)
          .upload(storage_path, file, {
            contentType: file.type,
            upsert: false
          })

        if (uploadError) {
          // Se o bucket não existe, tentar criar
          if (uploadError.message?.includes('Bucket not found') || 
              uploadError.message?.includes('not found')) {
            try {
              await supabaseService.storage.createBucket(BUCKET_NAME, {
                public: true,
                fileSizeLimit: MAX_FILE_SIZE,
                allowedMimeTypes: ALLOWED_TYPES
              })
              // Tentar upload novamente após criar bucket
              const retryResult = await supabaseService.storage
                .from(BUCKET_NAME)
                .upload(storage_path, file, {
                  contentType: file.type,
                  upsert: false
                })
              
              if (retryResult.error) {
                failed.push({ filename: file.name, error: retryResult.error.message })
                continue
              }
              // Upload bem-sucedido após criar bucket
              const { data: urlData } = supabaseService.storage
                .from(BUCKET_NAME)
                .getPublicUrl(retryResult.data.path)

              uploaded.push({
                id: filename,
                property_id: propertyId,
                url: urlData.publicUrl,
                storage_path: retryResult.data.path,
                filename: filename,
                size: file.size,
                format: ext === 'jpeg' ? 'jpg' : ext,
                is_cover: false,
                order_index: 0,
                created_at: new Date().toISOString()
              })
              continue
            } catch (createError: any) {
              failed.push({ filename: file.name, error: `Erro ao criar bucket: ${createError.message}` })
              continue
            }
          } else {
            failed.push({ filename: file.name, error: uploadError.message })
            continue
          }
        }

        // Obter URL pública usando supabaseService
        const { data: urlData } = supabaseService.storage
          .from(BUCKET_NAME)
          .getPublicUrl(uploadData.path)

        uploaded.push({
          id: filename,
          property_id: propertyId,
          url: urlData.publicUrl,
          storage_path: uploadData.path,
          filename: filename,
          size: file.size,
          format: ext === 'jpeg' ? 'jpg' : ext,
          is_cover: false,
          order_index: 0,
          created_at: new Date().toISOString()
        })
      } catch (error: any) {
        failed.push({ filename: file.name, error: error.message || 'Erro desconhecido' })
      }
    }

    return NextResponse.json({
      success: true,
      uploaded: uploaded.length,
      failed: failed.length,
      results: uploaded,
      errors: failed
    })
  } catch (error: any) {
    console.error('Erro ao fazer upload:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao fazer upload' },
      { status: 500 }
    )
  }
}

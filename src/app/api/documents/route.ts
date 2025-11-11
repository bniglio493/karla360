import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { createServiceClient } from '@/lib/supabase/server'

const BUCKET_NAME = 'documents'
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
const ALLOWED_TYPES = [
  // Documents
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  // Spreadsheets
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  // Images
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  // Videos
  'video/mp4',
  'video/webm',
  // Archives
  'application/zip',
  'application/x-rar-compressed',
  // Other
  'text/plain',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'
]

// GET /api/documents - List documents
export async function GET(request: NextRequest) {
  try {
    console.log('📥 [Documents API GET] Request received')
    const supabase = createRouteHandlerClient({ cookies })
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    console.log('🔐 [Documents API GET] Auth check:', {
      hasUser: !!user,
      authError: authError?.message,
      userId: user?.id
    })
    
    if (authError || !user) {
      console.error('❌ [Documents API GET] Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get organization_id from query params or user metadata
    const searchParams = request.nextUrl.searchParams
    const organizationId = searchParams.get('organization_id')
    
    if (!organizationId) {
      return NextResponse.json({ error: 'organization_id is required' }, { status: 400 })
    }

    // Build query
    let query = supabase
      .from('documents')
      .select(`
        *,
        uploaded_by_user:users!documents_uploaded_by_fkey(full_name, email),
        property:properties(id, title),
        lead:leads(id),
        contact:contacts(id, name, email)
      `)
      .eq('organization_id', organizationId)
      .eq('is_deleted', false)
      .order('uploaded_at', { ascending: false })

    // Apply filters
    const category = searchParams.get('category')
    if (category && category !== 'all') {
      query = query.eq('category', category)
    }

    const type = searchParams.get('type')
    if (type && type !== 'all') {
      query = query.eq('type', type)
    }

    const status = searchParams.get('status')
    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    const search = searchParams.get('search')
    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`)
    }

    // Filter by property_id if provided
    const propertyId = searchParams.get('property_id')
    if (propertyId) {
      query = query.eq('property_id', propertyId)
    }

    // Filter by lead_id if provided
    const leadId = searchParams.get('lead_id')
    if (leadId) {
      query = query.eq('lead_id', leadId)
    }

    // Filter by contact_id if provided
    const contactId = searchParams.get('contact_id')
    if (contactId) {
      query = query.eq('contact_id', contactId)
    }

    const { data, error } = await query

    if (error) {
      console.error('❌ [Documents API GET] Error:', error)
      return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 })
    }

    console.log('✅ [Documents API GET] Success:', { count: data?.length || 0 })
    return NextResponse.json({ success: true, documents: data || [] })
  } catch (error: any) {
    console.error('❌ [Documents API GET] Exception:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}

// POST /api/documents - Upload document
export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const supabaseService = createServiceClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get FormData
    const formData = await request.formData()
    const file = formData.get('file') as File
    const organizationId = formData.get('organization_id') as string
    const category = formData.get('category') as string || 'Outros'
    const type = formData.get('type') as string || 'other'
    const description = formData.get('description') as string || ''
    const tags = formData.get('tags') ? (formData.get('tags') as string).split(',').map(t => t.trim()) : []
    const propertyId = formData.get('property_id') as string || null
    const leadId = formData.get('lead_id') as string || null
    const contactId = formData.get('contact_id') as string || null
    const customName = formData.get('custom_name') as string || null

    if (!file) {
      console.error('❌ [Documents API POST] No file provided')
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (!organizationId) {
      console.error('❌ [Documents API POST] No organization_id provided')
      return NextResponse.json({ error: 'organization_id is required' }, { status: 400 })
    }

    console.log('✅ [Documents API POST] File info:', {
      name: file.name,
      type: file.type,
      size: file.size,
      organizationId
    })

    // Validate file type (allow if type is empty or if it's in the allowed list)
    // Se o tipo estiver vazio, tentar inferir pela extensão do arquivo
    let fileType = file.type
    if (!fileType && file.name) {
      const ext = file.name.split('.').pop()?.toLowerCase()
      const typeMap: Record<string, string> = {
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'png': 'image/png',
        'gif': 'image/gif',
        'webp': 'image/webp',
        'pdf': 'application/pdf',
        'doc': 'application/msword',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xls': 'application/vnd.ms-excel',
        'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'ppt': 'application/vnd.ms-powerpoint',
        'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'mp4': 'video/mp4',
        'webm': 'video/webm',
        'zip': 'application/zip',
        'rar': 'application/x-rar-compressed',
        'txt': 'text/plain',
      }
      fileType = ext ? typeMap[ext] : undefined
    }

    // Validar tipo apenas se estiver especificado e não estiver na lista permitida
    // Permitir tipos não especificados (serão tratados como "other")
    if (fileType && !ALLOWED_TYPES.includes(fileType)) {
      console.warn('⚠️ [Documents API POST] File type not in allowed list, but allowing:', fileType)
      // Não rejeitar, apenas avisar - permitir upload de qualquer tipo
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File too large. Maximum size is 50MB' }, { status: 400 })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomId = crypto.randomUUID().split('-')[0]
    const ext = file.name.split('.').pop()?.toLowerCase() || 'bin'
    const filename = `${randomId}_${timestamp}.${ext}`
    const storage_path = `${organizationId}/${filename}`

    console.log('📤 [Documents API POST] Uploading to:', storage_path)

    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabaseService.storage
      .from(BUCKET_NAME)
      .upload(storage_path, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (uploadError) {
      console.error('❌ [Documents API POST] Upload error:', uploadError)
      console.error('Upload details:', {
        bucket: BUCKET_NAME,
        path: storage_path,
        fileSize: file.size,
        fileName: file.name,
        mimeType: file.type
      })
      
      // Mensagem mais descritiva baseada no tipo de erro
      let errorMessage = 'Failed to upload file'
      let errorDetails = uploadError.message || 'Erro desconhecido'
      
      if (uploadError.message?.includes('not found') || uploadError.message?.includes('bucket')) {
        errorMessage = 'Bucket "documents" não encontrado no Supabase Storage'
        errorDetails = 'É necessário criar o bucket "documents" no Supabase Dashboard. Veja o arquivo CRIAR_BUCKET_DOCUMENTS.md para instruções detalhadas.'
      } else if (uploadError.message?.includes('permission') || uploadError.message?.includes('policy')) {
        errorMessage = 'Sem permissão para fazer upload'
        errorDetails = 'Verifique as políticas de storage do bucket "documents". Certifique-se de que usuários autenticados podem fazer upload.'
      } else {
        errorMessage = uploadError.message || 'Erro desconhecido ao fazer upload'
      }
      
      return NextResponse.json({ 
        error: errorMessage,
        details: errorDetails,
        hint: uploadError.message?.includes('not found') || uploadError.message?.includes('bucket')
          ? 'Acesse: Supabase Dashboard > Storage > New bucket > Nome: "documents" > Marque "Public bucket" > Create'
          : undefined
      }, { status: 500 })
    }

    // Get public URL
    const { data: { publicUrl } } = supabaseService.storage
      .from(BUCKET_NAME)
      .getPublicUrl(storage_path)

    // Usar fileType inferido ou file.type, ou null se não houver
    const finalMimeType = fileType || file.type || null

    console.log('📝 [Documents API POST] Criando registro no banco:', {
      organizationId,
      filename,
      fileSize: file.size,
      mimeType: finalMimeType,
      format: ext,
      type,
      category,
      propertyId,
      leadId,
      contactId
    })

    // Create document record
    const { data: document, error: dbError } = await supabaseService
      .from('documents')
      .insert({
        organization_id: organizationId,
        name: customName || file.name,
        filename: filename,
        file_url: publicUrl,
        file_path: storage_path,
        file_size: file.size,
        mime_type: finalMimeType,
        format: ext,
        type: type,
        category: category,
        description: description || null,
        tags: tags.length > 0 ? tags : null,
        status: 'approved',
        property_id: propertyId || null,
        lead_id: leadId || null,
        contact_id: contactId || null,
        uploaded_by: user.id,
        created_by: user.id,
        updated_by: user.id
      })
      .select(`
        *,
        uploaded_by_user:users!documents_uploaded_by_fkey(full_name, email)
      `)
      .single()

    if (dbError) {
      console.error('❌ [Documents API POST] Database error:', dbError)
      console.error('❌ [Documents API POST] Error details:', {
        code: dbError.code,
        message: dbError.message,
        details: dbError.details,
        hint: dbError.hint
      })
      // Try to delete uploaded file
      try {
        await supabaseService.storage.from(BUCKET_NAME).remove([storage_path])
      } catch (deleteError) {
        console.error('❌ [Documents API POST] Erro ao deletar arquivo do storage:', deleteError)
      }
      return NextResponse.json({ 
        error: 'Failed to create document record',
        details: dbError.message,
        code: dbError.code,
        hint: dbError.hint
      }, { status: 500 })
    }

    console.log('✅ [Documents API POST] Documento criado com sucesso:', document?.id)
    return NextResponse.json({ 
      success: true, 
      document,
      message: 'Document uploaded successfully' 
    })
  } catch (error: any) {
    console.error('❌ [Documents API POST] Exception:', error)
    console.error('❌ [Documents API POST] Exception stack:', error.stack)
    console.error('❌ [Documents API POST] Exception details:', {
      name: error.name,
      message: error.message,
      cause: error.cause
    })
    return NextResponse.json({ 
      error: error.message || 'Internal server error',
      details: error.stack || 'No stack trace available'
    }, { status: 500 })
  }
}

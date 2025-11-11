import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/server'

const BUCKET_NAME = 'documents'

// GET /api/documents/[id] - Get single document
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('documents')
      .select(`
        *,
        uploaded_by_user:users!documents_uploaded_by_fkey(full_name, email),
        property:properties(id, title),
        lead:leads(id),
        contact:contacts(id, name, email)
      `)
      .eq('id', params.id)
      .eq('is_deleted', false)
      .single()

    if (error) {
      console.error('❌ [Documents API GET] Error:', error)
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, document: data })
  } catch (error: any) {
    console.error('❌ [Documents API GET] Exception:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/documents/[id] - Update document
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, category, description, tags, status, is_public } = body

    const updateData: any = {
      updated_by: user.id
    }

    if (name) updateData.name = name
    if (category) updateData.category = category
    if (description !== undefined) updateData.description = description
    if (tags) updateData.tags = tags
    if (status) updateData.status = status
    if (is_public !== undefined) updateData.is_public = is_public

    const { data, error } = await supabase
      .from('documents')
      .update(updateData)
      .eq('id', params.id)
      .select(`
        *,
        uploaded_by_user:users!documents_uploaded_by_fkey(full_name, email),
        property:properties(id, title),
        lead:leads(id),
        contact:contacts(id, name, email)
      `)
      .single()

    if (error) {
      console.error('❌ [Documents API PUT] Error:', error)
      return NextResponse.json({ error: 'Failed to update document' }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      document: data,
      message: 'Document updated successfully' 
    })
  } catch (error: any) {
    console.error('❌ [Documents API PUT] Exception:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/documents/[id] - Delete document
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const supabaseService = createServiceClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get document to get file path
    const { data: document, error: fetchError } = await supabase
      .from('documents')
      .select('file_path, file_url')
      .eq('id', params.id)
      .single()

    if (fetchError || !document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // Soft delete - mark as deleted
    const { error: updateError } = await supabaseService
      .from('documents')
      .update({
        is_deleted: true,
        deleted_at: new Date().toISOString(),
        updated_by: user.id
      })
      .eq('id', params.id)

    if (updateError) {
      console.error('❌ [Documents API DELETE] Update error:', updateError)
      return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
    }

    // Optionally delete file from storage (uncomment if you want to actually delete files)
    // const { error: storageError } = await supabaseService.storage
    //   .from(BUCKET_NAME)
    //   .remove([document.file_path])

    // if (storageError) {
    //   console.error('❌ [Documents API DELETE] Storage error:', storageError)
    //   // Don't fail if file deletion fails
    // }

    return NextResponse.json({ 
      success: true, 
      message: 'Document deleted successfully' 
    })
  } catch (error: any) {
    console.error('❌ [Documents API DELETE] Exception:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}

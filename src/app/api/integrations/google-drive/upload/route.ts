import { NextRequest, NextResponse } from 'next/server'
import { uploadFileToDrive } from '@/lib/integrations/google-drive'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient()
    
    // Verificar autenticação
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    // Buscar organization_id do usuário
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .maybeSingle()

    if (!membership) {
      return NextResponse.json(
        { error: 'Organização não encontrada' },
        { status: 404 }
      )
    }

    const formData = await req.formData()
    const file = formData.get('file') as File
    const fileName = formData.get('fileName') as string || file.name

    if (!file) {
      return NextResponse.json(
        { error: 'Arquivo não fornecido' },
        { status: 400 }
      )
    }

    // Converter File para Buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Upload para Google Drive
    const result = await uploadFileToDrive(
      user.id,
      membership.organization_id,
      buffer,
      fileName,
      file.type || 'application/octet-stream'
    )

    return NextResponse.json({
      success: true,
      fileId: result.fileId,
      webViewLink: result.webViewLink,
    })

  } catch (error: any) {
    console.error('❌ [Google Drive] Erro no upload:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao fazer upload para o Google Drive' },
      { status: 500 }
    )
  }
}


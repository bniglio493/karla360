import { NextRequest, NextResponse } from 'next/server'
import { getGoogleDriveCredentials } from '@/lib/integrations/google-drive'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('user_id')
    const organizationId = searchParams.get('organization_id')

    if (!userId || !organizationId) {
      return NextResponse.json(
        { error: 'user_id e organization_id são obrigatórios', connected: false },
        { status: 400 }
      )
    }

    // Verificar se há credenciais
    try {
      const credentials = await getGoogleDriveCredentials(userId, organizationId)
      
      return NextResponse.json({
        connected: !!credentials,
      })
    } catch (credentialsError: any) {
      console.error('❌ [Google Drive] Erro ao buscar credenciais:', credentialsError)
      // Retornar connected: false em vez de erro para permitir que o usuário se conecte
      return NextResponse.json({
        connected: false,
      })
    }

  } catch (error: any) {
    console.error('❌ [Google Drive] Erro ao verificar conexão:', error)
    return NextResponse.json(
      { error: error.message || 'Erro desconhecido', connected: false },
      { status: 500 }
    )
  }
}


import { NextResponse } from 'next/server'
import { getAuthorizationUrl } from '@/lib/integrations/google-drive'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('user_id')
    const organizationId = searchParams.get('organization_id')

    if (!userId || !organizationId) {
      return NextResponse.json(
        { error: 'user_id e organization_id são obrigatórios' },
        { status: 400 }
      )
    }

    console.log(`🔐 [Google Drive] Iniciando autorização para usuário ${userId}`)

    // Gerar URL de autorização do Google Drive
    const authUrl = getAuthorizationUrl(userId, organizationId)

    console.log(`✅ [Google Drive] URL de autorização gerada`)

    // Redirecionar para Google
    return NextResponse.redirect(authUrl)

  } catch (error: any) {
    console.error('❌ [Google Drive] Erro ao iniciar autorização:', error)
    
    // Mensagem mais amigável para erro de configuração
    if (error.message?.includes('not configured') || error.message?.includes('GOOGLE_CLIENT')) {
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
      return NextResponse.redirect(
        `${baseUrl}/dashboard/corretor/inbox?google_drive_auth=error&message=${encodeURIComponent('Google OAuth não configurado. Configure GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET no .env.local')}`
      )
    }
    
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}


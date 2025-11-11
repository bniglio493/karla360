import { NextResponse } from 'next/server'
import { exchangeCodeForTokens, saveGoogleDriveCredentials } from '@/lib/integrations/google-drive'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    // Construir base URL com fallback
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:3000`

    // Verificar se usuário negou acesso
    if (error) {
      console.warn(`⚠️ [Google Drive] Usuário negou acesso: ${error}`)
      return NextResponse.redirect(
        `${baseUrl}/dashboard/corretor/inbox?google_drive_auth=denied`
      )
    }

    if (!code || !state) {
      return NextResponse.json(
        { error: 'Invalid callback: missing code or state' },
        { status: 400 }
      )
    }

    // Parse state (contém userId e organizationId)
    let userId: string
    let organizationId: string
    try {
      const stateData = JSON.parse(state)
      userId = stateData.userId
      organizationId = stateData.organizationId
    } catch {
      return NextResponse.json(
        { error: 'Invalid state parameter' },
        { status: 400 }
      )
    }

    console.log(`🔐 [Google Drive] Processando callback para usuário ${userId}`)

    // Trocar código por tokens
    console.log(`🔑 [Google Drive] Trocando código por tokens...`)
    const credentials = await exchangeCodeForTokens(code)
    console.log(`✅ [Google Drive] Tokens recebidos do Google`)

    // Salvar no banco
    console.log(`💾 [Google Drive] Salvando credenciais no banco...`)
    await saveGoogleDriveCredentials(userId, organizationId, credentials)
    console.log(`✅ [Google Drive] Tokens salvos com sucesso`)

    // Redirecionar para inbox com sucesso
    return NextResponse.redirect(
      `${baseUrl}/dashboard/corretor/inbox?google_drive_auth=success`
    )

  } catch (error: any) {
    console.error('❌ [Google Drive] Erro no callback:', error)
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:3000`
    return NextResponse.redirect(
      `${baseUrl}/dashboard/corretor/inbox?google_drive_auth=error&message=${encodeURIComponent(error.message)}`
    )
  }
}


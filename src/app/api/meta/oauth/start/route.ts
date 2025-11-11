import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const agentId = url.searchParams.get('agentId')
  const channel = url.searchParams.get('channel')

  const appId = process.env.META_APP_ID
  // Use a origem da requisição para garantir mesma porta/domínio da sessão
  const appUrl = request.nextUrl.origin

  if (!appId || !appUrl) {
    // Redireciona de volta com mensagem amigável (não quebra sessão)
    const backUrl = new URL('/dashboard/corretor/agentes-ia/' + agentId, appUrl)
    backUrl.searchParams.set('tab', 'canais')
    backUrl.searchParams.set('meta_oauth_error', 'Meta OAuth não configurado no ambiente (faltam variáveis)')
    return NextResponse.redirect(backUrl, { status: 302 })
  }

  if (!agentId || !channel) {
    return NextResponse.json({ error: 'Missing agentId or channel' }, { status: 400 })
  }

  const redirectUri = `${appUrl}/api/meta/oauth/callback`
  const scopes = [
    'pages_show_list',
    'pages_manage_metadata',
    'pages_read_engagement',
    'pages_messaging',
    'instagram_basic',
    'instagram_manage_messages',
  ]

  const state = Buffer.from(JSON.stringify({ agentId, channel })).toString('base64url')

  const authUrl = new URL('https://www.facebook.com/v19.0/dialog/oauth')
  authUrl.searchParams.set('client_id', appId)
  authUrl.searchParams.set('redirect_uri', redirectUri)
  authUrl.searchParams.set('response_type', 'code')
  authUrl.searchParams.set('scope', scopes.join(','))
  authUrl.searchParams.set('state', state)

  return NextResponse.redirect(authUrl.toString(), { status: 302 })
}



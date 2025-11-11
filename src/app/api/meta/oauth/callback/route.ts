import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const stateParam = url.searchParams.get('state')

  const appId = process.env.META_APP_ID
  const appSecret = process.env.META_APP_SECRET
  // Use a origem da requisição para alinhar com a sessão do navegador
  const appUrl = request.nextUrl.origin

  if (!appId || !appSecret || !appUrl) {
    return NextResponse.json({ error: 'Meta OAuth not configured' }, { status: 500 })
  }

  if (!code || !stateParam) {
    return NextResponse.json({ error: 'Missing code/state' }, { status: 400 })
  }

  let state: { agentId: string; channel: 'INSTAGRAM' | 'MESSENGER' } | null = null
  try {
    state = JSON.parse(Buffer.from(stateParam, 'base64url').toString())
  } catch {
    return NextResponse.json({ error: 'Invalid state' }, { status: 400 })
  }

  const redirectUri = `${appUrl}/api/meta/oauth/callback`

  try {
    // Exchange code for user access token
    const tokenResp = await fetch(
      `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${appSecret}&code=${encodeURIComponent(code)}`,
      { method: 'GET' }
    )

    if (!tokenResp.ok) {
      const text = await tokenResp.text()
      throw new Error(`Token exchange failed: ${text}`)
    }

    const tokenJson: any = await tokenResp.json()
    const userAccessToken = tokenJson.access_token as string

    // Try auto-connect: list pages the user manages
    let selectedPageId: string | null = null
    let selectedPageAccessToken: string | null = null
    let igBusinessId: string | null = null

    const pagesResp = await fetch(`https://graph.facebook.com/v19.0/me/accounts?access_token=${encodeURIComponent(userAccessToken)}`)
    if (pagesResp.ok) {
      const pagesJson: any = await pagesResp.json()
      const pages = pagesJson?.data || []
      if (Array.isArray(pages) && pages.length === 1) {
        selectedPageId = pages[0].id
        selectedPageAccessToken = pages[0].access_token
      }
    }

    // If exactly one page, try to find IG business account
    if (selectedPageId && selectedPageAccessToken && state.channel === 'INSTAGRAM') {
      const igResp = await fetch(`https://graph.facebook.com/v19.0/${selectedPageId}?fields=instagram_business_account&access_token=${encodeURIComponent(selectedPageAccessToken)}`)
      if (igResp.ok) {
        const igJson: any = await igResp.json()
        igBusinessId = igJson?.instagram_business_account?.id || null
      }
    }

    const supabase = createServiceClient()

    // Resolve created_by/updated_by from agent owner to satisfy NOT NULL
    let createdBy: string | null = null
    try {
      const { data: agentRow } = await supabase
        .from('ai_agents')
        .select('created_by')
        .eq('id', state.agentId)
        .maybeSingle()
      createdBy = agentRow?.created_by || null
    } catch {}
    // Fallback UUID (dev) if not found
    const fallbackUser = '00000000-0000-0000-0000-000000000000'
    const actorId = createdBy || fallbackUser

    // Upsert ai_agent_channels with config
    const baseConfig: any = {
      oauth: 'meta',
      user_access_token: userAccessToken,
      page_id: selectedPageId,
      page_access_token: selectedPageAccessToken,
      ig_business_id: igBusinessId,
      is_connected: Boolean(selectedPageId && selectedPageAccessToken && (state.channel === 'MESSENGER' || (state.channel === 'INSTAGRAM' && igBusinessId))),
      lastUpdated: new Date().toISOString(),
    }

    // Check if channel exists
    const { data: existing, error: checkError } = await supabase
      .from('ai_agent_channels')
      .select('id')
      .eq('agent_id', state.agentId)
      .eq('channel_type', state.channel)
      .limit(1)

    if (checkError) {
      throw checkError
    }

    if (existing && existing.length > 0) {
      const { error: updateError } = await supabase
        .from('ai_agent_channels')
        .update({ is_active: true, config: baseConfig, updated_by: actorId })
        .eq('id', existing[0].id)
      if (updateError) throw updateError
    } else {
      const { error: insertError } = await supabase
        .from('ai_agent_channels')
        .insert({
          agent_id: state.agentId,
          channel_type: state.channel,
          is_active: true,
          config: baseConfig,
          created_by: actorId,
          updated_by: actorId,
        })
      if (insertError) throw insertError
    }

    const back = new URL(`${appUrl}/dashboard/corretor/agentes-ia/${state.agentId}`)
    back.searchParams.set('tab', 'canais')
    if (!selectedPageId) back.searchParams.set('meta_select', '1')
    return NextResponse.redirect(back, { status: 302 })
  } catch (err: any) {
    console.error('[Meta OAuth Callback] Error:', err?.message || err)
    return NextResponse.json({ error: 'OAuth failed', details: err?.message || String(err) }, { status: 500 })
  }
}



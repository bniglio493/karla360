import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const agentId = url.searchParams.get('agentId')
    const channel = url.searchParams.get('channel') as 'INSTAGRAM' | 'MESSENGER'
    if (!agentId || !channel) {
      return NextResponse.json({ error: 'Missing agentId/channel' }, { status: 400 })
    }

    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from('ai_agent_channels')
      .select('config')
      .eq('agent_id', agentId)
      .eq('channel_type', channel)
      .maybeSingle()

    if (error) throw error
    const config: any = data?.config || {}
    const userAccessToken: string | undefined = config.user_access_token
    if (!userAccessToken) {
      return NextResponse.json({ error: 'No user access token. Re-do OAuth.' }, { status: 400 })
    }

    // List pages
    const pagesResp = await fetch(`https://graph.facebook.com/v19.0/me/accounts?access_token=${encodeURIComponent(userAccessToken)}`)
    if (!pagesResp.ok) {
      const text = await pagesResp.text()
      return NextResponse.json({ error: 'Failed to list pages', details: text }, { status: pagesResp.status })
    }
    const pagesJson: any = await pagesResp.json()
    let pages: Array<{ id: string; name: string; access_token?: string }> = pagesJson?.data || []

    if (channel === 'INSTAGRAM') {
      // Filter pages with instagram_business_account
      const igPages: Array<{ id: string; name: string; ig_business_id: string }> = []
      for (const p of pages) {
        const detailResp = await fetch(`https://graph.facebook.com/v19.0/${p.id}?fields=instagram_business_account&access_token=${encodeURIComponent(p.access_token || userAccessToken)}`)
        if (!detailResp.ok) continue
        const detail: any = await detailResp.json()
        const igId = detail?.instagram_business_account?.id
        if (igId) {
          igPages.push({ id: p.id, name: p.name, ig_business_id: igId })
        }
      }
      return NextResponse.json({ options: igPages })
    }

    // Messenger: return pages list
    const cleanPages = pages.map((p: any) => ({ id: p.id, name: p.name }))
    return NextResponse.json({ options: cleanPages })
  } catch (err: any) {
    console.error('[Meta Options] Error:', err?.message || err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const agentId = body.agentId as string
    const channel = body.channel as 'INSTAGRAM' | 'MESSENGER'
    const pageId = body.pageId as string
    if (!agentId || !channel || !pageId) {
      return NextResponse.json({ error: 'Missing agentId/channel/pageId' }, { status: 400 })
    }

    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from('ai_agent_channels')
      .select('id, config')
      .eq('agent_id', agentId)
      .eq('channel_type', channel)
      .maybeSingle()

    if (error) throw error
    const row: any = data
    if (!row) return NextResponse.json({ error: 'Channel not found' }, { status: 404 })

    const config: any = row.config || {}
    const userAccessToken: string | undefined = config.user_access_token
    if (!userAccessToken) {
      return NextResponse.json({ error: 'No user access token. Re-do OAuth.' }, { status: 400 })
    }

    // Find page access token
    const pageTokenResp = await fetch(`https://graph.facebook.com/v19.0/${pageId}?fields=access_token&access_token=${encodeURIComponent(userAccessToken)}`)
    if (!pageTokenResp.ok) {
      const text = await pageTokenResp.text()
      return NextResponse.json({ error: 'Failed to get page access token', details: text }, { status: pageTokenResp.status })
    }
    const pageTokenJson: any = await pageTokenResp.json()
    const pageAccessToken: string | undefined = pageTokenJson?.access_token
    if (!pageAccessToken) {
      return NextResponse.json({ error: 'No page access token' }, { status: 400 })
    }

    let igBusinessId: string | undefined
    if (channel === 'INSTAGRAM') {
      const igResp = await fetch(`https://graph.facebook.com/v19.0/${pageId}?fields=instagram_business_account&access_token=${encodeURIComponent(pageAccessToken)}`)
      if (!igResp.ok) {
        const text = await igResp.text()
        return NextResponse.json({ error: 'Failed to get IG business account', details: text }, { status: igResp.status })
      }
      const igJson: any = await igResp.json()
      igBusinessId = igJson?.instagram_business_account?.id
      if (!igBusinessId) {
        return NextResponse.json({ error: 'Page has no Instagram business account' }, { status: 400 })
      }
    }

    const newConfig = {
      ...config,
      page_id: pageId,
      page_access_token: pageAccessToken,
      ig_business_id: igBusinessId,
      is_connected: true,
      lastUpdated: new Date().toISOString(),
    }

    // Resolve actor for updated_by
    let actorId = '00000000-0000-0000-0000-000000000000'
    try {
      const { data: agentRow } = await supabase
        .from('ai_agents')
        .select('created_by')
        .eq('id', agentId)
        .maybeSingle()
      actorId = agentRow?.created_by || actorId
    } catch {}

    const { error: updateError } = await supabase
      .from('ai_agent_channels')
      .update({ config: newConfig, is_active: true, updated_by: actorId })
      .eq('id', row.id)

    if (updateError) throw updateError

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[Meta Options][POST] Error:', err?.message || err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}



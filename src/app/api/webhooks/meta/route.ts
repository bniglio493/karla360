import { NextRequest, NextResponse } from 'next/server'

// Next.js App Router API route for Meta (Instagram/Messenger) Webhooks
// - GET: verification (hub.challenge)
// - POST: receive events (messages, comments, etc.)

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const VERIFY_TOKEN = process.env.META_WEBHOOK_VERIFY_TOKEN || ''

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const mode = searchParams.get('hub.mode')
    const token = searchParams.get('hub.verify_token')
    const challenge = searchParams.get('hub.challenge')

    if (mode === 'subscribe' && token && challenge) {
      if (!VERIFY_TOKEN) {
        return new NextResponse('Verify token not configured', { status: 500 })
      }
      if (token === VERIFY_TOKEN) {
        return new NextResponse(challenge, { status: 200 })
      }
      return new NextResponse('Forbidden', { status: 403 })
    }

    return new NextResponse('Bad Request', { status: 400 })
  } catch (error) {
    console.error('[Meta Webhook][GET] Error:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Minimal routing: handle both Instagram and Messenger envelopes
    // Future: validate signatures (X-Hub-Signature-256) when using App Secret Proof
    if (body.object === 'page' && Array.isArray(body.entry)) {
      // Messenger/Page events
      for (const entry of body.entry) {
        const messaging = entry.messaging || []
        for (const evt of messaging) {
          console.log('[Meta Webhook][Messenger] Event:', JSON.stringify(evt))
          // TODO: map to conversations/messages tables
        }
      }
    } else if (body.object === 'instagram' && Array.isArray(body.entry)) {
      // Instagram events
      for (const entry of body.entry) {
        const changes = entry.changes || []
        for (const change of changes) {
          console.log('[Meta Webhook][Instagram] Change:', JSON.stringify(change))
          // TODO: map to conversations/messages tables
        }
      }
    } else {
      console.log('[Meta Webhook] Unhandled payload:', JSON.stringify(body))
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('[Meta Webhook][POST] Error:', error?.message || error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}









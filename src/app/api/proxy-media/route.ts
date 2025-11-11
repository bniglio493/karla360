import { NextRequest, NextResponse } from 'next/server'

// Proxy simples para contornar CORS ao carregar mídias externas (ex.: WhatsApp CDN)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const target = searchParams.get('url')
    if (!target) {
      return new NextResponse('Missing url', { status: 400 })
    }

    const decoded = decodeURIComponent(target)
    const upstream = await fetch(decoded, { cache: 'no-store' })
    if (!upstream.ok) {
      return new NextResponse('Upstream error', { status: 502 })
    }

    const contentType = upstream.headers.get('content-type') || 'application/octet-stream'
    const body = upstream.body
    if (!body) {
      return new NextResponse('No content', { status: 204 })
    }

    const res = new NextResponse(body)
    res.headers.set('Content-Type', contentType)
    // Desabilita CORS bloqueante
    res.headers.set('Access-Control-Allow-Origin', '*')
    res.headers.set('Cache-Control', 'public, max-age=60')
    return res
  } catch (e) {
    console.error('Proxy error', e)
    return new NextResponse('Proxy error', { status: 500 })
  }
}
















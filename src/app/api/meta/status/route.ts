import { NextResponse } from 'next/server'

export async function GET() {
  const missing: string[] = []
  if (!process.env.META_APP_ID) missing.push('META_APP_ID')
  if (!process.env.META_APP_SECRET) missing.push('META_APP_SECRET')
  // Webhook verify token é opcional para OAuth, mas útil no setup
  if (!process.env.META_WEBHOOK_VERIFY_TOKEN) missing.push('META_WEBHOOK_VERIFY_TOKEN')

  return NextResponse.json({
    enabled: missing.length === 0,
    missing,
  })
}









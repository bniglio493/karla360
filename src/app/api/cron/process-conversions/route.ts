/**
 * API: /api/cron/process-conversions
 * Processar fila de conversões (Meta Pixel + Google Ads)
 * 
 * CRON: every 5 minutes
 * Vercel Cron: https://vercel.com/docs/cron-jobs
 */

import { NextRequest, NextResponse } from 'next/server'
import { processConversionQueue } from '@/lib/conversions/queue'

// IMPORTANT: Proteger endpoint com secret
const CRON_SECRET = process.env.CRON_SECRET || 'your-secret-here'

export async function GET(request: NextRequest) {
  try {
    // Verificar autorização
    const authHeader = request.headers.get('authorization')
    
    if (authHeader !== `Bearer ${CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Processar fila
    const result = await processConversionQueue()

    return NextResponse.json({
      success: true,
      processed: result.processed,
      failed: result.failed,
      skipped: result.skipped,
      timestamp: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('[CRON] Error processing conversion queue:', error)
    return NextResponse.json(
      { 
        error: error.message || 'Internal server error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}

// POST também suportado (para testar manualmente)
export async function POST(request: NextRequest) {
  return GET(request)
}


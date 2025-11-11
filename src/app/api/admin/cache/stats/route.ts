/**
 * API Endpoint: GET /api/admin/cache/stats
 * 
 * Retorna estatísticas do sistema de cache
 */

import { NextRequest, NextResponse } from 'next/server'
import { getDashboardCache } from '@/lib/cache/dashboard-cache'

export async function GET(request: NextRequest) {
  try {
    const cache = getDashboardCache()
    const stats = cache.getStats()
    
    return NextResponse.json({
      success: true,
      cache: stats,
      timestamp: new Date().toISOString()
    })
    
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Erro ao obter estatísticas do cache'
      },
      { status: 500 }
    )
  }
}

// POST para limpar cache
export async function POST(request: NextRequest) {
  try {
    const { organizationId, userId } = await request.json().catch(() => ({}))
    
    const cache = getDashboardCache()
    
    if (organizationId || userId) {
      // Limpar cache específico
      const keys = []
      if (organizationId) keys.push(`dashboard:${organizationId}`, `metrics:${organizationId}`)
      if (userId) keys.push(`user:${userId}`)
      
      keys.forEach(key => cache.delete(key))
      
      return NextResponse.json({
        success: true,
        message: 'Cache específico limpo',
        cleared: keys.length
      })
    } else {
      // Limpar todo o cache
      cache.clear()
      
      return NextResponse.json({
        success: true,
        message: 'Todo o cache foi limpo'
      })
    }
    
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Erro ao limpar cache'
      },
      { status: 500 }
    )
  }
}


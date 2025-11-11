/**
 * API Endpoint: POST /api/admin/refresh-stats
 * 
 * Atualiza views materializadas de estatísticas
 * Deve ser chamado periodicamente (cron ou intervalo)
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticação (opcional - pode ser chamado sem auth em dev)
    const supabase = await createServiceClient()
    
    // Atualizar stats de leads
    const { error: leadError } = await supabase.rpc('refresh_lead_stats')
    if (leadError) {
      console.error('Erro ao atualizar lead stats:', leadError)
      return NextResponse.json({
        success: false,
        error: 'Erro ao atualizar lead stats',
        details: leadError.message
      }, { status: 500 })
    }
    
    // Atualizar stats de mensagens
    const { error: messageError } = await supabase.rpc('refresh_message_stats')
    if (messageError) {
      console.error('Erro ao atualizar message stats:', messageError)
      return NextResponse.json({
        success: false,
        error: 'Erro ao atualizar message stats',
        details: messageError.message
      }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Views materializadas atualizadas com sucesso',
      timestamp: new Date().toISOString()
    })
    
  } catch (error: any) {
    console.error('Erro ao atualizar stats:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Erro interno do servidor'
      },
      { status: 500 }
    )
  }
}

// GET para verificar status
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServiceClient()
    
    // Verificar se views existem e quando foram atualizadas por último
    const { data: leadStats, error: leadError } = await supabase
      .from('mv_lead_stats_by_org')
      .select('organization_id')
      .limit(1)
    
    const { data: messageStats, error: messageError } = await supabase
      .from('mv_message_stats_by_org')
      .select('organization_id')
      .limit(1)
    
    return NextResponse.json({
      lead_stats: {
        exists: !leadError,
        has_data: (leadStats?.length || 0) > 0,
        error: leadError?.message
      },
      message_stats: {
        exists: !messageError,
        has_data: (messageStats?.length || 0) > 0,
        error: messageError?.message
      },
      refresh_functions: {
        refresh_lead_stats: true,
        refresh_message_stats: true
      }
    })
    
  } catch (error: any) {
    return NextResponse.json(
      {
        error: error.message || 'Erro ao verificar status'
      },
      { status: 500 }
    )
  }
}


import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * API de Correção Automática na Inicialização
 * Executa todas as verificações e correções necessárias
 * Chamar ao iniciar o sistema: POST /api/admin/startup-fix
 */
export async function POST() {
  const fixes: string[] = []
  const errors: string[] = []

  try {
    const supabase = createServiceClient()

    // ✅ 1. Verificar health check geral (já inclui verificação de trigger)
    // ✅ REMOVIDO: check-lead-trigger separado para evitar deadlock
    // O system-health-check já faz tudo que é necessário
    try {
      const healthResponse = await fetch('http://localhost:3000/api/admin/system-health-check', {
        method: 'POST'
      })
      if (healthResponse.ok) {
        const healthData = await healthResponse.json()
        if (healthData.fixes) {
          fixes.push(...healthData.fixes)
        }
      } else {
        // Se health check retornar que já está em execução, não é erro
        const healthData = await healthResponse.json().catch(() => ({}))
        if (healthData.message?.includes('já estão sendo aplicadas') || 
            healthData.message?.includes('Aguarde antes')) {
          fixes.push('ℹ️ Correções já em execução (concorrência normal)')
        } else {
          errors.push('⚠️ Erro no health check')
        }
      }
    } catch (e: any) {
      // ✅ Tratar deadlock como não-crítico
      if (e?.message?.includes('deadlock') || e?.code === '40P01') {
        fixes.push('ℹ️ Health check em execução (deadlock evitado)')
      } else {
        errors.push('⚠️ Erro no health check')
      }
    }

    // 3. Verificar se há organização padrão
    const { data: orgs } = await supabase
      .from('organizations')
      .select('id')
      .limit(1)

    if (!orgs || orgs.length === 0) {
      const { error: orgError } = await supabase
        .from('organizations')
        .insert({
          id: '00000000-0000-0000-0000-000000000001',
          name: 'Organização Padrão',
          slug: 'organizacao-padrao',
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004',
          is_active: true
        })

      if (!orgError) {
        fixes.push('✅ Organização padrão criada')
      }
    }

    return NextResponse.json({
      success: true,
      message: '✅ Correções aplicadas na inicialização',
      fixes,
      errors: errors.length > 0 ? errors : undefined
    })

  } catch (error) {
    console.error('❌ Erro na correção de inicialização:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro na correção de inicialização',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
        fixes,
        errors
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Verificar health check
    const healthResponse = await fetch('http://localhost:3000/api/admin/system-health-check', {
      method: 'GET'
    })

    if (healthResponse.ok) {
      const healthData = await healthResponse.json()
      return NextResponse.json({
        success: true,
        health: healthData,
        message: 'Sistema verificado'
      })
    }

    return NextResponse.json({
      success: false,
      message: 'Erro ao verificar saúde do sistema'
    }, { status: 500 })

  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao verificar sistema',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}


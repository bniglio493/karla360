import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando valores de enum...')
    
    // Tentar diferentes valores de status
    const statusValues = ['open', 'closed', 'pending', 'resolved', 'active', 'inactive']
    
    const results = []
    
    for (const status of statusValues) {
      try {
        const { data, error } = await supabase
          .from('conversations')
          .insert({
            contact_id: 'bdde7fbc-6680-45a6-97f9-06c8d1de90c1',
            agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8',
            status: status
          })
          .select()
          .single()
        
        results.push({
          status,
          success: !error,
          error: error?.message || null
        })
        
        // Se funcionou, deletar para não poluir
        if (!error && data) {
          await supabase
            .from('conversations')
            .delete()
            .eq('id', data.id)
        }
      } catch (err) {
        results.push({
          status,
          success: false,
          error: err instanceof Error ? err.message : 'Unknown error'
        })
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Valores de enum testados',
      results
    })
    
  } catch (error) {
    console.error('❌ Erro ao verificar enum:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar enum', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}


















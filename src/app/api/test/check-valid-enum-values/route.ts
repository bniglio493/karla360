import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando valores válidos do enum message_channel...')
    
    // Consultar os valores válidos do enum
    const { data, error } = await supabase
      .rpc('get_enum_values', { enum_name: 'message_channel' })
    
    console.log('Enum values result:', { data, error })
    
    // Se não funcionar, tentar uma consulta direta
    const { data: directData, error: directError } = await supabase
      .from('pg_enum')
      .select('enumlabel')
      .eq('enumtypid', '(SELECT oid FROM pg_type WHERE typname = \'message_channel\')')
    
    console.log('Direct query result:', { data: directData, error: directError })
    
    return NextResponse.json({
      success: true,
      message: 'Valores de enum verificados',
      rpc_result: { data, error },
      direct_result: { data: directData, error: directError }
    })
    
  } catch (error) {
    console.error('❌ Erro ao verificar enum:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar enum', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}


















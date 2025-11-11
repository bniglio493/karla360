import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🏢 Criando organização de teste...')
    
    // Criar organização de teste
    const { data: organization, error: orgError } = await supabase
      .from('organizations')
      .insert({
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Organização Teste',
        slug: 'organizacao-teste',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('Organization result:', { data: organization, error: orgError })
    
    if (orgError) {
      return NextResponse.json({ 
        error: 'Erro ao criar organização', 
        details: orgError.message 
      }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Organização criada com sucesso!',
      data: {
        organization: organization.id
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao criar organização:', error)
    return NextResponse.json(
      { error: 'Erro ao criar organização', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

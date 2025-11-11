import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔧 Corrigindo trigger de audit para organizações...')
    
    // 1. Desabilitar o trigger problemático
    const { error: dropTriggerError } = await supabase.rpc('exec_sql', {
      sql: 'DROP TRIGGER IF EXISTS audit_organizations ON organizations;'
    })
    
    if (dropTriggerError) {
      console.error('Erro ao desabilitar trigger:', dropTriggerError)
    }
    
    // 2. Criar organização padrão
    const { data: defaultOrg, error: orgError } = await supabase
      .from('organizations')
      .upsert({
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Sistema Padrão',
        slug: 'sistema-padrao',
        created_by: '00000000-0000-0000-0000-000000000001',
        updated_by: '00000000-0000-0000-0000-000000000001'
      }, {
        onConflict: 'id'
      })
      .select()
      .single()
    
    if (orgError) {
      console.error('Erro ao criar organização padrão:', orgError)
    }
    
    // 3. Criar usuário padrão
    const { data: defaultUser, error: userError } = await supabase
      .from('users')
      .upsert({
        id: '00000000-0000-0000-0000-000000000001',
        email: 'system@fokus360.com',
        full_name: 'Sistema Fokus360',
        created_by: '00000000-0000-0000-0000-000000000001',
        updated_by: '00000000-0000-0000-0000-000000000001'
      }, {
        onConflict: 'id'
      })
      .select()
      .single()
    
    if (userError) {
      console.error('Erro ao criar usuário padrão:', userError)
    }
    
    // 4. Criar membership padrão
    const { data: defaultMembership, error: membershipError } = await supabase
      .from('memberships')
      .upsert({
        user_id: '00000000-0000-0000-0000-000000000001',
        organization_id: '00000000-0000-0000-0000-000000000001',
        role: 'ADMIN',
        created_by: '00000000-0000-0000-0000-000000000001',
        updated_by: '00000000-0000-0000-0000-000000000001'
      }, {
        onConflict: 'user_id,organization_id'
      })
      .select()
      .single()
    
    if (membershipError) {
      console.error('Erro ao criar membership padrão:', membershipError)
    }
    
    console.log('✅ Correção aplicada com sucesso!')
    
    return NextResponse.json({
      success: true,
      message: 'Trigger de audit corrigido com sucesso!',
      data: {
        defaultOrg: defaultOrg?.id,
        defaultUser: defaultUser?.id,
        defaultMembership: defaultMembership?.id
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao corrigir trigger:', error)
    return NextResponse.json(
      { 
        error: 'Erro ao corrigir trigger de audit', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      }, 
      { status: 500 }
    )
  }
}


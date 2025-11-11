const { createClient } = require('@supabase/supabase-js')

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'
)

async function debugUser() {
  try {
    console.log('🔍 Verificando usuário imob@karla360.com...')
    
    // Buscar usuário
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, subscription_type_id')
      .eq('email', 'imob@karla360.com')
      .single()
    
    console.log('👤 Dados do usuário:', userData)
    console.log('❌ Erro:', userError)
    
    if (userData?.subscription_type_id) {
      // Buscar tipo de subscription
      const { data: subTypeData, error: subTypeError } = await supabase
        .from('subscription_types')
        .select('type')
        .eq('id', userData.subscription_type_id)
        .single()
      
      console.log('📊 Tipo de subscription:', subTypeData)
      console.log('❌ Erro:', subTypeError)
    }
    
    // Listar todos os tipos de subscription
    const { data: allTypes, error: allTypesError } = await supabase
      .from('subscription_types')
      .select('*')
    
    console.log('📋 Todos os tipos de subscription:', allTypes)
    console.log('❌ Erro:', allTypesError)
    
  } catch (error) {
    console.error('💥 Erro geral:', error)
  }
}

debugUser()

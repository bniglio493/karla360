const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'http://localhost:54321'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function fixAuthUsers() {
  try {
    console.log('🔧 Corrigindo usuários de autenticação...')
    
    // Primeiro, vamos limpar qualquer usuário existente no auth
    console.log('🧹 Limpando usuários existentes no auth...')
    const { data: existingUsers } = await supabase.auth.admin.listUsers()
    
    for (const user of existingUsers.users) {
      console.log(`🗑️  Removendo usuário: ${user.email}`)
      await supabase.auth.admin.deleteUser(user.id)
    }
    
    // Agora criar os usuários corretamente
    const users = [
      { email: 'corretor@fokus360.com', password: '123456' },
      { email: 'imobiliaria@fokus360.com', password: '123456' },
      { email: 'broker@fokus360.com', password: '123456' }
    ]
    
    for (const user of users) {
      console.log(`\n👤 Criando usuário: ${user.email}`)
      
      try {
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: user.email,
          password: user.password,
          email_confirm: true,
          user_metadata: {
            role: user.email.includes('corretor') ? 'CORRETOR' : 
                  user.email.includes('imobiliaria') ? 'IMOBILIARIA' : 'BROKER'
          }
        })
        
        if (authError) {
          console.error(`❌ Erro ao criar ${user.email}:`, authError.message)
        } else {
          console.log(`✅ Usuário ${user.email} criado com sucesso!`)
          console.log(`   ID: ${authData.user.id}`)
        }
      } catch (error) {
        console.error(`❌ Erro geral para ${user.email}:`, error.message)
      }
    }
    
    // Testar login
    console.log('\n🔐 Testando login com corretor@fokus360.com...')
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: 'corretor@fokus360.com',
      password: '123456'
    })
    
    if (loginError) {
      console.error('❌ Erro de login:', loginError.message)
    } else {
      console.log('✅ Login bem-sucedido!')
      console.log('👤 Usuário autenticado:', loginData.user?.email)
      console.log('🆔 ID do usuário:', loginData.user?.id)
    }
    
  } catch (error) {
    console.error('❌ Erro geral:', error)
  }
}

fixAuthUsers()

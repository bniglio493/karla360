const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'http://localhost:54321'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const supabase = createClient(supabaseUrl, supabaseKey)

async function createTestUsers() {
  try {
    console.log('👤 Criando usuários de teste...')
    
    const users = [
      { email: 'corretor@fokus360.com', password: '123456' },
      { email: 'imobiliaria@fokus360.com', password: '123456' },
      { email: 'broker@fokus360.com', password: '123456' }
    ]
    
    for (const user of users) {
      console.log(`\n🔐 Criando usuário: ${user.email}`)
      
      const { data, error } = await supabase.auth.signUp({
        email: user.email,
        password: user.password
      })
      
      if (error) {
        if (error.message.includes('already registered')) {
          console.log(`⚠️  Usuário ${user.email} já existe`)
        } else {
          console.error(`❌ Erro ao criar ${user.email}:`, error.message)
        }
      } else {
        console.log(`✅ Usuário ${user.email} criado com sucesso!`)
        console.log(`   ID: ${data.user?.id}`)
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

createTestUsers()

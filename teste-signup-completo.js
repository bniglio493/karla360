#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'http://127.0.0.1:54321';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

async function testarSignup() {
  console.log('\n🧪 Testando Signup Completo...\n');

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // Verificar subscription_types
  console.log('1️⃣ Verificando subscription_types...');
  const { data: subscriptionTypes, error: subError } = await supabase
    .from('subscription_types')
    .select('*');

  if (subError) {
    console.log('   ❌ Erro ao buscar subscription_types:', subError.message);
    return;
  }

  console.log(`   ✅ Encontrados ${subscriptionTypes.length} tipos de assinatura:`);
  subscriptionTypes.forEach(sub => {
    console.log(`      - ${sub.type}: ${sub.name}`);
  });

  // Testar signup
  console.log('\n2️⃣ Criando usuário de teste...');
  const testEmail = `teste-${Date.now()}@karla360.com`;
  const testPassword = 'senha123';

  const { data: signupData, error: signupError } = await supabase.auth.signUp({
    email: testEmail,
    password: testPassword,
    options: {
      data: {
        full_name: 'Usuário Teste Completo'
      }
    }
  });

  if (signupError) {
    console.log('   ❌ Erro no signup:', signupError.message);
    return;
  }

  console.log('   ✅ Usuário criado:', signupData.user.email);
  console.log('   ✅ User ID:', signupData.user.id);

  // Verificar se usuário foi criado na tabela users
  console.log('\n3️⃣ Verificando tabela users...');
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('*')
    .eq('id', signupData.user.id)
    .single();

  if (userError) {
    console.log('   ❌ Erro ao buscar usuário:', userError.message);
  } else {
    console.log('   ✅ Usuário encontrado na tabela users!');
    console.log('      Email:', userData.email);
    console.log('      Nome:', userData.full_name);
  }

  console.log('\n✅ TESTE COMPLETO!\n');
  console.log('═══════════════════════════════════════');
  console.log('  CREDENCIAIS PARA TESTE NO NAVEGADOR:');
  console.log('═══════════════════════════════════════');
  console.log(`  Email: ${testEmail}`);
  console.log(`  Senha: ${testPassword}`);
  console.log('═══════════════════════════════════════\n');
}

testarSignup().catch(console.error);


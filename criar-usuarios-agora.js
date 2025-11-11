#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'http://127.0.0.1:54321';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

async function criarUsuarios() {
  console.log('\n🚀 Criando usuários de teste...\n');

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  const usuarios = [
    { email: 'admin@karla360.com', password: 'senha123', full_name: 'Admin Karla360' },
    { email: 'corretor@karla360.com', password: 'senha123', full_name: 'Corretor Teste' },
    { email: 'teste@karla360.com', password: 'senha123', full_name: 'Usuário Teste' },
  ];

  for (const usuario of usuarios) {
    console.log(`📧 Criando: ${usuario.email}...`);
    
    const { data, error } = await supabase.auth.admin.createUser({
      email: usuario.email,
      password: usuario.password,
      email_confirm: true,
      user_metadata: {
        full_name: usuario.full_name
      }
    });

    if (error) {
      if (error.message.includes('already') || error.message.includes('duplicate')) {
        console.log(`   ℹ️  Já existe: ${usuario.email}`);
      } else {
        console.log(`   ❌ Erro: ${error.message}`);
      }
    } else {
      console.log(`   ✅ Criado: ${usuario.email}`);
    }
  }

  console.log('\n✅ PRONTO!\n');
  console.log('╔════════════════════════════════════════╗');
  console.log('║  CREDENCIAIS PARA LOGIN:               ║');
  console.log('╠════════════════════════════════════════╣');
  console.log('║  Email: admin@karla360.com             ║');
  console.log('║  Senha: senha123                       ║');
  console.log('╚════════════════════════════════════════╝\n');
  console.log('🌐 Acesse: http://localhost:3000\n');
}

criarUsuarios().catch(console.error);


#!/usr/bin/env node

/**
 * Script para criar usuário admin no Supabase local
 * Execute: node criar-admin-agora.js
 */

const { createClient } = require('@supabase/supabase-js');

// Credenciais do Supabase local
const SUPABASE_URL = 'http://127.0.0.1:54321';
const SUPABASE_ANON_KEY = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH';
const SUPABASE_SERVICE_KEY = 'sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz';

async function criarAdmin() {
  console.log('🚀 Iniciando criação de usuário admin...\n');

  // Cliente com service role para criar usuários
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  // Tentar criar usuário
  const usuarios = [
    {
      email: 'admin@karla360.com',
      password: 'senha123',
      full_name: 'Admin Karla360'
    },
    {
      email: 'corretor@karla360.com',
      password: 'senha123',
      full_name: 'Corretor Teste'
    },
    {
      email: 'teste@karla360.com',
      password: 'senha123',
      full_name: 'Usuário Teste'
    }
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
      if (error.message.includes('already exists') || error.message.includes('duplicate')) {
        console.log(`   ℹ️  Usuário já existe: ${usuario.email}`);
      } else {
        console.log(`   ❌ Erro ao criar ${usuario.email}:`, error.message);
      }
    } else {
      console.log(`   ✅ Criado com sucesso: ${usuario.email}`);
    }
  }

  console.log('\n🎉 Processo concluído!\n');
  console.log('📋 CREDENCIAIS PARA LOGIN:\n');
  console.log('┌─────────────────────────────────────────┐');
  console.log('│  Email: admin@karla360.com              │');
  console.log('│  Senha: senha123                        │');
  console.log('└─────────────────────────────────────────┘');
  console.log('\nOU\n');
  console.log('┌─────────────────────────────────────────┐');
  console.log('│  Email: corretor@karla360.com           │');
  console.log('│  Senha: senha123                        │');
  console.log('└─────────────────────────────────────────┘');
  console.log('\n🌐 Acesse: http://localhost:3000\n');
}

criarAdmin().catch(console.error);


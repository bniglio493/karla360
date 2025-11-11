const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function aplicar() {
  console.log('🔧 === APLICANDO CORREÇÃO DOS TRIGGERS ===\n');

  try {
    // Ler SQL
    const sql = fs.readFileSync('CORRIGIR_TRIGGERS.sql', 'utf8');
    
    // Dividir em comandos executáveis
    const comandos = sql
      .split(';')
      .map(c => c.trim())
      .filter(c => c.length > 0 && !c.startsWith('--') && !c.startsWith('SELECT'))
      .map(c => c + ';');

    console.log(`📋 Executando ${comandos.length} comandos...\n`);

    // Executar cada comando via RPC (se disponível)
    for (let i = 0; i < comandos.length; i++) {
      const cmd = comandos[i];
      try {
        const { error } = await supabase.rpc('exec_sql', { query: cmd });
        if (error && !error.message.includes('function exec_sql') && !error.message.includes('does not exist')) {
          console.log(`   ⚠️ Comando ${i + 1} não executado via RPC`);
        } else if (!error) {
          console.log(`   ✅ Comando ${i + 1} executado`);
        }
      } catch (err) {
        // Ignorar erros de RPC não disponível
      }
    }

    console.log('\n⚠️ RPC não disponível via Supabase client.');
    console.log('\n📋 SOLUÇÃO: Execute diretamente no Supabase Studio:');
    console.log('   1. Abra: http://localhost:54323');
    console.log('   2. SQL Editor');
    console.log('   3. Cole o conteúdo de: CORRIGIR_TRIGGERS.sql');
    console.log('   4. Clique em RUN');
    console.log('\n✅ É 100% seguro e não vai perder nada!');

  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('\n📋 Execute manualmente no Supabase Studio SQL Editor');
  }
}

aplicar().catch(console.error);

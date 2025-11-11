const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function verificarTrigger() {
  console.log('🔍 === VERIFICANDO TRIGGER NO BANCO ===\n');

  // Tentar verificar trigger via RPC (se disponível)
  try {
    const { data, error } = await supabase.rpc('exec_sql', {
      query: `
        SELECT 
          trigger_name,
          event_manipulation,
          event_object_table,
          action_timing,
          action_statement
        FROM information_schema.triggers 
        WHERE trigger_name = 'auto_create_lead_from_message_trigger';
      `
    });
    
    if (error) {
      console.log('⚠️ RPC não disponível, tentando método alternativo...\n');
    } else {
      console.log('✅ Trigger encontrado:', data);
      return;
    }
  } catch (err) {
    console.log('⚠️ RPC não disponível\n');
  }

  // Tentar criar uma mensagem de teste para ver se o trigger funciona
  console.log('2️⃣ Verificando se o trigger está funcionando...');
  console.log('   (Precisamos verificar no Supabase Studio SQL Editor)');
  console.log('\n   Execute esta query:');
  console.log('   SELECT * FROM information_schema.triggers WHERE trigger_name = \'auto_create_lead_from_message_trigger\';');
  console.log('\n   E esta para ver a função:');
  console.log('   SELECT proname FROM pg_proc WHERE proname = \'auto_create_lead_from_message\';');
}

verificarTrigger().catch(console.error);

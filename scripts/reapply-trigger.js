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

async function reapplyTrigger() {
  console.log('🔧 === REAPLICANDO TRIGGER DE FORMA SEGURA ===\n');

  // Ler o arquivo SQL
  const sql = fs.readFileSync('supabase/migrations/20251103_reapply_lead_trigger.sql', 'utf8');

  // Dividir em comandos individuais (remover comentários e dividir por ;)
  const commands = sql
    .split(';')
    .map(cmd => cmd.trim())
    .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));

  console.log(`📋 Executando ${commands.length} comandos SQL...\n`);

  // Executar cada comando
  for (let i = 0; i < commands.length; i++) {
    const cmd = commands[i] + ';';
    try {
      // Tentar executar via RPC se disponível
      const { data, error } = await supabase.rpc('exec_sql', { query: cmd });
      
      if (error) {
        // Se RPC não estiver disponível, tentar outro método
        console.log(`   ⚠️ Comando ${i + 1} não pode ser executado via RPC`);
        console.log(`   Tentando método alternativo...`);
      } else {
        console.log(`   ✅ Comando ${i + 1} executado`);
      }
    } catch (err) {
      console.log(`   ⚠️ Comando ${i + 1}: ${err.message}`);
    }
  }

  console.log('\n✅ Verificando se o trigger foi instalado...');
  
  // Verificar se o trigger existe
  const { data: triggerCheck, error: triggerError } = await supabase.rpc('exec_sql', {
    query: "SELECT * FROM information_schema.triggers WHERE trigger_name = 'auto_create_lead_from_message_trigger';"
  });

  if (triggerError) {
    console.log('⚠️ Não foi possível verificar via RPC');
    console.log('   Execute manualmente no Supabase Studio:');
    console.log('   SELECT * FROM information_schema.triggers WHERE trigger_name = \'auto_create_lead_from_message_trigger\';');
  } else {
    if (triggerCheck && triggerCheck.length > 0) {
      console.log('✅✅✅ TRIGGER INSTALADO COM SUCESSO! ✅✅✅');
    } else {
      console.log('⚠️ Trigger não encontrado. Pode precisar ser aplicado manualmente.');
    }
  }

  console.log('\n📋 Próximo passo:');
  console.log('   Envie uma mensagem pelo WhatsApp e verifique se o lead é criado automaticamente.');
}

// Como não podemos executar SQL diretamente via Supabase client sem RPC,
// vamos instruir o usuário a executar no Supabase Studio
console.log('⚠️ Não é possível executar SQL diretamente via Supabase client.');
console.log('📋 Execute o SQL manualmente no Supabase Studio SQL Editor:');
console.log('   Arquivo: supabase/migrations/20251103_reapply_lead_trigger.sql');
console.log('\n   OU copie e cole este comando:');
console.log('\n   DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;');
console.log('   CREATE OR REPLACE FUNCTION auto_create_lead_from_message() RETURNS TRIGGER AS $$');
console.log('   BEGIN');
console.log('     -- Ver código completo em: supabase/migrations/20251103_reapply_lead_trigger.sql');
console.log('   END;');
console.log('   $$ LANGUAGE plpgsql;');
console.log('   CREATE TRIGGER auto_create_lead_from_message_trigger AFTER INSERT ON messages FOR EACH ROW WHEN (NEW.direction = \'INBOUND\' OR NEW.direction IS NULL) EXECUTE FUNCTION auto_create_lead_from_message();');

reapplyTrigger().catch(console.error);

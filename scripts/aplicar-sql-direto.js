const { Client } = require('pg');
require('dotenv').config({ path: '.env.local' });

async function aplicarSQL() {
  console.log('🔧 === APLICANDO TRIGGER DIRETAMENTE NO BANCO ===\n');

  const client = new Client({
    host: '127.0.0.1',
    port: 54322,
    database: 'postgres',
    user: 'postgres',
    password: 'postgres',
  });

  try {
    await client.connect();
    console.log('✅ Conectado ao banco local\n');

    // Ler o arquivo SQL
    const fs = require('fs');
    const sql = fs.readFileSync('supabase/migrations/20251103_reapply_lead_trigger.sql', 'utf8');

    // Executar SQL
    console.log('📋 Aplicando trigger...\n');
    await client.query(sql);

    // Verificar se foi aplicado
    console.log('✅ Verificando instalação...\n');
    const result = await client.query(`
      SELECT 
        trigger_name,
        event_manipulation,
        event_object_table,
        action_timing
      FROM information_schema.triggers 
      WHERE trigger_name = 'auto_create_lead_from_message_trigger'
    `);

    if (result.rows.length > 0) {
      console.log('✅✅✅ TRIGGER INSTALADO COM SUCESSO! ✅✅✅\n');
      console.log('Detalhes do trigger:');
      result.rows.forEach(row => {
        console.log(`   - ${row.trigger_name} (${row.event_manipulation} on ${row.event_object_table})`);
      });
    } else {
      console.log('⚠️ Trigger não encontrado após instalação');
    }

    await client.end();
    console.log('\n✅✅✅ PROCESSO CONCLUÍDO COM SUCESSO! ✅✅✅');
    console.log('\n📋 PRÓXIMO PASSO:');
    console.log('   Envie uma mensagem pelo WhatsApp e verifique se o lead é criado automaticamente.');

  } catch (error) {
    console.error('❌ Erro:', error.message);
    if (error.code === 'MODULE_NOT_FOUND') {
      console.log('\n📋 Instale o módulo pg:');
      console.log('   npm install pg');
    } else {
      console.log('\n📋 SOLUÇÃO ALTERNATIVA:');
      console.log('   Abra o Supabase Studio (http://localhost:54323)');
      console.log('   Vá para SQL Editor');
      console.log('   Cole o conteúdo de: supabase/migrations/20251103_reapply_lead_trigger.sql');
    }
    if (client) await client.end();
  }
}

aplicarSQL().catch(console.error);

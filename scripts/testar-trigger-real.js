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

async function testarTrigger() {
  console.log('🔍 === TESTANDO TRIGGER REAL ===\n');

  // 1. Buscar contato existente
  const { data: contatos } = await supabase
    .from('contacts')
    .select('id, name, phone, email, organization_id')
    .limit(1);

  if (!contatos || contatos.length === 0) {
    console.log('❌ Nenhum contato encontrado!');
    return;
  }

  const contato = contatos[0];
  console.log(`✅ Contato: ${contato.name} (${contato.phone})`);

  // 2. Verificar se já tem lead
  const { data: leadExistente } = await supabase
    .from('leads')
    .select('id')
    .eq('contact_id', contato.id)
    .maybeSingle();

  if (leadExistente) {
    console.log('⚠️ Lead já existe, vamos deletar para testar...');
    await supabase.from('leads').delete().eq('id', leadExistente.id);
    console.log('✅ Lead removido para teste');
  }

  // 3. Criar mensagem de teste
  console.log('\n📨 Criando mensagem de teste...');
  const { data: mensagem, error: msgError } = await supabase
    .from('messages')
    .insert({
      contact_id: contato.id,
      organization_id: contato.organization_id,
      channel: 'WHATSAPP',
      direction: 'INBOUND',
      content: 'Teste de trigger - ' + Date.now(),
      thread_id: 'test-' + Date.now(),
      created_by: '00000000-0000-0000-0000-000000000004',
      updated_by: '00000000-0000-0000-0000-000000000004'
    })
    .select()
    .single();

  if (msgError) {
    console.log('❌ Erro ao criar mensagem:', msgError.message);
    console.log('Detalhes:', JSON.stringify(msgError, null, 2));
    return;
  }

  console.log(`✅ Mensagem criada: ${mensagem.id}`);

  // 4. Aguardar
  console.log('\n⏳ Aguardando trigger executar (3 segundos)...');
  await new Promise(r => setTimeout(r, 3000));

  // 5. Verificar se lead foi criado
  const { data: leadCriado } = await supabase
    .from('leads')
    .select('id, full_name, lead_source, pipeline_stage')
    .eq('contact_id', contato.id)
    .maybeSingle();

  if (leadCriado) {
    console.log('\n✅✅✅ SUCESSO! LEAD CRIADO! ✅✅✅');
    console.log(`   Lead: ${leadCriado.full_name} - ${leadCriado.lead_source} - ${leadCriado.pipeline_stage}`);
    console.log('\n✅ O TRIGGER ESTÁ FUNCIONANDO!');
  } else {
    console.log('\n❌❌❌ FALHA! LEAD NÃO FOI CRIADO! ❌❌❌');
    console.log('\n🔍 Verificando possíveis causas...');
    
    // Verificar trigger
    console.log('\n📋 Execute no Supabase Studio SQL Editor:');
    console.log('SELECT * FROM information_schema.triggers WHERE trigger_name = \'auto_create_lead_from_message_trigger\';');
    console.log('\n📋 E verifique a função:');
    console.log('SELECT proname, prosrc FROM pg_proc WHERE proname = \'auto_create_lead_from_message\';');
  }

  // Limpar mensagem de teste
  await supabase.from('messages').delete().eq('id', mensagem.id);
  console.log('\n🧹 Mensagem de teste removida');
}

testarTrigger().catch(console.error);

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
  console.log('🔍 === TESTANDO TRIGGER DE CRIAÇÃO DE LEAD ===\n');

  // 1. Buscar contato existente
  console.log('1️⃣ Buscando contato existente...');
  const { data: contatos, error: contError } = await supabase
    .from('contacts')
    .select('id, name, phone, email, organization_id')
    .limit(1);

  if (contError || !contatos || contatos.length === 0) {
    console.log('❌ Nenhum contato encontrado!');
    return;
  }

  const contato = contatos[0];
  console.log(`✅ Contato encontrado: ${contato.name} (${contato.phone || contato.email})`);
  console.log(`   Contact ID: ${contato.id}`);
  console.log(`   Organization ID: ${contato.organization_id}`);

  // 2. Verificar se já tem lead
  console.log('\n2️⃣ Verificando se já tem lead...');
  const { data: leadExistente, error: leadError } = await supabase
    .from('leads')
    .select('id, full_name, lead_source')
    .eq('contact_id', contato.id)
    .maybeSingle();

  if (leadExistente) {
    console.log(`⚠️ Lead já existe: ${leadExistente.full_name} (${leadExistente.lead_source})`);
    console.log('   O trigger não precisa criar novo lead.');
    return;
  }

  console.log('✅ Contato NÃO tem lead - perfeito para teste!');

  // 3. Criar mensagem de teste para disparar o trigger
  console.log('\n3️⃣ Criando mensagem de teste para disparar o trigger...');
  const { data: mensagem, error: msgError } = await supabase
    .from('messages')
    .insert({
      contact_id: contato.id,
      organization_id: contato.organization_id,
      channel: 'WHATSAPP',
      direction: 'INBOUND',
      content: 'Teste de trigger - mensagem automática',
      thread_id: 'test-trigger-' + Date.now(),
      created_by: '00000000-0000-0000-0000-000000000004',
      updated_by: '00000000-0000-0000-0000-000000000004'
    })
    .select()
    .single();

  if (msgError) {
    console.log('❌ Erro ao criar mensagem:', msgError.message);
    console.log('   Detalhes:', JSON.stringify(msgError, null, 2));
    return;
  }

  console.log(`✅ Mensagem criada: ${mensagem.id}`);

  // 4. Aguardar um pouco para o trigger executar
  console.log('\n4️⃣ Aguardando trigger executar (2 segundos)...');
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 5. Verificar se o lead foi criado
  console.log('\n5️⃣ Verificando se o lead foi criado...');
  const { data: leadCriado, error: leadCheckError } = await supabase
    .from('leads')
    .select('id, full_name, lead_source, pipeline_stage, created_at')
    .eq('contact_id', contato.id)
    .maybeSingle();

  if (leadCheckError) {
    console.log('❌ Erro ao verificar lead:', leadCheckError.message);
  } else if (leadCriado) {
    console.log('✅✅✅ LEAD CRIADO COM SUCESSO! ✅✅✅');
    console.log(`   Lead ID: ${leadCriado.id}`);
    console.log(`   Nome: ${leadCriado.full_name}`);
    console.log(`   Source: ${leadCriado.lead_source}`);
    console.log(`   Stage: ${leadCriado.pipeline_stage}`);
    console.log(`   Criado em: ${new Date(leadCriado.created_at).toLocaleString()}`);
    console.log('\n   ✅ O TRIGGER ESTÁ FUNCIONANDO!');
  } else {
    console.log('❌❌❌ LEAD NÃO FOI CRIADO! ❌❌❌');
    console.log('   O TRIGGER NÃO ESTÁ FUNCIONANDO!');
    console.log('\n   Possíveis causas:');
    console.log('   1. Trigger não está instalado no banco');
    console.log('   2. Trigger está desabilitado');
    console.log('   3. Erro silencioso na função do trigger');
    console.log('   4. RLS está bloqueando a criação');
  }

  // 6. Limpar mensagem de teste (opcional)
  console.log('\n6️⃣ Limpando mensagem de teste...');
  await supabase
    .from('messages')
    .delete()
    .eq('id', mensagem.id);
  console.log('✅ Mensagem de teste removida');
}

testarTrigger().catch(console.error);

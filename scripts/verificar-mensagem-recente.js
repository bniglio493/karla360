const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

const supabase = createClient(supabaseUrl, supabaseKey);

async function verificar() {
  console.log('🔍 === VERIFICANDO MENSAGEM RECENTE ===\n');

  // 1. Verificar mensagens mais recentes
  console.log('1️⃣ Últimas mensagens recebidas...');
  const { data: messages, error: msgError } = await supabase
    .from('messages')
    .select('id, contact_id, channel, direction, content, created_at, organization_id')
    .order('created_at', { ascending: false })
    .limit(5);

  if (msgError) {
    console.log('❌ Erro:', msgError.message);
    return;
  }

  if (!messages || messages.length === 0) {
    console.log('⚠️ Nenhuma mensagem encontrada!');
    return;
  }

  console.log(`✅ Encontradas ${messages.length} mensagem(ns)`);
  messages.forEach((msg, i) => {
    console.log(`\n   ${i + 1}. Mensagem ID: ${msg.id}`);
    console.log(`      Contact ID: ${msg.contact_id}`);
    console.log(`      Channel: ${msg.channel}`);
    console.log(`      Direction: ${msg.direction}`);
    console.log(`      Created: ${new Date(msg.created_at).toLocaleString()}`);
    console.log(`      Content: ${msg.content?.substring(0, 100)}...`);
  });

  // 2. Verificar contatos dessas mensagens
  console.log('\n2️⃣ Verificando contatos das mensagens...');
  for (const msg of messages) {
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .select('id, name, phone, email, organization_id')
      .eq('id', msg.contact_id)
      .maybeSingle();

    if (contactError) {
      console.log(`   ❌ Erro ao buscar contato ${msg.contact_id}:`, contactError.message);
    } else if (contact) {
      console.log(`\n   Contato: ${contact.name || 'Sem nome'}`);
      console.log(`      Phone: ${contact.phone}`);
      console.log(`      Email: ${contact.email || 'Sem email'}`);
      console.log(`      Contact ID: ${contact.id}`);
    } else {
      console.log(`   ⚠️ Contato ${msg.contact_id} não encontrado!`);
    }

    // 3. Verificar se há lead para esse contato
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('id, full_name, lead_source, pipeline_stage, created_at')
      .eq('contact_id', msg.contact_id)
      .maybeSingle();

    if (leadError) {
      console.log(`   ❌ Erro ao buscar lead:`, leadError.message);
    } else if (lead) {
      console.log(`   ✅ Lead EXISTE: ${lead.full_name} - ${lead.lead_source} - ${lead.pipeline_stage}`);
      console.log(`      Lead criado em: ${new Date(lead.created_at).toLocaleString()}`);
    } else {
      console.log(`   ❌ Lead NÃO EXISTE para este contato!`);
      console.log(`   ⚠️ O TRIGGER NÃO FUNCIONOU!`);
    }
  }
}

verificar().catch(console.error);

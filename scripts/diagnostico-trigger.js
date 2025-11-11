const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

const supabase = createClient(supabaseUrl, supabaseKey, {
  db: {
    schema: 'public',
  },
});

async function diagnosticar() {
  console.log('🔍 === DIAGNÓSTICO DO TRIGGER DE CRIAÇÃO DE LEADS ===\n');

  // 1. Verificar últimos leads
  console.log('1️⃣ Verificando últimos leads criados (últimas 5 horas)...');
  const { data: leads, error: leadsError } = await supabase
    .from('leads')
    .select('id, full_name, lead_source, pipeline_stage, created_at, contact_id')
    .gte('created_at', new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: false })
    .limit(10);

  if (leadsError) {
    console.log('❌ Erro:', leadsError.message);
  } else {
    console.log(`✅ Encontrados ${leads?.length || 0} leads criados nas últimas 5 horas`);
    if (leads && leads.length > 0) {
      leads.forEach((lead, i) => {
        console.log(`   ${i + 1}. ${lead.full_name || 'Sem nome'} - ${lead.lead_source} - ${lead.pipeline_stage} - ${new Date(lead.created_at).toLocaleString()}`);
      });
    } else {
      console.log('   ⚠️ NENHUM LEAD encontrado!');
    }
  }

  // 2. Verificar últimas mensagens
  console.log('\n2️⃣ Verificando últimas mensagens recebidas (últimas 5 horas)...');
  const { data: messages, error: messagesError } = await supabase
    .from('messages')
    .select('id, contact_id, channel, direction, content, created_at')
    .gte('created_at', new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString())
    .or('direction.eq.INBOUND,direction.is.null')
    .order('created_at', { ascending: false })
    .limit(10);

  if (messagesError) {
    console.log('❌ Erro:', messagesError.message);
  } else {
    console.log(`✅ Encontradas ${messages?.length || 0} mensagens recebidas nas últimas 5 horas`);
    if (messages && messages.length > 0) {
      messages.forEach((msg, i) => {
        const contentPreview = msg.content ? msg.content.substring(0, 50) : 'Sem conteúdo';
        console.log(`   ${i + 1}. Contact: ${msg.contact_id} - Channel: ${msg.channel} - ${new Date(msg.created_at).toLocaleString()}`);
        console.log(`      Content: ${contentPreview}...`);
      });
    } else {
      console.log('   ⚠️ NENHUMA MENSAGEM encontrada!');
    }
  }

  // 3. Verificar mensagens sem leads
  console.log('\n3️⃣ Verificando mensagens SEM leads correspondentes...');
  if (messages && messages.length > 0) {
    let mensagensSemLead = 0;
    for (const msg of messages) {
      const { data: lead, error: leadCheckError } = await supabase
        .from('leads')
        .select('id, full_name, pipeline_stage')
        .eq('contact_id', msg.contact_id)
        .maybeSingle();

      if (!lead && !leadCheckError) {
        mensagensSemLead++;
        console.log(`   ⚠️ Mensagem ${msg.id.substring(0, 8)}... (contact: ${msg.contact_id.substring(0, 8)}...) NÃO tem lead!`);
      }
    }
    if (mensagensSemLead === 0) {
      console.log('   ✅ Todas as mensagens têm leads correspondentes');
    } else {
      console.log(`   ❌ ${mensagensSemLead} mensagem(ns) SEM lead!`);
    }
  }

  // 4. Verificar contatos sem leads
  console.log('\n4️⃣ Verificando contatos sem leads (últimas 5 horas)...');
  const { data: contacts, error: contactsError } = await supabase
    .from('contacts')
    .select('id, name, phone, email, created_at')
    .gte('created_at', new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: false })
    .limit(10);

  if (contacts && contacts.length > 0) {
    let contatosSemLead = 0;
    for (const contact of contacts) {
      const { data: lead, error: leadCheckError } = await supabase
        .from('leads')
        .select('id')
        .eq('contact_id', contact.id)
        .maybeSingle();

      if (!lead && !leadCheckError) {
        contatosSemLead++;
        console.log(`   ⚠️ Contato ${contact.name || 'Sem nome'} (${contact.phone || contact.email}) NÃO tem lead!`);
      }
    }
    if (contatosSemLead === 0) {
      console.log('   ✅ Todos os contatos têm leads');
    } else {
      console.log(`   ❌ ${contatosSemLead} contato(s) SEM lead!`);
    }
  }

  console.log('\n✅ Diagnóstico completo!');
  console.log('\n📋 CONCLUSÃO:');
  console.log('   Se há mensagens/contatos SEM leads, o trigger pode não estar funcionando.');
  console.log('   Execute as queries SQL diretamente no Supabase Studio para verificar o trigger.');
}

diagnosticar().catch(console.error);






const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0';

const supabase = createClient(supabaseUrl, supabaseKey);

async function diagnosticar() {
  console.log('🔍 === DIAGNÓSTICO COMPLETO DO TRIGGER ===\n');

  // Verificar leads (últimas 24 horas)
  console.log('1️⃣ Últimos leads criados (últimas 24 horas)...');
  const { data: leads, error: leadsError } = await supabase
    .from('leads')
    .select('id, full_name, lead_source, pipeline_stage, created_at, contact_id')
    .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: false })
    .limit(10);

  console.log(`   ${leads?.length || 0} leads encontrados`);
  if (leads && leads.length > 0) {
    leads.forEach((l, i) => {
      console.log(`   ${i + 1}. ${l.full_name || 'Sem nome'} - ${l.lead_source} - ${new Date(l.created_at).toLocaleString()}`);
    });
  }

  // Verificar mensagens (últimas 24 horas)
  console.log('\n2️⃣ Últimas mensagens recebidas (últimas 24 horas)...');
  const { data: messages, error: messagesError } = await supabase
    .from('messages')
    .select('id, contact_id, channel, direction, created_at')
    .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    .or('direction.eq.INBOUND,direction.is.null')
    .order('created_at', { ascending: false })
    .limit(10);

  console.log(`   ${messages?.length || 0} mensagens encontradas`);
  if (messages && messages.length > 0) {
    messages.forEach((m, i) => {
      console.log(`   ${i + 1}. Contact: ${m.contact_id?.substring(0, 8)}... - Channel: ${m.channel} - ${new Date(m.created_at).toLocaleString()}`);
    });
  }

  // Verificar mensagens sem leads
  console.log('\n3️⃣ Verificando mensagens SEM leads...');
  if (messages && messages.length > 0) {
    let semLead = 0;
    for (const msg of messages) {
      const { data: lead } = await supabase
        .from('leads')
        .select('id')
        .eq('contact_id', msg.contact_id)
        .maybeSingle();
      
      if (!lead) {
        semLead++;
        console.log(`   ⚠️ Mensagem ${msg.id.substring(0, 8)}... (contact: ${msg.contact_id?.substring(0, 8)}...) SEM LEAD!`);
      }
    }
    if (semLead === 0 && messages.length > 0) {
      console.log('   ✅ Todas as mensagens têm leads');
    } else if (semLead > 0) {
      console.log(`   ❌ ${semLead} mensagem(ns) SEM lead - TRIGGER NÃO ESTÁ FUNCIONANDO!`);
    }
  } else {
    console.log('   ℹ️ Nenhuma mensagem para verificar');
  }

  // Verificar total de leads vs mensagens
  console.log('\n4️⃣ Estatísticas gerais...');
  const { count: totalLeads } = await supabase.from('leads').select('*', { count: 'exact', head: true });
  const { count: totalMessages } = await supabase.from('messages').select('*', { count: 'exact', head: true });
  const { count: totalContacts } = await supabase.from('contacts').select('*', { count: 'exact', head: true });
  
  console.log(`   Total de leads: ${totalLeads || 0}`);
  console.log(`   Total de mensagens: ${totalMessages || 0}`);
  console.log(`   Total de contatos: ${totalContacts || 0}`);

  console.log('\n✅ Diagnóstico completo!');
  console.log('\n📋 PRÓXIMO PASSO:');
  console.log('   Execute no Supabase Studio SQL Editor:');
  console.log('   SELECT * FROM information_schema.triggers WHERE trigger_name = \'auto_create_lead_from_message_trigger\';');
}

diagnosticar().catch(console.error);

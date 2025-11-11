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

async function verificar() {
  console.log('🔍 === VERIFICAÇÃO COMPLETA ===\n');

  // 1. Verificar todas as tabelas
  console.log('1️⃣ Verificando dados em todas as tabelas...');
  
  const tabelas = ['messages', 'contacts', 'leads', 'conversations', 'ai_agents'];
  
  for (const tabela of tabelas) {
    try {
      const { count, error } = await supabase
        .from(tabela)
        .select('*', { count: 'exact', head: true });
      
      if (error && error.code !== 'PGRST116') {
        console.log(`   ${tabela}: ❌ Erro - ${error.message}`);
      } else {
        console.log(`   ${tabela}: ${count || 0} registros`);
      }
    } catch (err) {
      console.log(`   ${tabela}: ❌ ${err.message}`);
    }
  }

  // 2. Verificar se há mensagens recentes (sem filtro de direção)
  console.log('\n2️⃣ Verificando mensagens (todas as direções)...');
  const { data: todasMensagens, error: msgError } = await supabase
    .from('messages')
    .select('id, contact_id, channel, direction, created_at')
    .order('created_at', { ascending: false })
    .limit(10);

  if (msgError) {
    console.log('   ❌ Erro:', msgError.message);
  } else {
    console.log(`   ${todasMensagens?.length || 0} mensagem(ns) encontrada(s)`);
    if (todasMensagens && todasMensagens.length > 0) {
      todasMensagens.forEach((msg, i) => {
        console.log(`   ${i + 1}. ${msg.id.substring(0, 8)}... - ${msg.channel} - ${msg.direction} - ${new Date(msg.created_at).toLocaleString()}`);
      });
    }
  }

  // 3. Verificar contatos
  console.log('\n3️⃣ Verificando contatos...');
  const { data: contatos, error: contError } = await supabase
    .from('contacts')
    .select('id, name, phone, email, created_at')
    .order('created_at', { ascending: false })
    .limit(10);

  if (contError) {
    console.log('   ❌ Erro:', contError.message);
  } else {
    console.log(`   ${contatos?.length || 0} contato(s) encontrado(s)`);
    if (contatos && contatos.length > 0) {
      contatos.forEach((c, i) => {
        console.log(`   ${i + 1}. ${c.name || 'Sem nome'} - ${c.phone || c.email} - ${new Date(c.created_at).toLocaleString()}`);
      });
    }
  }

  // 4. Verificar leads
  console.log('\n4️⃣ Verificando leads...');
  const { data: leads, error: leadError } = await supabase
    .from('leads')
    .select('id, full_name, lead_source, pipeline_stage, contact_id, created_at')
    .order('created_at', { ascending: false })
    .limit(10);

  if (leadError) {
    console.log('   ❌ Erro:', leadError.message);
  } else {
    console.log(`   ${leads?.length || 0} lead(s) encontrado(s)`);
    if (leads && leads.length > 0) {
      leads.forEach((l, i) => {
        console.log(`   ${i + 1}. ${l.full_name || 'Sem nome'} - ${l.lead_source} - ${l.pipeline_stage} - ${new Date(l.created_at).toLocaleString()}`);
      });
    }
  }

  // 5. Verificar se há contatos sem leads
  if (contatos && contatos.length > 0) {
    console.log('\n5️⃣ Verificando contatos SEM leads...');
    let semLead = 0;
    for (const contato of contatos) {
      const { data: lead } = await supabase
        .from('leads')
        .select('id')
        .eq('contact_id', contato.id)
        .maybeSingle();
      
      if (!lead) {
        semLead++;
        console.log(`   ⚠️ Contato ${contato.name || 'Sem nome'} (${contato.phone || contato.email}) NÃO tem lead!`);
      }
    }
    if (semLead > 0) {
      console.log(`\n   ❌ ${semLead} contato(s) SEM lead - TRIGGER NÃO ESTÁ FUNCIONANDO!`);
    } else if (contatos.length > 0) {
      console.log('   ✅ Todos os contatos têm leads');
    }
  }

  console.log('\n✅ Verificação completa!');
}

verificar().catch(console.error);

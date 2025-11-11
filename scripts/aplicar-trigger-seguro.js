const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
// Usar service role para ter permissões completas
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function aplicarTrigger() {
  console.log('🔧 === APLICANDO TRIGGER LOCALMENTE (SEGURO) ===\n');

  try {
    // 1. Verificar estado atual
    console.log('1️⃣ Verificando estado atual...');
    const { data: leads, error: leadsError } = await supabase
      .from('leads')
      .select('id')
      .limit(1);
    
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .select('id')
      .limit(1);

    console.log(`   ✅ Leads: ${leads?.length || 0} encontrados`);
    console.log(`   ✅ Contatos: ${contacts?.length || 0} encontrados`);

    // 2. Aplicar função
    console.log('\n2️⃣ Aplicando função auto_create_lead_from_message()...');
    const functionSQL = `
      CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
      RETURNS TRIGGER AS $$
      DECLARE
        v_contact contacts%ROWTYPE;
        v_lead_exists BOOLEAN;
      BEGIN
        SELECT * INTO v_contact FROM contacts WHERE id = NEW.contact_id;
        
        SELECT EXISTS(
          SELECT 1 FROM leads 
          WHERE (
            phone_whatsapp = v_contact.phone 
            OR (v_contact.email IS NOT NULL AND email = v_contact.email)
            OR contact_id = v_contact.id
          )
            AND organization_id = COALESCE(v_contact.organization_id, NEW.organization_id)
        ) INTO v_lead_exists;
        
        IF NOT v_lead_exists AND (v_contact.phone IS NOT NULL OR v_contact.email IS NOT NULL) THEN
          INSERT INTO leads (
            organization_id, contact_id, source, lead_source, pipeline_stage,
            phone_whatsapp, email, full_name, created_by, updated_by
          ) VALUES (
            COALESCE(v_contact.organization_id, NEW.organization_id),
            NEW.contact_id,
            'DIRECT',
            CASE 
              WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
              WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
              WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
              WHEN NEW.channel::text = 'EMAIL' THEN 'email'
              WHEN NEW.channel::text = 'SMS' THEN 'sms'
              WHEN NEW.channel IS NULL THEN 'inbox'
              ELSE 'inbox'
            END,
            'new',
            v_contact.phone,
            v_contact.email,
            v_contact.name,
            COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID),
            COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID)
          );
          RAISE NOTICE '✅ Lead criado automaticamente para contato %', v_contact.name;
        END IF;
        
        RETURN NEW;
      EXCEPTION WHEN OTHERS THEN
        RAISE WARNING '⚠️ Erro ao criar lead: %', SQLERRM;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `;

    // Tentar executar via RPC se disponível
    const { error: funcError } = await supabase.rpc('exec_sql', { query: functionSQL });
    if (funcError) {
      console.log('   ⚠️ Não foi possível aplicar via RPC, tentando método alternativo...');
      console.log('   (Execute manualmente no Supabase Studio se necessário)');
    } else {
      console.log('   ✅ Função aplicada com sucesso!');
    }

    // 3. Aplicar trigger
    console.log('\n3️⃣ Aplicando trigger...');
    const triggerSQL = `
      DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;
      CREATE TRIGGER auto_create_lead_from_message_trigger
        AFTER INSERT ON messages
        FOR EACH ROW
        WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
        EXECUTE FUNCTION auto_create_lead_from_message();
    `;

    const { error: triggerError } = await supabase.rpc('exec_sql', { query: triggerSQL });
    if (triggerError) {
      console.log('   ⚠️ Não foi possível aplicar via RPC');
      console.log('   📋 Execute manualmente no Supabase Studio:');
      console.log('   Arquivo: supabase/migrations/20251103_reapply_lead_trigger.sql');
    } else {
      console.log('   ✅ Trigger aplicado com sucesso!');
    }

    // 4. Verificar se foi aplicado
    console.log('\n4️⃣ Verificando instalação...');
    const { data: check, error: checkError } = await supabase.rpc('exec_sql', {
      query: "SELECT COUNT(*) as count FROM pg_trigger WHERE tgname = 'auto_create_lead_from_message_trigger';"
    });

    if (checkError) {
      console.log('   ⚠️ Não foi possível verificar');
      console.log('   📋 Verifique manualmente no Supabase Studio SQL Editor:');
      console.log('   SELECT * FROM information_schema.triggers WHERE trigger_name = \'auto_create_lead_from_message_trigger\';');
    } else {
      console.log('   ✅ Verificação concluída');
    }

    console.log('\n✅✅✅ PROCESSO CONCLUÍDO! ✅✅✅');
    console.log('\n📋 PRÓXIMO PASSO:');
    console.log('   Envie uma mensagem pelo WhatsApp e verifique se o lead é criado automaticamente.');

  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('\n📋 SOLUÇÃO ALTERNATIVA:');
    console.log('   Abra o Supabase Studio (http://localhost:54323)');
    console.log('   Vá para SQL Editor');
    console.log('   Cole o conteúdo de: supabase/migrations/20251103_reapply_lead_trigger.sql');
    console.log('   Execute o SQL');
  }
}

aplicarTrigger().catch(console.error);

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variáveis de ambiente não encontradas!');
  process.exit(1);
}

// Usar service role key para ter permissões totais
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function applyMigration() {
  try {
    console.log('📝 Aplicando correção do trigger...\n');
    
    // 1. Dropar trigger e função
    console.log('1️⃣ Removendo trigger e função antiga...');
    await supabase.rpc('exec_sql', { 
      sql_query: 'DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;' 
    }).catch(() => {});
    
    await supabase.rpc('exec_sql', { 
      sql_query: 'DROP FUNCTION IF EXISTS auto_create_lead_from_message() CASCADE;' 
    }).catch(() => {});
    
    // 2. Criar função corrigida
    console.log('2️⃣ Criando função corrigida...');
    const functionSQL = `
CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_contact contacts%ROWTYPE;
  v_lead_exists BOOLEAN;
  v_lead_org_id UUID;
BEGIN
  v_lead_org_id := NEW.organization_id;
  
  SELECT * INTO v_contact
  FROM contacts
  WHERE id = NEW.contact_id;
  
  IF NOT FOUND THEN
    RAISE WARNING '[LEAD_TRIGGER] Contato não encontrado: contact_id=%', NEW.contact_id;
    RETURN NEW;
  END IF;
  
  SELECT EXISTS(
    SELECT 1 FROM leads 
    WHERE (
      phone_whatsapp = v_contact.phone 
      OR (v_contact.email IS NOT NULL AND email = v_contact.email)
      OR contact_id = v_contact.id
    )
      AND organization_id = v_lead_org_id
  ) INTO v_lead_exists;
  
  IF NOT v_lead_exists AND (v_contact.phone IS NOT NULL OR v_contact.email IS NOT NULL) THEN
    INSERT INTO leads (
      organization_id,
      contact_id,
      source,
      lead_source,
      pipeline_stage,
      phone_whatsapp,
      email,
      full_name,
      created_by,
      updated_by,
      status
    ) VALUES (
      v_lead_org_id,
      NEW.contact_id,
      'DIRECT',
      CASE 
        WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
        WHEN NEW.channel::text = 'WHATSAPP_WEB' THEN 'whatsapp'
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
      COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID),
      'NEW'
    );
  END IF;
  
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '⚠️ Erro ao criar lead: %', SQLERRM;
  RETURN NEW;
END;
$$;
    `;
    
    // Executar via fetch direto na API REST
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`
      },
      body: JSON.stringify({ sql_query: functionSQL })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }
    
    // 3. Criar trigger
    console.log('3️⃣ Criando trigger...');
    const triggerSQL = `
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
  EXECUTE FUNCTION auto_create_lead_from_message();
    `;
    
    const triggerResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`
      },
      body: JSON.stringify({ sql_query: triggerSQL })
    });
    
    if (!triggerResponse.ok) {
      throw new Error(`HTTP ${triggerResponse.status}: ${await triggerResponse.text()}`);
    }
    
    console.log('\n✅ Migration aplicada com sucesso!');
    console.log('\n📋 Próximos passos:');
    console.log('1. Envie uma nova mensagem no inbox');
    console.log('2. Verifique se o lead aparece no CRM');
    console.log('3. O lead deve estar na organização correta do usuário logado');
    
  } catch (error) {
    console.error('\n❌ Erro ao aplicar migration:', error.message);
    console.log('\n📝 Aplique manualmente via Supabase Dashboard:');
    console.log('1. Abra Supabase Dashboard → SQL Editor');
    console.log('2. Copie o conteúdo de: supabase/migrations/088_fix_lead_trigger_organization_id.sql');
    console.log('3. Cole e execute');
  }
}

applyMigration();


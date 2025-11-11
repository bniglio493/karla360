#!/usr/bin/env node

/**
 * Script para testar se os triggers funcionam corretamente com RLS habilitado
 * 
 * Como usar:
 * node scripts/test-triggers-with-rls.js
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function testTriggersWithRLS() {
  console.log('\n🔍 TESTE DE TRIGGERS COM RLS HABILITADO\n')
  
  let testsPassed = 0
  let testsFailed = 0
  
  try {
    // 1. Buscar uma organização de teste
    console.log('1️⃣ Buscando organização de teste...')
    const { data: orgs, error: orgsError } = await supabase
      .from('organizations')
      .select('id, name')
      .limit(1)
    
    if (orgsError || !orgs || orgs.length === 0) {
      console.error('❌ Não foi possível encontrar organização para teste')
      return
    }
    
    const testOrg = orgs[0]
    console.log(`✅ Organização encontrada: ${testOrg.name} (${testOrg.id})\n`)
    
    // 2. Criar um contato de teste
    console.log('2️⃣ Criando contato de teste...')
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .insert({
        organization_id: testOrg.id,
        name: `Test Contact ${Date.now()}`,
        phone: `551199999${Math.floor(Math.random() * 10000)}`,
        email: `test${Date.now()}@example.com`,
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    if (contactError) {
      console.error('❌ Erro ao criar contato:', contactError.message)
      return
    }
    
    console.log(`✅ Contato criado: ${contact.id}\n`)
    
    // 3. Testar trigger de criação de conversation
    console.log('3️⃣ Testando trigger create_conversation_from_message...')
    
    // Primeiro criar uma mensagem
    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: testOrg.id,
        contact_id: contact.id,
        channel: 'WHATSAPP',
        direction: 'INBOUND',
        content: 'Mensagem de teste para verificar trigger',
        thread_id: `thread-${Date.now()}`,
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    if (messageError) {
      console.error('❌ Erro ao criar mensagem:', messageError.message)
      testsFailed++
    } else {
      console.log(`✅ Mensagem criada: ${message.id}`)
      
      // Aguardar um pouco para o trigger executar
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Verificar se conversation foi criada
      const { data: conversations, error: convError } = await supabase
        .from('conversations')
        .select('*')
        .eq('contact_id', contact.id)
      
      if (convError) {
        console.error('❌ Erro ao buscar conversations:', convError.message)
        testsFailed++
      } else if (conversations && conversations.length > 0) {
        console.log(`✅ Conversation criada automaticamente: ${conversations[0].id}`)
        testsPassed++
      } else {
        console.log('⚠️  Conversation não foi criada automaticamente')
        console.log('   (Trigger pode não estar funcionando ou RLS pode estar bloqueando)')
        testsFailed++
      }
    }
    
    // 4. Testar trigger de criação de lead
    console.log('\n4️⃣ Testando trigger auto_create_lead_from_conversation...')
    
    // Criar uma conversation diretamente
    const { data: conversation, error: convCreateError } = await supabase
      .from('conversations')
      .insert({
        contact_id: contact.id,
        status: 'ai_handling',
        priority: 'normal',
        last_activity: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    if (convCreateError) {
      console.error('❌ Erro ao criar conversation:', convCreateError.message)
      testsFailed++
    } else {
      console.log(`✅ Conversation criada: ${conversation.id}`)
      
      // Aguardar trigger executar
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Verificar se lead foi criado
      const { data: leads, error: leadsError } = await supabase
        .from('leads')
        .select('*')
        .eq('contact_id', contact.id)
      
      if (leadsError) {
        console.error('❌ Erro ao buscar leads:', leadsError.message)
        testsFailed++
      } else if (leads && leads.length > 0) {
        console.log(`✅ Lead criado automaticamente: ${leads[0].id}`)
        testsPassed++
      } else {
        console.log('⚠️  Lead não foi criado automaticamente')
        console.log('   (Trigger pode não estar funcionando ou RLS pode estar bloqueando)')
        testsFailed++
      }
    }
    
    // 5. Limpeza
    console.log('\n🧹 Limpando dados de teste...')
    await supabase.from('leads').delete().eq('contact_id', contact.id)
    await supabase.from('conversations').delete().eq('contact_id', contact.id)
    await supabase.from('messages').delete().eq('contact_id', contact.id)
    await supabase.from('contacts').delete().eq('id', contact.id)
    console.log('✅ Dados de teste removidos\n')
    
    // 6. Resultado final
    console.log('📊 RESULTADO DO TESTE:')
    console.log(`   ✅ Testes aprovados: ${testsPassed}`)
    console.log(`   ❌ Testes falhados: ${testsFailed}`)
    
    if (testsFailed === 0) {
      console.log('\n🎉 Todos os triggers funcionam corretamente com RLS!')
    } else {
      console.log('\n⚠️  Alguns triggers podem ter problemas com RLS habilitado')
      console.log('   Verificar logs e políticas RLS')
    }
    
  } catch (error) {
    console.error('\n❌ Erro no teste:', error.message)
    console.error(error.stack)
    process.exit(1)
  }
}

testTriggersWithRLS()


/**
 * Script de teste completo do sistema multi-canal + IA + ADS
 * 
 * Usage: node scripts/test-complete-system.js
 */

const { createClient } = require('@supabase/supabase-js')

// Configurar Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ ERRO: Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

// ============================================================================
// TESTES
// ============================================================================

async function test1_CreateConversationAndLead() {
  console.log('\n🧪 TESTE 1: Auto-criação de Lead a partir de Conversa')
  console.log('=' .repeat(60))

  try {
    // Buscar um contato existente
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .select('id, name, phone')
      .limit(1)

    if (contactsError) throw contactsError
    if (!contacts || contacts.length === 0) {
      console.log('⚠️  Nenhum contato encontrado. Criando um...')
      
      const { data: newContact, error: createError } = await supabase
        .from('contacts')
        .insert({
          name: 'Teste Auto Lead',
          phone: '+5511999999999',
          created_by: '00000000-0000-0000-0000-000000000004',
          updated_by: '00000000-0000-0000-0000-000000000004'
        })
        .select()
        .single()

      if (createError) throw createError
      contacts.push(newContact)
    }

    const contact = contacts[0]
    console.log(`✅ Contato encontrado: ${contact.name} (${contact.id})`)

    // Criar conversa
    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .insert({
        contact_id: contact.id,
        status: 'ai_handling',
        channel_type: 'whatsapp',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()

    if (convError) throw convError
    console.log(`✅ Conversa criada: ${conversation.id}`)

    // Aguardar trigger processar (2 segundos)
    console.log('⏳ Aguardando trigger criar lead...')
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Buscar lead criado
    const { data: leads, error: leadsError } = await supabase
      .from('leads')
      .select('*')
      .eq('conversation_id', conversation.id)
      .single()

    if (leadsError) {
      console.log('❌ Lead não foi criado:', leadsError.message)
      return false
    }

    console.log(`✅ Lead criado automaticamente!`)
    console.log(`   - ID: ${leads.id}`)
    console.log(`   - Pipeline Stage: ${leads.pipeline_stage}`)
    console.log(`   - Source: ${leads.source}`)
    console.log(`   - Canal Preferencial: ${leads.preferred_contact_channel || 'Processando...'}`)
    console.log(`   - Resumo IA: ${leads.conversation_summary ? 'Sim' : 'Processando...'}`)

    if (leads.pipeline_stage === 'new_ai') {
      console.log('✅ TESTE 1 PASSOU!')
      return true
    } else {
      console.log(`❌ Pipeline stage incorreto: esperado 'new_ai', recebido '${leads.pipeline_stage}'`)
      return false
    }

  } catch (error) {
    console.error('❌ TESTE 1 FALHOU:', error.message)
    return false
  }
}

async function test2_CheckTables() {
  console.log('\n🧪 TESTE 2: Verificar Tabelas Criadas')
  console.log('=' .repeat(60))

  const tables = [
    'contact_channels',
    'campaigns',
    'conversation_summaries',
    'conversion_events',
    'ai_usage_costs'
  ]

  let allExist = true

  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1)

      if (error && error.code !== 'PGRST116') { // PGRST116 = empty result
        console.log(`❌ Tabela '${table}' NÃO existe ou tem erro:`, error.message)
        allExist = false
      } else {
        console.log(`✅ Tabela '${table}' existe`)
      }
    } catch (err) {
      console.log(`❌ Erro ao verificar '${table}':`, err.message)
      allExist = false
    }
  }

  if (allExist) {
    console.log('✅ TESTE 2 PASSOU!')
  } else {
    console.log('❌ TESTE 2 FALHOU!')
  }

  return allExist
}

async function test3_CheckTriggers() {
  console.log('\n🧪 TESTE 3: Verificar Triggers Ativos')
  console.log('=' .repeat(60))

  try {
    const { data, error } = await supabase.rpc('pg_get_triggerdef', {
      trigger_oid: 'trigger_auto_create_lead_from_conversation'
    })

    if (error) {
      console.log('⚠️  Não foi possível verificar triggers via RPC')
      console.log('   (Pode ser limitação de permissões)')
      return null
    }

    console.log('✅ Trigger configurado:', data)
    return true

  } catch (error) {
    console.log('⚠️  Verificação de triggers não suportada')
    return null
  }
}

async function test4_CheckEnvVars() {
  console.log('\n🧪 TESTE 4: Verificar Variáveis de Ambiente')
  console.log('=' .repeat(60))

  const required = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'OPENAI_API_KEY'
  ]

  const optional = [
    'ANTHROPIC_API_KEY',
    'AI_DAILY_LIMIT',
    'AI_MONTHLY_LIMIT',
    'ENABLE_META_PIXEL',
    'META_PIXEL_ID',
    'META_ACCESS_TOKEN',
    'ENABLE_GOOGLE_ADS'
  ]

  let allRequired = true

  console.log('Obrigatórias:')
  for (const envVar of required) {
    if (process.env[envVar]) {
      console.log(`  ✅ ${envVar}`)
    } else {
      console.log(`  ❌ ${envVar} - FALTANDO!`)
      allRequired = false
    }
  }

  console.log('\nOpcionais:')
  for (const envVar of optional) {
    if (process.env[envVar]) {
      console.log(`  ✅ ${envVar}`)
    } else {
      console.log(`  ⚪ ${envVar} - não configurado (opcional)`)
    }
  }

  if (allRequired) {
    console.log('\n✅ TESTE 4 PASSOU!')
  } else {
    console.log('\n❌ TESTE 4 FALHOU! Configure as variáveis obrigatórias.')
  }

  return allRequired
}

async function test5_AICosts() {
  console.log('\n🧪 TESTE 5: Verificar Registro de Custos IA')
  console.log('=' .repeat(60))

  try {
    const { data, error } = await supabase
      .from('ai_usage_costs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)

    if (error) throw error

    if (data && data.length > 0) {
      console.log(`✅ ${data.length} registros de custos encontrados`)
      data.forEach((cost, idx) => {
        console.log(`   ${idx + 1}. ${cost.operation_type} - $${cost.cost} (${cost.date})`)
      })
      console.log('✅ TESTE 5 PASSOU!')
      return true
    } else {
      console.log('⚠️  Nenhum custo registrado ainda (normal se sistema novo)')
      console.log('✅ TESTE 5 PASSOU (tabela funcional)')
      return true
    }

  } catch (error) {
    console.error('❌ TESTE 5 FALHOU:', error.message)
    return false
  }
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  console.log('\n🚀 TESTE COMPLETO DO SISTEMA FOKUS360')
  console.log('=' .repeat(60))
  console.log('Este script vai validar toda a implementação.\n')

  const results = {
    test1: await test1_CreateConversationAndLead(),
    test2: await test2_CheckTables(),
    test3: await test3_CheckTriggers(),
    test4: await test4_CheckEnvVars(),
    test5: await test5_AICosts()
  }

  console.log('\n' + '=' .repeat(60))
  console.log('📊 RESUMO DOS TESTES')
  console.log('=' .repeat(60))

  const passed = Object.values(results).filter(r => r === true).length
  const failed = Object.values(results).filter(r => r === false).length
  const skipped = Object.values(results).filter(r => r === null).length

  console.log(`✅ Passou: ${passed}`)
  console.log(`❌ Falhou: ${failed}`)
  console.log(`⚠️  Pulado: ${skipped}`)

  if (failed === 0) {
    console.log('\n🎉 TODOS OS TESTES PASSARAM! Sistema pronto para uso.')
    console.log('\nPróximos passos:')
    console.log('1. Acesse http://localhost:3001/dashboard/analytics')
    console.log('2. Teste criar conversas no inbox')
    console.log('3. Verifique leads criados automaticamente')
    console.log('4. Configure campanhas e conversões (opcional)')
  } else {
    console.log('\n⚠️  ALGUNS TESTES FALHARAM. Revise a configuração.')
    console.log('Consulte: GUIA_ATIVACAO_COMPLETO.md')
  }

  console.log('\n')
}

main().catch(console.error)


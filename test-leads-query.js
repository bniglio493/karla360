// Script para testar query de leads diretamente
// Execute: node test-leads-query.js

const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente não encontradas!')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testLeadsQuery() {
  console.log('🔍 Testando query de leads...\n')
  
  // 1. Verificar usuário autenticado (simular)
  const orgId = '00000000-0000-0000-0000-000000000001'
  
  // 2. Buscar leads
  const { data: leads, error: leadsError } = await supabase
    .from('leads')
    .select(`
      *,
      contacts:contact_id(
        id,
        name,
        email,
        phone,
        avatar_url
      )
    `)
    .eq('organization_id', orgId)
    .order('created_at', { ascending: false })
    .limit(10)
  
  if (leadsError) {
    console.error('❌ Erro ao buscar leads:', leadsError)
    return
  }
  
  console.log('✅ Leads encontrados:', leads?.length || 0)
  console.log('\n📋 Detalhes dos leads:')
  leads?.forEach((lead, index) => {
    console.log(`\n${index + 1}. Lead ID: ${lead.id}`)
    console.log(`   Nome: ${lead.full_name}`)
    console.log(`   Pipeline Stage: ${lead.pipeline_stage}`)
    console.log(`   Status: ${lead.status}`)
    console.log(`   Organization ID: ${lead.organization_id}`)
    console.log(`   Contact ID: ${lead.contact_id}`)
    console.log(`   Contact: ${lead.contacts?.name || 'N/A'}`)
  })
  
  // 3. Verificar lead específico
  console.log('\n\n🎯 Verificando lead específico:')
  const { data: specificLead, error: specificError } = await supabase
    .from('leads')
    .select('*')
    .eq('id', 'cb3cfb33-f2e3-4474-8d81-80a43c03b667')
    .maybeSingle()
  
  if (specificError) {
    console.error('❌ Erro ao buscar lead específico:', specificError)
  } else {
    console.log('✅ Lead específico encontrado:', specificLead)
  }
}

testLeadsQuery().catch(console.error)


#!/usr/bin/env ts-node

/**
 * Script de Teste de Segurança RLS
 * 
 * Verifica se usuários não conseguem acessar dados de outras organizações
 * 
 * Como usar:
 * 1. Configurar SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local
 * 2. Executar: npx ts-node src/scripts/test-rls-security.ts
 */

import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Erro: SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY devem estar configurados')
  process.exit(1)
}

// Cliente service role (bypass RLS) para criar dados de teste
const serviceClient = createClient(supabaseUrl, supabaseServiceKey)

async function testRLSSecurity() {
  console.log('\n🔒 TESTE DE SEGURANÇA RLS\n')
  console.log('Verificando se usuários não acessam dados de outras organizações...\n')
  
  let testsPassed = 0
  let testsFailed = 0
  
  try {
    // 1. Criar duas organizações de teste
    console.log('1️⃣ Criando organizações de teste...')
    
    const { data: org1, error: org1Error } = await serviceClient
      .from('organizations')
      .insert({
        name: 'Test Org 1',
        slug: `test-org-1-${Date.now()}`,
      })
      .select()
      .single()
    
    if (org1Error) {
      console.error('❌ Erro ao criar org1:', org1Error.message)
      return
    }
    
    const { data: org2, error: org2Error } = await serviceClient
      .from('organizations')
      .insert({
        name: 'Test Org 2',
        slug: `test-org-2-${Date.now()}`,
      })
      .select()
      .single()
    
    if (org2Error) {
      console.error('❌ Erro ao criar org2:', org2Error.message)
      return
    }
    
    console.log(`✅ Org 1 criada: ${org1.id}`)
    console.log(`✅ Org 2 criada: ${org2.id}\n`)
    
    // 2. Criar dois usuários de teste (com service role)
    console.log('2️⃣ Criando usuários de teste...')
    
    // Criar usuários no auth
    const { data: user1Data, error: user1AuthError } = await serviceClient.auth.admin.createUser({
      email: `test-user1-${Date.now()}@test.com`,
      password: 'test123456',
      email_confirm: true,
    })
    
    if (user1AuthError) {
      console.error('❌ Erro ao criar user1 no auth:', user1AuthError.message)
      return
    }
    
    const { data: user2Data, error: user2AuthError } = await serviceClient.auth.admin.createUser({
      email: `test-user2-${Date.now()}@test.com`,
      password: 'test123456',
      email_confirm: true,
    })
    
    if (user2AuthError) {
      console.error('❌ Erro ao criar user2 no auth:', user2AuthError.message)
      return
    }
    
    // Criar registros na tabela users
    const { data: user1, error: user1Error } = await serviceClient
      .from('users')
      .insert({
        id: user1Data.user.id,
        email: user1Data.user.email!,
        primary_organization_id: org1.id,
      })
      .select()
      .single()
    
    const { data: user2, error: user2Error } = await serviceClient
      .from('users')
      .insert({
        id: user2Data.user.id,
        email: user2Data.user.email!,
        primary_organization_id: org2.id,
      })
      .select()
      .single()
    
    if (user1Error || user2Error) {
      console.error('❌ Erro ao criar usuários:', user1Error || user2Error)
      return
    }
    
    // Criar memberships
    await serviceClient.from('memberships').insert({
      user_id: user1.id,
      organization_id: org1.id,
      role: 'OWNER',
      is_active: true,
    })
    
    await serviceClient.from('memberships').insert({
      user_id: user2.id,
      organization_id: org2.id,
      role: 'OWNER',
      is_active: true,
    })
    
    console.log(`✅ User 1 criado: ${user1.id} (Org: ${org1.id})`)
    console.log(`✅ User 2 criado: ${user2.id} (Org: ${org2.id})\n`)
    
    // 3. Criar leads para cada organização (com service role)
    console.log('3️⃣ Criando leads de teste...')
    
    const { data: lead1, error: lead1Error } = await serviceClient
      .from('leads')
      .insert({
        organization_id: org1.id,
        name: 'Lead Org 1',
        status: 'NEW',
        score: 50,
      })
      .select()
      .single()
    
    const { data: lead2, error: lead2Error } = await serviceClient
      .from('leads')
      .insert({
        organization_id: org2.id,
        name: 'Lead Org 2',
        status: 'NEW',
        score: 60,
      })
      .select()
      .single()
    
    if (lead1Error || lead2Error) {
      console.error('❌ Erro ao criar leads:', lead1Error || lead2Error)
      return
    }
    
    console.log(`✅ Lead 1 criado: ${lead1.id} (Org: ${org1.id})`)
    console.log(`✅ Lead 2 criado: ${lead2.id} (Org: ${org2.id})\n`)
    
    // 4. Testar acesso com User 1 (deve ver apenas org1)
    console.log('4️⃣ Testando acesso com User 1...')
    
    if (!user1Data.user.email) {
      throw new Error('User 1 email não foi criado')
    }
    
    const { data: session1 } = await serviceClient.auth.signInWithPassword({
      email: user1Data.user.email,
      password: 'test123456',
    })
    
    if (!session1.session?.access_token) {
      console.error('❌ Falha ao autenticar user1 ou obter token')
      return
    }
    
    const user1AccessToken: string = session1.session.access_token
    const user1Client = createClient(supabaseUrl, user1AccessToken)
    
    // User 1 deve ver lead1
    const { data: user1Leads, error: user1LeadsError } = await user1Client
      .from('leads')
      .select('*')
    
    if (user1LeadsError) {
      console.error('❌ Erro ao buscar leads do user1:', user1LeadsError.message)
      testsFailed++
    } else {
      const user1LeadIds = user1Leads?.map(l => l.id) || []
      if (user1LeadIds.includes(lead1.id) && !user1LeadIds.includes(lead2.id)) {
        console.log('✅ User 1 vê apenas leads da sua organização')
        testsPassed++
      } else {
        console.log('❌ User 1 consegue ver leads de outras organizações!')
        console.log(`   Leads visíveis: ${user1LeadIds.join(', ')}`)
        testsFailed++
      }
    }
    
    // 5. Testar acesso com User 2 (deve ver apenas org2)
    console.log('\n5️⃣ Testando acesso com User 2...')
    
    await serviceClient.auth.signOut()
    
    if (!user2Data.user.email) {
      throw new Error('User 2 email não foi criado')
    }
    
    const { data: session2 } = await serviceClient.auth.signInWithPassword({
      email: user2Data.user.email,
      password: 'test123456',
    })
    
    if (!session2.session?.access_token) {
      console.error('❌ Falha ao autenticar user2 ou obter token')
      return
    }
    
    const user2AccessToken: string = session2.session.access_token
    const user2Client = createClient(supabaseUrl, user2AccessToken)
    
    // User 2 deve ver lead2
    const { data: user2Leads, error: user2LeadsError } = await user2Client
      .from('leads')
      .select('*')
    
    if (user2LeadsError) {
      console.error('❌ Erro ao buscar leads do user2:', user2LeadsError.message)
      testsFailed++
    } else {
      const user2LeadIds = user2Leads?.map(l => l.id) || []
      if (user2LeadIds.includes(lead2.id) && !user2LeadIds.includes(lead1.id)) {
        console.log('✅ User 2 vê apenas leads da sua organização')
        testsPassed++
      } else {
        console.log('❌ User 2 consegue ver leads de outras organizações!')
        console.log(`   Leads visíveis: ${user2LeadIds.join(', ')}`)
        testsFailed++
      }
    }
    
    // 6. Limpeza (com service role)
    console.log('\n🧹 Limpando dados de teste...')
    
    await serviceClient.from('leads').delete().in('id', [lead1.id, lead2.id])
    await serviceClient.from('memberships').delete().in('user_id', [user1.id, user2.id])
    await serviceClient.from('users').delete().in('id', [user1.id, user2.id])
    await serviceClient.auth.admin.deleteUser(user1.id)
    await serviceClient.auth.admin.deleteUser(user2.id)
    await serviceClient.from('organizations').delete().in('id', [org1.id, org2.id])
    
    console.log('✅ Dados de teste removidos\n')
    
    // 7. Resultado final
    console.log('📊 RESULTADO DO TESTE:')
    console.log(`   ✅ Testes aprovados: ${testsPassed}`)
    console.log(`   ❌ Testes falhados: ${testsFailed}`)
    
    if (testsFailed === 0) {
      console.log('\n🎉 Todos os testes de segurança RLS passaram!')
      console.log('   O RLS está funcionando corretamente.')
    } else {
      console.log('\n⚠️  Alguns testes falharam!')
      console.log('   Verifique as políticas RLS nas tabelas críticas.')
      process.exit(1)
    }
    
  } catch (error: any) {
    console.error('\n❌ Erro no teste:', error.message)
    console.error(error.stack)
    process.exit(1)
  }
}

testRLSSecurity()


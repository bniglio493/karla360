#!/usr/bin/env node

/**
 * Script: Verificar Status do Billing para Testes
 * 
 * Verifica se tudo está configurado corretamente para testar FASE 1.4
 * 
 * Uso: node scripts/check-billing-status.js
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkBillingStatus() {
  console.log('\n🔍 VERIFICAÇÃO DO STATUS DO BILLING\n')
  console.log('='.repeat(60))
  
  try {
    // 1. Verificar tabela subscriptions
    console.log('\n1️⃣ Verificando tabela subscriptions...')
    const { data: subscriptions, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)
    
    if (subError) {
      console.error('❌ Erro ao buscar subscriptions:', subError.message)
    } else {
      console.log(`✅ Encontradas ${subscriptions?.length || 0} subscriptions`)
      if (subscriptions && subscriptions.length > 0) {
        subscriptions.forEach((sub, index) => {
          console.log(`\n   Subscription ${index + 1}:`)
          console.log(`   - ID: ${sub.id}`)
          console.log(`   - Plano: ${sub.plan_type || 'N/A'}`)
          console.log(`   - Status: ${sub.status || 'N/A'}`)
          console.log(`   - Stripe Subscription ID: ${sub.stripe_subscription_id || 'N/A'}`)
          console.log(`   - Cancel at period end: ${sub.cancel_at_period_end ? 'Sim' : 'Não'}`)
          console.log(`   - Organization ID: ${sub.organization_id}`)
        })
      } else {
        console.log('⚠️  Nenhuma subscription encontrada')
      }
    }

    // 2. Verificar tabela payment_methods
    console.log('\n2️⃣ Verificando tabela payment_methods...')
    const { data: paymentMethods, error: pmError } = await supabase
      .from('payment_methods')
      .select('*')
      .limit(5)
    
    if (pmError) {
      console.error('❌ Erro ao buscar payment_methods:', pmError.message)
      console.log('   (Tabela pode não existir - isso é normal se usar Stripe diretamente)')
    } else {
      console.log(`✅ Encontrados ${paymentMethods?.length || 0} métodos de pagamento`)
    }

    // 3. Verificar usuários com organizações
    console.log('\n3️⃣ Verificando usuários e organizações...')
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, email, organization_id')
      .limit(3)
    
    if (usersError) {
      console.error('❌ Erro ao buscar usuários:', usersError.message)
    } else {
      console.log(`✅ Encontrados ${users?.length || 0} usuários`)
      if (users && users.length > 0) {
        users.forEach((user, index) => {
          console.log(`\n   Usuário ${index + 1}:`)
          console.log(`   - Email: ${user.email || 'N/A'}`)
          console.log(`   - Organization ID: ${user.organization_id || 'N/A'}`)
        })
      }
    }

    // 4. Verificar estrutura da tabela subscriptions
    console.log('\n4️⃣ Verificando estrutura da tabela subscriptions...')
    const { data: sampleSub, error: sampleError } = await supabase
      .from('subscriptions')
      .select('*')
      .limit(1)
      .single()
    
    if (sampleError && sampleError.code !== 'PGRST116') {
      console.error('❌ Erro ao verificar estrutura:', sampleError.message)
    } else if (sampleSub) {
      const requiredFields = [
        'stripe_subscription_id',
        'plan_type',
        'price_id',
        'status',
        'cancel_at_period_end'
      ]
      
      console.log('✅ Campos obrigatórios:')
      requiredFields.forEach(field => {
        const exists = field in sampleSub
        const value = sampleSub[field]
        console.log(`   ${exists ? '✅' : '❌'} ${field}: ${exists ? (value !== null ? value : 'NULL') : 'NÃO EXISTE'}`)
      })
    } else {
      console.log('⚠️  Tabela subscriptions existe mas está vazia')
    }

    // 5. Resumo e recomendações
    console.log('\n' + '='.repeat(60))
    console.log('\n📊 RESUMO:')
    
    if (!subscriptions || subscriptions.length === 0) {
      console.log('⚠️  Nenhuma subscription encontrada')
      console.log('   → Você pode criar uma nova subscription via /dashboard/corretor/billing')
    } else {
      const activeSubs = subscriptions.filter(s => s.status === 'active')
      console.log(`✅ ${activeSubs.length} subscription(s) ativa(s) encontrada(s)`)
      
      if (activeSubs.length > 0) {
        console.log('\n✅ Você pode testar:')
        console.log('   → Upgrade/Downgrade: /dashboard/corretor/billing → Aba "Planos"')
        console.log('   → Cancelamento: /dashboard/corretor/settings → Aba "Cobrança"')
      }
    }

    console.log('\n📝 Próximos passos:')
    console.log('   1. Acesse: http://localhost:3000/dashboard/corretor/billing')
    console.log('   2. Siga o guia: GUIA_TESTE_FASE_1.4.md')
    console.log('   3. Verifique o console do navegador (F12)')
    console.log('\n')

  } catch (error) {
    console.error('\n❌ Erro no script:', error.message)
    console.error(error.stack)
    process.exit(1)
  }
}

checkBillingStatus()


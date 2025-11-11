/**
 * Script para verificar se as migrations do Stripe foram aplicadas
 */

const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseServiceKey = 'sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function verificarMigrations() {
  console.log('🔍 Verificando migrations do Stripe...\n')

  // Verificar tabelas
  const tabelas = [
    { nome: 'subscriptions', descricao: 'Assinaturas do Stripe' },
    { nome: 'invoices', descricao: 'Faturas do Stripe' },
    { nome: 'webhook_logs', descricao: 'Logs de webhooks' },
  ]

  let todasCriadas = true

  for (const tabela of tabelas) {
    try {
      const { data, error } = await supabase
        .from(tabela.nome)
        .select('*')
        .limit(1)

      if (error) {
        console.log(`❌ Tabela '${tabela.nome}' NÃO encontrada`)
        console.log(`   Erro: ${error.message}\n`)
        todasCriadas = false
      } else {
        console.log(`✅ Tabela '${tabela.nome}' criada com sucesso!`)
        console.log(`   ${tabela.descricao}\n`)
      }
    } catch (err) {
      console.log(`❌ Erro ao verificar '${tabela.nome}': ${err.message}\n`)
      todasCriadas = false
    }
  }

  // Verificar coluna stripe_customer_id na tabela users
  console.log('🔍 Verificando coluna stripe_customer_id...\n')

  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, stripe_customer_id')
      .limit(1)

    if (error) {
      console.log(`❌ Coluna 'stripe_customer_id' NÃO encontrada na tabela users`)
      console.log(`   Erro: ${error.message}\n`)
      todasCriadas = false
    } else {
      console.log(`✅ Coluna 'stripe_customer_id' adicionada com sucesso na tabela users!\n`)
    }
  } catch (err) {
    console.log(`❌ Erro ao verificar coluna: ${err.message}\n`)
    todasCriadas = false
  }

  // Resultado final
  console.log('═'.repeat(60))
  if (todasCriadas) {
    console.log('🎉 SUCESSO! Todas as migrations foram aplicadas corretamente!')
    console.log('═'.repeat(60))
    console.log('\n✅ Próximo passo: Iniciar o sistema')
    console.log('   npm run dev\n')
    console.log('✅ Depois testar em:')
    console.log('   http://localhost:3000/dashboard/corretor/billing\n')
  } else {
    console.log('⚠️  ATENÇÃO! Algumas migrations não foram aplicadas.')
    console.log('═'.repeat(60))
    console.log('\n❌ Execute novamente o script SQL no Supabase Studio:')
    console.log('   aplicar-migrations-stripe.sql\n')
  }
}

verificarMigrations()


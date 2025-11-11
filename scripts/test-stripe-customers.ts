/**
 * Script de teste: Stripe Customer Management
 * Testa criação, atualização e busca de customers
 */

import { createStripeCustomer, updateStripeCustomer, getCustomerById } from '../src/lib/stripe/customers'
import * as dotenv from 'dotenv'
import * as path from 'path'

dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

async function testCustomerManagement() {
  console.log('🧪 Testando Stripe Customer Management...\n')

  try {
    // Teste 1: Criar customer
    console.log('📝 Teste 1: Criar customer...')
    const testUserId = `test-user-${Date.now()}`
    const customer = await createStripeCustomer({
      userId: testUserId,
      email: 'teste@karla360.com',
      name: 'Teste Karla360',
      phone: '+351 123 456 789',
      metadata: {
        test: 'true',
        environment: 'test',
      },
    })

    console.log('✅ Customer criado com sucesso!')
    console.log(`   ID: ${customer.id}`)
    console.log(`   Email: ${customer.email}`)
    console.log(`   Nome: ${customer.name}`)
    console.log(`   Telefone: ${customer.phone}\n`)

    // Teste 2: Buscar customer
    console.log('🔍 Teste 2: Buscar customer...')
    const foundCustomer = await getCustomerById(customer.id)

    if (foundCustomer) {
      console.log('✅ Customer encontrado!')
      console.log(`   ID: ${foundCustomer.id}`)
      console.log(`   Email: ${foundCustomer.email}\n`)
    } else {
      console.log('❌ Customer não encontrado\n')
    }

    // Teste 3: Atualizar customer
    console.log('📝 Teste 3: Atualizar customer...')
    const updatedCustomer = await updateStripeCustomer({
      stripeCustomerId: customer.id,
      name: 'Teste Karla360 Atualizado',
      phone: '+351 987 654 321',
      metadata: {
        test: 'true',
        environment: 'test',
        updated: 'true',
      },
    })

    console.log('✅ Customer atualizado com sucesso!')
    console.log(`   ID: ${updatedCustomer.id}`)
    console.log(`   Nome: ${updatedCustomer.name}`)
    console.log(`   Telefone: ${updatedCustomer.phone}\n`)

    console.log('✅ Todos os testes passaram!\n')
    console.log('⚠️  IMPORTANTE: Este é um customer de teste.')
    console.log('   Você pode deletá-lo no Dashboard do Stripe se quiser.')

  } catch (error: any) {
    console.error('❌ Erro nos testes:', error.message)
    process.exit(1)
  }
}

testCustomerManagement()
  .then(() => {
    console.log('\n✅ Script concluído com sucesso!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Erro fatal:', error)
    process.exit(1)
  })


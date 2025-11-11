/**
 * Script para criar produtos e preços no Stripe
 * Sprint 2 - Billing
 */

import Stripe from 'stripe'
import * as dotenv from 'dotenv'
import * as path from 'path'

// Carregar variáveis de ambiente
dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

interface ProductConfig {
  name: string
  description: string
  priceMonthly: number // em centavos (9700 = € 97,00)
  metadata: {
    plan_type: string
    level: string
    limits_leads?: string
    limits_properties?: string
    limits_users?: string
    limits_organizations?: string
  }
}

const products: ProductConfig[] = [
  // ===== CORRETOR =====
  {
    name: 'Karla360 Corretor Básico',
    description: 'CRM + IA + WhatsApp + Analytics básico. Perfeito para começar! Até 100 leads e 50 propriedades.',
    priceMonthly: 9700, // € 97,00
    metadata: {
      plan_type: 'CORRETOR_BASIC',
      level: 'corretor',
      limits_leads: '100',
      limits_properties: '50',
    },
  },
  {
    name: 'Karla360 Corretor Pro',
    description: 'CRM + IA Avançada + WhatsApp + Analytics + Gamificação. Para corretores que querem crescer! Até 500 leads e 200 propriedades.',
    priceMonthly: 19700, // € 197,00
    metadata: {
      plan_type: 'CORRETOR_PRO',
      level: 'corretor',
      limits_leads: '500',
      limits_properties: '200',
    },
  },
  {
    name: 'Karla360 Corretor Premium',
    description: 'Tudo ilimitado + Suporte prioritário + IA completa + Integrações avançadas. Para top performers!',
    priceMonthly: 39700, // € 397,00
    metadata: {
      plan_type: 'CORRETOR_PREMIUM',
      level: 'corretor',
      limits_leads: 'unlimited',
      limits_properties: 'unlimited',
    },
  },

  // ===== IMOBILIÁRIA =====
  {
    name: 'Karla360 Imobiliária Starter',
    description: 'Gestão completa para imobiliárias iniciantes. Até 10 corretores, 1.000 leads e 500 propriedades.',
    priceMonthly: 49700, // € 497,00
    metadata: {
      plan_type: 'IMOBILIARIA_STARTER',
      level: 'imobiliaria',
      limits_users: '10',
      limits_leads: '1000',
      limits_properties: '500',
    },
  },
  {
    name: 'Karla360 Imobiliária Growth',
    description: 'Para imobiliárias em crescimento. Até 30 corretores, 5.000 leads, 2.000 propriedades + Analytics avançado.',
    priceMonthly: 99700, // € 997,00
    metadata: {
      plan_type: 'IMOBILIARIA_GROWTH',
      level: 'imobiliaria',
      limits_users: '30',
      limits_leads: '5000',
      limits_properties: '2000',
    },
  },
  {
    name: 'Karla360 Imobiliária Enterprise',
    description: 'Solução completa e ilimitada. Corretores, leads e propriedades ilimitados + API + Suporte dedicado.',
    priceMonthly: 199700, // € 1.997,00
    metadata: {
      plan_type: 'IMOBILIARIA_ENTERPRISE',
      level: 'imobiliaria',
      limits_users: 'unlimited',
      limits_leads: 'unlimited',
      limits_properties: 'unlimited',
    },
  },

  // ===== BROKER =====
  {
    name: 'Karla360 Broker Standard',
    description: 'Gestão de múltiplas imobiliárias. Até 5 imobiliárias e 50 corretores. Analytics consolidado.',
    priceMonthly: 149700, // € 1.497,00
    metadata: {
      plan_type: 'BROKER_STANDARD',
      level: 'broker',
      limits_organizations: '5',
      limits_users: '50',
    },
  },
  {
    name: 'Karla360 Broker Professional',
    description: 'Para brokers profissionais. Até 20 imobiliárias, 200 corretores + API completa + Relatórios avançados.',
    priceMonthly: 299700, // € 2.997,00
    metadata: {
      plan_type: 'BROKER_PROFESSIONAL',
      level: 'broker',
      limits_organizations: '20',
      limits_users: '200',
    },
  },
  {
    name: 'Karla360 Broker Enterprise',
    description: 'Solução customizada para grandes brokers. Imobiliárias e corretores ilimitados + Customizações + Suporte VIP.',
    priceMonthly: 500000, // € 5.000,00 (placeholder, será sob consulta)
    metadata: {
      plan_type: 'BROKER_ENTERPRISE',
      level: 'broker',
      limits_organizations: 'unlimited',
      limits_users: 'unlimited',
    },
  },
]

async function createProducts() {
  console.log('🚀 Iniciando criação de produtos no Stripe...\n')

  const results = {
    created: 0,
    failed: 0,
    products: [] as any[],
  }

  for (const config of products) {
    try {
      console.log(`📦 Criando: ${config.name}...`)

      // Criar produto
      const product = await stripe.products.create({
        name: config.name,
        description: config.description,
        metadata: config.metadata,
      })

      console.log(`  ✅ Produto criado: ${product.id}`)

      // Criar preço
      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: config.priceMonthly,
        currency: 'eur',
        recurring: {
          interval: 'month',
        },
        metadata: config.metadata,
      })

      console.log(`  ✅ Preço criado: ${price.id} (€ ${config.priceMonthly / 100}/mês)\n`)

      results.created++
      results.products.push({
        name: config.name,
        product_id: product.id,
        price_id: price.id,
        plan_type: config.metadata.plan_type,
        price_monthly: config.priceMonthly / 100,
      })
    } catch (error: any) {
      console.error(`  ❌ Erro ao criar ${config.name}:`, error.message, '\n')
      results.failed++
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log('📊 RESUMO DA CRIAÇÃO DE PRODUTOS')
  console.log('='.repeat(60))
  console.log(`✅ Produtos criados: ${results.created}/${products.length}`)
  console.log(`❌ Falhas: ${results.failed}`)
  console.log('\n📋 PRODUTOS CRIADOS:\n')

  results.products.forEach((p, i) => {
    console.log(`${i + 1}. ${p.name}`)
    console.log(`   Product ID: ${p.product_id}`)
    console.log(`   Price ID: ${p.price_id}`)
    console.log(`   Plan Type: ${p.plan_type}`)
    console.log(`   Preço: € ${p.price_monthly}/mês\n`)
  })

  // Salvar IDs em arquivo JSON
  const fs = require('fs')
  const outputPath = path.join(__dirname, '..', 'stripe-products.json')
  fs.writeFileSync(outputPath, JSON.stringify(results.products, null, 2))
  console.log(`💾 IDs salvos em: stripe-products.json`)
}

createProducts()
  .then(() => {
    console.log('\n✅ Script concluído com sucesso!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Erro fatal:', error)
    process.exit(1)
  })


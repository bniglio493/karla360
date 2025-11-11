/**
 * Script para deletar todos os produtos Karla360 do Stripe
 */

import Stripe from 'stripe'
import * as dotenv from 'dotenv'
import * as path from 'path'

dotenv.config({ path: path.join(__dirname, '..', '.env.local') })

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

async function deleteAllProducts() {
  console.log('🗑️  Deletando produtos Karla360 do Stripe...\n')

  try {
    // Listar todos os produtos
    const products = await stripe.products.list({ limit: 100 })
    
    const karla360Products = products.data.filter(p => 
      p.name.includes('Karla360')
    )

    console.log(`📦 Encontrados ${karla360Products.length} produtos Karla360\n`)

    for (const product of karla360Products) {
      console.log(`🗑️  Deletando: ${product.name}...`)
      
      // Arquivar o produto (soft delete)
      await stripe.products.update(product.id, { active: false })
      
      console.log(`  ✅ Arquivado: ${product.id}\n`)
    }

    console.log('✅ Todos os produtos foram arquivados!')
    console.log('Agora vou recriar em EUR...\n')

  } catch (error: any) {
    console.error('❌ Erro:', error.message)
    process.exit(1)
  }
}

deleteAllProducts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Erro fatal:', error)
    process.exit(1)
  })


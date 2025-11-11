/**
 * Edge Function: Stripe Get Products
 * Obter produtos do Stripe
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import Stripe from 'https://esm.sh/stripe@14.7.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2023-10-16',
    })

    // Get products with prices
    const products = await stripe.products.list({
      active: true,
      expand: ['data.default_price'],
    })

    // Format products for frontend
    const formattedProducts = products.data.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description || '',
      price: product.default_price ? (product.default_price as any).unit_amount / 100 : 0,
      priceId: product.default_price ? (product.default_price as any).id : '',
      features: product.metadata.features ? product.metadata.features.split(',') : [],
      popular: product.metadata.popular === 'true',
      planType: product.metadata.planType || '',
    }))

    return new Response(
      JSON.stringify({ products: formattedProducts }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Error fetching products:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})

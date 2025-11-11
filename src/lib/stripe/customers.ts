/**
 * Stripe Customer Management
 * Funções para criar, atualizar e gerenciar customers no Stripe
 */

import { stripe, StripeMetadata } from './client'
import { createClient } from '@/lib/supabase/server'

export interface CreateCustomerParams {
  userId: string
  email: string
  name?: string
  phone?: string
  metadata?: StripeMetadata
}

export interface UpdateCustomerParams {
  stripeCustomerId: string
  email?: string
  name?: string
  phone?: string
  metadata?: StripeMetadata
}

/**
 * Criar customer no Stripe e sincronizar com Supabase
 */
export async function createStripeCustomer(params: CreateCustomerParams) {
  const { userId, email, name, phone, metadata = {} } = params

  try {
    // Verificar se já existe customer
    const existingCustomer = await getCustomerByUserId(userId)
    if (existingCustomer) {
      console.log(`Customer já existe para user ${userId}:`, existingCustomer.id)
      return existingCustomer
    }

    // Criar customer no Stripe
    const customer = await stripe.customers.create({
      email,
      name: name || undefined,
      phone: phone || undefined,
      metadata: {
        user_id: userId,
        ...metadata,
      },
    })

    console.log(`Customer criado no Stripe: ${customer.id}`)

    // Atualizar user no Supabase com stripe_customer_id
    const supabase = createClient()
    const { error } = await supabase
      .from('users')
      .update({ stripe_customer_id: customer.id })
      .eq('id', userId)

    if (error) {
      console.error('Erro ao atualizar stripe_customer_id no Supabase:', error)
      throw error
    }

    console.log(`stripe_customer_id atualizado no Supabase para user ${userId}`)

    return customer
  } catch (error: any) {
    console.error('Erro ao criar customer no Stripe:', error)
    throw new Error(`Falha ao criar customer: ${error.message}`)
  }
}

/**
 * Atualizar customer no Stripe
 */
export async function updateStripeCustomer(params: UpdateCustomerParams) {
  const { stripeCustomerId, email, name, phone, metadata } = params

  try {
    const updateData: Stripe.CustomerUpdateParams = {}

    if (email) updateData.email = email
    if (name) updateData.name = name
    if (phone) updateData.phone = phone
    if (metadata) updateData.metadata = metadata

    const customer = await stripe.customers.update(stripeCustomerId, updateData)

    console.log(`Customer atualizado no Stripe: ${customer.id}`)

    return customer
  } catch (error: any) {
    console.error('Erro ao atualizar customer no Stripe:', error)
    throw new Error(`Falha ao atualizar customer: ${error.message}`)
  }
}

/**
 * Buscar customer do Stripe por user_id
 */
export async function getCustomerByUserId(userId: string): Promise<Stripe.Customer | null> {
  try {
    const supabase = createClient()
    
    // Buscar stripe_customer_id no Supabase
    const { data: user, error } = await supabase
      .from('users')
      .select('stripe_customer_id')
      .eq('id', userId)
      .single()

    if (error || !user?.stripe_customer_id) {
      return null
    }

    // Buscar customer no Stripe
    const customer = await stripe.customers.retrieve(user.stripe_customer_id)

    if (customer.deleted) {
      return null
    }

    return customer as Stripe.Customer
  } catch (error: any) {
    console.error('Erro ao buscar customer:', error)
    return null
  }
}

/**
 * Buscar customer do Stripe por stripe_customer_id
 */
export async function getCustomerById(stripeCustomerId: string): Promise<Stripe.Customer | null> {
  try {
    const customer = await stripe.customers.retrieve(stripeCustomerId)

    if (customer.deleted) {
      return null
    }

    return customer as Stripe.Customer
  } catch (error: any) {
    console.error('Erro ao buscar customer por ID:', error)
    return null
  }
}

/**
 * Deletar customer no Stripe (soft delete)
 */
export async function deleteStripeCustomer(stripeCustomerId: string) {
  try {
    const deleted = await stripe.customers.del(stripeCustomerId)

    console.log(`Customer deletado no Stripe: ${stripeCustomerId}`)

    return deleted
  } catch (error: any) {
    console.error('Erro ao deletar customer:', error)
    throw new Error(`Falha ao deletar customer: ${error.message}`)
  }
}

/**
 * Sincronizar customer: criar se não existir, atualizar se existir
 */
export async function syncStripeCustomer(params: CreateCustomerParams) {
  const { userId, email, name, phone, metadata } = params

  try {
    // Verificar se já existe
    const existingCustomer = await getCustomerByUserId(userId)

    if (existingCustomer) {
      // Atualizar customer existente
      return await updateStripeCustomer({
        stripeCustomerId: existingCustomer.id,
        email,
        name,
        phone,
        metadata,
      })
    } else {
      // Criar novo customer
      return await createStripeCustomer(params)
    }
  } catch (error: any) {
    console.error('Erro ao sincronizar customer:', error)
    throw new Error(`Falha ao sincronizar customer: ${error.message}`)
  }
}


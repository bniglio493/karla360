/**
 * LLM Configuration Helper
 * 
 * Busca configurações de LLM (API keys, modelos, etc) do banco de dados
 */

import { createServiceClient } from '@/lib/supabase/server'

export interface LLMConfig {
  provider_id: string
  provider_type: 'openai' | 'anthropic' | 'google' | 'custom'
  api_key: string
  base_url: string
  model: string
  max_tokens: number
  temperature: number
  cost_per_1k_tokens: number
}

/**
 * Busca a configuração de LLM ativa para uma organização
 */
export async function getLLMConfig(organizationId: string): Promise<LLMConfig | null> {
  const supabase = createServiceClient()

  try {
    console.log(`🔍 [LLM Config] Buscando configuração para org: ${organizationId}`)

    // 1. Buscar configuração padrão da organização
    const { data: orgSettings } = await supabase
      .from('organization_settings')
      .select('default_llm_provider_id')
      .eq('organization_id', organizationId)
      .single()

    let providerId = orgSettings?.default_llm_provider_id
    let providerRecord: any = null

    // 2. Se não houver provider padrão, buscar o primeiro ativo
    if (!providerId) {
      const { data: firstProvider } = await supabase
        .from('llm_providers')
        .select('*')
        .eq('organization_id', organizationId)
        .eq('is_active', true)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle()

      if (firstProvider) {
        providerRecord = firstProvider
        providerId = firstProvider.id
      }
    }

    // 3. Se ainda não houver provider específico, usar qualquer provider ativo (global)
    if (!providerId) {
      const { data: globalProvider } = await supabase
        .from('llm_providers')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle()

      if (globalProvider) {
        providerRecord = globalProvider
        providerId = globalProvider.id
      }
    }

    // 4. Se ainda assim não encontrou, retornar null (depende de .env)
    if (!providerId) {
      console.log(`⚠️  [LLM Config] Nenhum provider configurado no banco, tentando usar .env`)
      return null
    }

    // Buscar detalhes do provider (se ainda não carregado)
    if (!providerRecord) {
      const { data: provider, error } = await supabase
        .from('llm_providers')
        .select('*')
        .eq('id', providerId)
        .maybeSingle()

      if (error || !provider) {
        console.error(`❌ [LLM Config] Erro ao buscar provider:`, error)
        return null
      }

      providerRecord = provider
    }

    console.log(`✅ [LLM Config] Provider encontrado: ${providerRecord.name} (org: ${providerRecord.organization_id})`)

    // 5. Retornar configuração formatada
    const temperatureValue =
      typeof providerRecord.temperature === 'number'
        ? providerRecord.temperature
        : parseFloat(providerRecord.temperature || '0.7')

    const costPer1kTokensValue =
      typeof providerRecord.cost_per_1k_tokens === 'number'
        ? providerRecord.cost_per_1k_tokens
        : parseFloat(providerRecord.cost_per_1k_tokens || '0')

    return {
      provider_id: providerRecord.id,
      provider_type: providerRecord.provider_type,
      api_key: providerRecord.api_key,
      base_url: providerRecord.base_url,
      model: providerRecord.default_model || providerRecord.models?.[0] || 'gpt-4',
      max_tokens: providerRecord.max_tokens || 4000,
      temperature: Number.isFinite(temperatureValue) ? temperatureValue : 0.7,
      cost_per_1k_tokens: Number.isFinite(costPer1kTokensValue) ? costPer1kTokensValue : 0
    }

  } catch (error) {
    console.error(`❌ [LLM Config] Erro geral:`, error)
    return null
  }
}

/**
 * Busca API key de um provider específico
 * Prioridade: Banco de dados -> Variável de ambiente
 */
export async function getAPIKey(
  organizationId: string, 
  providerType: 'openai' | 'anthropic' | 'google' = 'openai'
): Promise<string | null> {
  
  // 1. Tentar buscar do banco
  const config = await getLLMConfig(organizationId)
  
  if (config && config.provider_type === providerType) {
    return config.api_key
  }

  // 2. Fallback para .env
  console.log(`⚠️  [LLM Config] Usando API key do .env para ${providerType}`)
  
  const envKeys = {
    openai: process.env.OPENAI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    google: process.env.GOOGLE_AI_API_KEY
  }

  return envKeys[providerType] || null
}

/**
 * Registra uso de um provider (para tracking de custos)
 */
export async function logLLMUsage(
  organizationId: string,
  tokensUsed: number,
  costUsd: number
): Promise<void> {
  const supabase = createServiceClient()

  try {
    const config = await getLLMConfig(organizationId)
    if (!config) return

    const providerId = config.provider_id
    if (!providerId) return

    await supabase
      .from('llm_providers')
      .update({
        usage_count: supabase.sql`usage_count + 1`,
        total_tokens_used: supabase.sql`total_tokens_used + ${tokensUsed}`,
        total_cost_usd: supabase.sql`total_cost_usd + ${costUsd}`,
        last_used_at: new Date().toISOString()
      })
      .eq('id', providerId)

    console.log(`📊 [LLM Usage] Registrado: ${tokensUsed} tokens, $${costUsd.toFixed(4)} (provider ${providerId})`)
    
  } catch (error) {
    console.error(`❌ [LLM Usage] Erro ao registrar uso:`, error)
  }
}


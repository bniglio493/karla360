/**
 * Update Lead Status Action
 * 
 * Atualiza o status de um lead automaticamente quando a IA qualifica
 * ou agenda uma reunião.
 */

import { createServiceClient } from '@/lib/supabase/server'

export type LeadStatus = 'NEW' | 'QUALIFIED' | 'NEGOTIATION' | 'WON' | 'LOST'
export type PipelineStage = 'new_ai' | 'qualified' | 'contact_made' | 'meeting' | 'proposal' | 'negotiation' | 'won' | 'lost'

interface UpdateLeadStatusParams {
  leadId: string
  newStatus: LeadStatus
  newStage?: PipelineStage
  reason: string
  aiScore?: number
  agentId?: string
  metadata?: Record<string, any>
}

interface UpdateLeadStatusResult {
  success: boolean
  leadId: string
  oldStatus?: string
  newStatus: string
  oldStage?: string
  newStage?: string
  timestamp: string
  error?: string
}

/**
 * Atualiza o status de um lead automaticamente
 * Registra log da ação da IA e atualiza pipeline
 */
export async function updateLeadStatusAuto(
  params: UpdateLeadStatusParams
): Promise<UpdateLeadStatusResult> {
  const supabase = createServiceClient()
  
  try {
    console.log(`🤖 [Auto Status] Atualizando lead ${params.leadId}`)
    console.log(`   Novo Status: ${params.newStatus}`)
    console.log(`   Razão: ${params.reason}`)

    // 1. Buscar lead atual
    const { data: currentLead, error: fetchError } = await supabase
      .from('leads')
      .select('*')
      .eq('id', params.leadId)
      .single()

    if (fetchError || !currentLead) {
      console.error('❌ [Auto Status] Lead não encontrado:', fetchError)
      return {
        success: false,
        leadId: params.leadId,
        newStatus: params.newStatus,
        timestamp: new Date().toISOString(),
        error: 'Lead não encontrado'
      }
    }

    const oldStatus = currentLead.status
    const oldStage = currentLead.pipeline_stage

    // 2. Preparar dados para atualização
    const updateData: any = {
      status: params.newStatus,
      updated_at: new Date().toISOString()
    }

    // Atualizar pipeline stage se fornecido
    if (params.newStage) {
      updateData.pipeline_stage = params.newStage
    }

    // Atualizar score se fornecido
    if (params.aiScore !== undefined) {
      updateData.score = params.aiScore
      updateData.lead_score = params.aiScore
    }

    // Atualizar data de qualificação
    if (params.newStatus === 'QUALIFIED' && !currentLead.qualified_at) {
      updateData.qualified_at = new Date().toISOString()
    }

    // Atualizar data de ganho
    if (params.newStatus === 'WON' && !currentLead.won_at) {
      updateData.won_at = new Date().toISOString()
    }

    // Atualizar data de perda
    if (params.newStatus === 'LOST' && !currentLead.lost_at) {
      updateData.lost_at = new Date().toISOString()
    }

    // 3. Criar registro de ação da IA
    const aiActionHistory = currentLead.ai_action_history || []
    const newAction = {
      action: 'status_changed',
      from_status: oldStatus,
      to_status: params.newStatus,
      from_stage: oldStage,
      to_stage: params.newStage || oldStage,
      reason: params.reason,
      score: params.aiScore,
      agent_id: params.agentId,
      metadata: params.metadata,
      timestamp: new Date().toISOString(),
      automated: true
    }
    
    updateData.ai_action_history = [...aiActionHistory, newAction]

    // 4. Atualizar lead no banco
    const { data: updatedLead, error: updateError } = await supabase
      .from('leads')
      .update(updateData)
      .eq('id', params.leadId)
      .select()
      .single()

    if (updateError) {
      console.error('❌ [Auto Status] Erro ao atualizar lead:', updateError)
      return {
        success: false,
        leadId: params.leadId,
        oldStatus,
        newStatus: params.newStatus,
        oldStage,
        timestamp: new Date().toISOString(),
        error: updateError.message
      }
    }

    console.log(`✅ [Auto Status] Lead atualizado com sucesso`)
    console.log(`   ${oldStatus} → ${params.newStatus}`)
    if (params.newStage) {
      console.log(`   ${oldStage} → ${params.newStage}`)
    }

    // 5. Registrar log de atividade (opcional)
    try {
      await supabase.from('lead_activities').insert({
        lead_id: params.leadId,
        type: 'status_change',
        description: `Status alterado automaticamente pela IA: ${oldStatus} → ${params.newStatus}. Razão: ${params.reason}`,
        metadata: {
          old_status: oldStatus,
          new_status: params.newStatus,
          old_stage: oldStage,
          new_stage: params.newStage,
          automated: true,
          agent_id: params.agentId,
          score: params.aiScore
        },
        created_at: new Date().toISOString()
      })
    } catch (activityError) {
      console.warn('⚠️ [Auto Status] Erro ao registrar atividade (não crítico):', activityError)
    }

    return {
      success: true,
      leadId: params.leadId,
      oldStatus,
      newStatus: params.newStatus,
      oldStage,
      newStage: params.newStage || oldStage,
      timestamp: new Date().toISOString()
    }

  } catch (error: any) {
    console.error('❌ [Auto Status] Erro inesperado:', error)
    return {
      success: false,
      leadId: params.leadId,
      newStatus: params.newStatus,
      timestamp: new Date().toISOString(),
      error: error.message
    }
  }
}

/**
 * Qualifica um lead automaticamente (mudança rápida para QUALIFIED)
 */
export async function qualifyLeadAuto(
  leadId: string,
  score: number,
  reason: string,
  agentId?: string
): Promise<UpdateLeadStatusResult> {
  return updateLeadStatusAuto({
    leadId,
    newStatus: 'QUALIFIED',
    newStage: 'qualified',
    reason,
    aiScore: score,
    agentId
  })
}

/**
 * Marca lead como agendado (mudança para status QUALIFIED + stage meeting)
 */
export async function scheduleLeadAuto(
  leadId: string,
  meetingDate: string,
  agentId?: string
): Promise<UpdateLeadStatusResult> {
  return updateLeadStatusAuto({
    leadId,
    newStatus: 'QUALIFIED', // Mantém como QUALIFIED
    newStage: 'meeting', // Mas muda para stage "meeting" (Agendado)
    reason: `Reunião agendada para ${meetingDate}`,
    agentId,
    metadata: {
      meeting_date: meetingDate,
      scheduled_by: 'ai'
    }
  })
}


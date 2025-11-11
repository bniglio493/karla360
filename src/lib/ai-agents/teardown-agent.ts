import { createServiceClient } from '@/lib/supabase/server'
import { whatsappWebManager } from '@/lib/whatsapp-web/service'
import { promises as fs } from 'fs'
import path from 'path'

const SYSTEM_USER_ID = '00000000-0000-0000-0000-000000000004'

type ChannelUpdate = {
  id: string
  channel_type: string
}

export interface TeardownAgentResult {
  ok: boolean
  status: number
  agentId: string
  message: string
  updatedAgent: boolean
  channelUpdates: ChannelUpdate[]
  sessionFoldersRemoved: string[]
  warnings: string[]
  errors: string[]
}

export async function teardownAgent(agentId: string): Promise<TeardownAgentResult> {
  const supabase = createServiceClient()
  const warnings: string[] = []
  const errors: string[] = []
  const sessionFoldersRemoved: string[] = []
  const channelUpdates: ChannelUpdate[] = []
  let updatedAgent = false

  const { data: agent, error: agentError } = await supabase
    .from('ai_agents')
    .select('id, name, organization_id, is_active')
    .eq('id', agentId)
    .maybeSingle()

  if (agentError || !agent) {
    return {
      ok: false,
      status: 404,
      agentId,
      message: 'Agente não encontrado',
      updatedAgent,
      channelUpdates,
      sessionFoldersRemoved,
      warnings,
      errors: agentError ? [agentError.message] : []
    }
  }

  const now = new Date().toISOString()

  if (agent.is_active !== false) {
    const { error: deactivateError } = await supabase
      .from('ai_agents')
      .update({
        is_active: false,
        updated_at: now,
        updated_by: SYSTEM_USER_ID
      })
      .eq('id', agentId)

    if (deactivateError) {
      errors.push(`Erro ao desativar agente: ${deactivateError.message}`)
      return {
        ok: false,
        status: 500,
        agentId,
        message: 'Não foi possível desativar o agente',
        updatedAgent,
        channelUpdates,
        sessionFoldersRemoved,
        warnings,
        errors
      }
    }

    updatedAgent = true
  }

  const { data: channels, error: channelsError } = await supabase
    .from('ai_agent_channels')
    .select('id, channel_type, config')
    .eq('agent_id', agentId)

  if (channelsError) {
    warnings.push(`Não foi possível listar canais do agente: ${channelsError.message}`)
  } else if (channels && channels.length > 0) {
    for (const channel of channels) {
      const currentConfig = (channel.config as Record<string, any>) || {}
      const updatedConfig = {
        ...currentConfig,
        is_connected: false,
        isConnected: false,
        phone_number: null,
        phoneNumber: null,
        last_teardown_at: now
      }

      const { error: updateChannelError } = await supabase
        .from('ai_agent_channels')
        .update({
          is_active: false,
          config: updatedConfig,
          updated_at: now,
          updated_by: SYSTEM_USER_ID
        })
        .eq('id', channel.id)

      if (updateChannelError) {
        warnings.push(
          `Erro ao atualizar canal ${channel.channel_type}: ${updateChannelError.message}`
        )
      } else {
        channelUpdates.push({
          id: channel.id,
          channel_type: channel.channel_type
        })
      }

      if (channel.channel_type === 'WHATSAPP_WEB') {
        try {
          await whatsappWebManager.stopInstance(agentId)
        } catch (stopError) {
          warnings.push(
            `Falha ao encerrar instância WhatsApp Web para o agente ${agentId}: ${
              stopError instanceof Error ? stopError.message : String(stopError)
            }`
          )
        }
      }
    }
  }

  const sessionCandidates = [
    path.join(process.cwd(), '.wwebjs_auth', `session-whatsapp-web-${agentId}`),
    path.join(process.cwd(), '.wwebjs_auth', `session-whatsapp-web-${agentId}-default`),
    path.join(process.cwd(), '.wwebjs_auth', `session-${agentId}`),
    path.join(process.cwd(), '.wwebjs_auth', `session-${agentId}-default`),
    path.join(process.cwd(), 'whatsapp_sessions', `agent-${agentId}`),
    path.join(process.cwd(), 'whatsapp_sessions', agentId)
  ]

  for (const folder of sessionCandidates) {
    try {
      await fs.access(folder)
      await fs.rm(folder, { recursive: true, force: true })
      sessionFoldersRemoved.push(folder)
    } catch (fsError: any) {
      if (fsError?.code !== 'ENOENT') {
        warnings.push(
          `Não foi possível remover a pasta de sessão ${folder}: ${
            fsError instanceof Error ? fsError.message : String(fsError)
          }`
        )
      }
    }
  }

  return {
    ok: true,
    status: 200,
    agentId,
    message: 'Agente desativado e canais encerrados com sucesso',
    updatedAgent,
    channelUpdates,
    sessionFoldersRemoved,
    warnings,
    errors
  }
}




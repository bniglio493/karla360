/**
 * Google Calendar Integration
 * 
 * Integração completa com Google Calendar API para agendamento
 * automático de reuniões pelos agentes de IA.
 */

import { google, calendar_v3 } from 'googleapis'
import { OAuth2Client } from 'google-auth-library'
import { createServiceClient } from '@/lib/supabase/server'

export interface GoogleCalendarCredentials {
  access_token: string
  refresh_token: string
  expiry_date?: number
}

export interface GoogleCalendarConfig {
  calendar_id: string // ID do calendário selecionado
  calendar_name: string // Nome do calendário para contexto da IA
  always_available: boolean // Sempre disponível?
  availability?: WeekAvailability // Horários por dia (se always_available = false)
}

export interface DayAvailability {
  enabled: boolean
  start_time: string // "08:00"
  end_time: string // "18:00"
}

export interface WeekAvailability {
  monday?: DayAvailability
  tuesday?: DayAvailability
  wednesday?: DayAvailability
  thursday?: DayAvailability
  friday?: DayAvailability
  saturday?: DayAvailability
  sunday?: DayAvailability
}

export interface GoogleCalendarListItem {
  id: string
  summary: string // Nome do calendário
  description?: string
  primary: boolean // Se é o calendário principal
  backgroundColor?: string
}

export interface CalendarEventData {
  summary: string // Título do evento
  description?: string // Descrição
  start: {
    dateTime: string // ISO 8601 format: "2025-10-23T14:00:00-03:00"
    timeZone: string // "America/Sao_Paulo"
  }
  end: {
    dateTime: string // ISO 8601 format: "2025-10-23T15:00:00-03:00"
    timeZone: string // "America/Sao_Paulo"
  }
  attendees?: Array<{
    email: string
    displayName?: string
  }>
  location?: string
  conferenceData?: {
    createRequest: {
      requestId: string
      conferenceSolutionKey: {
        type: 'hangoutsMeet' // Google Meet
      }
    }
  }
}

export interface CalendarEvent {
  id: string
  htmlLink: string // Link para visualizar no Google Calendar
  hangoutLink?: string // Link do Google Meet
  summary: string
  start: string
  end: string
  attendees?: Array<{
    email: string
    responseStatus: string
  }>
}

/**
 * Cria um cliente OAuth2 do Google
 */
function createOAuth2Client(): OAuth2Client {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${process.env.NEXT_PUBLIC_SITE_URL}/api/integrations/google/callback`

  if (!clientId || !clientSecret) {
    throw new Error('Google OAuth credentials not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local')
  }

  return new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri
  )
}

/**
 * Obtém credenciais do Google para um agente específico
 */
export async function getGoogleCredentials(agentId: string): Promise<GoogleCalendarCredentials | null> {
  const supabase = createServiceClient()

  try {
    const { data: integration, error } = await supabase
      .from('ai_agent_integrations')
      .select('config')
      .eq('agent_id', agentId)
      .eq('integration_type', 'GOOGLE_CALENDAR')
      .eq('is_active', true)
      .maybeSingle()

    if (error || !integration) {
      console.warn(`⚠️ [Google Calendar] Integração não encontrada para agente ${agentId}`)
      return null
    }

    const config = integration.config as any

    if (!config.refresh_token) {
      console.warn(`⚠️ [Google Calendar] refresh_token não encontrado`)
      return null
    }

    return {
      access_token: config.access_token || '',
      refresh_token: config.refresh_token,
      expiry_date: config.expiry_date
    }
  } catch (error: any) {
    console.error('❌ [Google Calendar] Erro ao buscar credenciais:', error)
    return null
  }
}

/**
 * Obtém configuração completa do Google Calendar (incluindo horários)
 */
export async function getGoogleCalendarConfig(agentId: string): Promise<GoogleCalendarConfig | null> {
  const supabase = createServiceClient()

  try {
    const { data: integration, error } = await supabase
      .from('ai_agent_integrations')
      .select('config')
      .eq('agent_id', agentId)
      .eq('integration_type', 'GOOGLE_CALENDAR')
      .eq('is_active', true)
      .maybeSingle()

    if (error || !integration) {
      return null
    }

    const config = integration.config as any

    if (!config.calendar_id) {
      return null
    }

    return {
      calendar_id: config.calendar_id,
      calendar_name: config.calendar_name,
      always_available: config.always_available ?? true,
      availability: config.availability
    }
  } catch (error: any) {
    console.error('❌ [Google Calendar] Erro ao buscar configuração:', error)
    return null
  }
}

/**
 * Salva credenciais do Google no banco
 */
export async function saveGoogleCredentials(
  agentId: string,
  credentials: GoogleCalendarCredentials
): Promise<void> {
  console.log(`📝 [Google Calendar] Iniciando salvamento para agente ${agentId}`)
  const supabase = createServiceClient()

  try {
    // Verificar se já existe integração
    console.log(`🔍 [Google Calendar] Verificando integração existente...`)
    const { data: existing, error: existingError } = await supabase
      .from('ai_agent_integrations')
      .select('id, is_active')
      .eq('agent_id', agentId)
      .eq('integration_type', 'GOOGLE_CALENDAR')
      .maybeSingle()

    if (existingError) {
      console.error('❌ [Google Calendar] Erro ao verificar existente:', existingError)
    } else {
      console.log(`📊 [Google Calendar] Integração existente:`, existing)
    }

    const config = {
      access_token: credentials.access_token,
      refresh_token: credentials.refresh_token,
      expiry_date: credentials.expiry_date
    }

    if (existing) {
      // Atualizar
      console.log(`🔄 [Google Calendar] Atualizando integração existente (ID: ${existing.id})`)
      const { data: updated, error: updateError } = await supabase
        .from('ai_agent_integrations')
        .update({
          config,
          is_active: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', existing.id)
        .select()
      
      if (updateError) {
        console.error('❌ [Google Calendar] Erro ao atualizar:', updateError)
        throw new Error(`Failed to update integration: ${updateError.message}`)
      }
      
      console.log(`✅ [Google Calendar] Integração atualizada:`, updated)
    } else {
      // Buscar user_id do agente para created_by
      console.log(`👤 [Google Calendar] Buscando user_id do agente...`)
      const { data: agentData, error: agentError } = await supabase
        .from('ai_agents')
        .select('user_id')
        .eq('id', agentId)
        .single()
      
      if (agentError) {
        console.error('❌ [Google Calendar] Erro ao buscar agente:', agentError)
        throw new Error(`Failed to find agent: ${agentError.message}`)
      }
      
      const userId = agentData?.user_id
      console.log(`👤 [Google Calendar] User ID encontrado: ${userId}`)
      
      if (!userId) {
        throw new Error('Could not find user_id for agent')
      }
      
      // Criar
      console.log(`➕ [Google Calendar] Criando nova integração...`)
      const { data: inserted, error: insertError } = await supabase
        .from('ai_agent_integrations')
        .insert({
          agent_id: agentId,
          integration_type: 'GOOGLE_CALENDAR',
          config,
          is_active: true,
          created_by: userId
        })
        .select()
      
      if (insertError) {
        console.error('❌ [Google Calendar] Erro ao inserir:', insertError)
        throw new Error(`Failed to create integration: ${insertError.message}`)
      }
      
      console.log(`✅ [Google Calendar] Integração criada:`, inserted)
    }

    // Verificar se foi salvo corretamente
    console.log(`🔍 [Google Calendar] Verificando salvamento...`)
    const { data: verification, error: verifyError } = await supabase
      .from('ai_agent_integrations')
      .select('*')
      .eq('agent_id', agentId)
      .eq('integration_type', 'GOOGLE_CALENDAR')
      .single()
    
    if (verifyError) {
      console.error('❌ [Google Calendar] Erro ao verificar:', verifyError)
    } else {
      console.log(`✅ [Google Calendar] Verificação final:`, {
        id: verification.id,
        is_active: verification.is_active,
        has_config: !!verification.config
      })
    }

    console.log(`✅ [Google Calendar] Credenciais salvas para agente ${agentId}`)
  } catch (error: any) {
    console.error('❌ [Google Calendar] Erro ao salvar credenciais:', error)
    throw error
  }
}

/**
 * Verifica se um horário específico está disponível com base nas configurações
 */
export function isTimeAvailable(
  config: GoogleCalendarConfig,
  dateTime: string
): { available: boolean; reason?: string } {
  // Se sempre disponível, retorna true
  if (config.always_available) {
    return { available: true }
  }

  const date = new Date(dateTime)
  const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][date.getDay()] as keyof WeekAvailability
  const time = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`

  const dayConfig = config.availability?.[dayOfWeek]

  if (!dayConfig || !dayConfig.enabled) {
    return { 
      available: false, 
      reason: `O agente não está disponível neste dia da semana.` 
    }
  }

  if (time < dayConfig.start_time || time >= dayConfig.end_time) {
    return { 
      available: false, 
      reason: `O agente só está disponível entre ${dayConfig.start_time} e ${dayConfig.end_time}.` 
    }
  }

  return { available: true }
}

/**
 * Cria um evento no Google Calendar
 */
export async function createCalendarEvent(
  agentId: string,
  eventData: CalendarEventData
): Promise<CalendarEvent> {
  console.log(`📅 [Google Calendar] Criando evento para agente ${agentId}`)
  console.log(`   Título: ${eventData.summary}`)
  console.log(`   Início: ${eventData.start.dateTime}`)

  try {
    // 1. Buscar credenciais do agente
    const credentials = await getGoogleCredentials(agentId)
    
    if (!credentials || !credentials.refresh_token) {
      throw new Error('Google Calendar not connected for this agent. Please connect your Google account first.')
    }

    // 2. Buscar configuração (para usar o calendário correto e verificar disponibilidade)
    const config = await getGoogleCalendarConfig(agentId)
    
    if (!config) {
      throw new Error('Google Calendar not configured. Please complete the setup.')
    }

    // 3. Verificar se o horário está disponível
    const { available, reason } = isTimeAvailable(config, eventData.start.dateTime)
    
    if (!available) {
      throw new Error(reason || 'Time slot not available')
    }

    // 4. Criar cliente OAuth2
    const oauth2Client = createOAuth2Client()
    oauth2Client.setCredentials({
      access_token: credentials.access_token,
      refresh_token: credentials.refresh_token,
      expiry_date: credentials.expiry_date
    })

    // 5. Criar cliente do Google Calendar
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client })

    // 6. Criar evento no calendário configurado
    const response = await calendar.events.insert({
      calendarId: config.calendar_id, // Usar calendário configurado
      conferenceDataVersion: eventData.conferenceData ? 1 : 0,
      requestBody: eventData as calendar_v3.Schema$Event
    })

    const event = response.data

    if (!event.id) {
      throw new Error('Event created but no ID returned')
    }

    console.log(`✅ [Google Calendar] Evento criado com sucesso`)
    console.log(`   ID: ${event.id}`)
    console.log(`   Link: ${event.htmlLink}`)
    if (event.hangoutLink) {
      console.log(`   Google Meet: ${event.hangoutLink}`)
    }

    // 5. Atualizar access_token se foi renovado
    const newCredentials = oauth2Client.credentials
    if (newCredentials.access_token && newCredentials.access_token !== credentials.access_token) {
      console.log(`🔄 [Google Calendar] Access token renovado`)
      await saveGoogleCredentials(agentId, {
        access_token: newCredentials.access_token,
        refresh_token: newCredentials.refresh_token || credentials.refresh_token,
        expiry_date: newCredentials.expiry_date
      })
    }

    return {
      id: event.id,
      htmlLink: event.htmlLink || '',
      hangoutLink: event.hangoutLink,
      summary: event.summary || '',
      start: event.start?.dateTime || '',
      end: event.end?.dateTime || '',
      attendees: event.attendees?.map(a => ({
        email: a.email || '',
        responseStatus: a.responseStatus || 'needsAction'
      }))
    }

  } catch (error: any) {
    console.error('❌ [Google Calendar] Erro ao criar evento:', error)
    
    // Tratar erros específicos
    if (error.code === 401 || error.message?.includes('invalid_grant')) {
      throw new Error('Google Calendar authentication expired. Please reconnect your account.')
    }
    
    throw new Error(`Failed to create calendar event: ${error.message}`)
  }
}

/**
 * Helper: Calcula data/hora de fim baseado na duração
 */
export function calculateEndDateTime(startDateTime: string, durationMinutes: number): string {
  const startDate = new Date(startDateTime)
  const endDate = new Date(startDate.getTime() + durationMinutes * 60000)
  return endDate.toISOString()
}

/**
 * Helper: Formata data/hora para Google Calendar (ISO 8601 com timezone)
 */
export function formatDateTimeForCalendar(
  date: string, // "2025-10-23"
  time: string, // "14:00"
  timezone: string = 'America/Sao_Paulo'
): string {
  return `${date}T${time}:00-03:00`
}

/**
 * Gera URL de autorização do Google OAuth2
 */
export function getAuthorizationUrl(agentId: string, returnTo?: string): string {
  const oauth2Client = createOAuth2Client()

  const scopes = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/calendar.events'
  ]

  let state: string

  if (returnTo) {
    state = JSON.stringify({ agentId, returnTo })
  } else {
    state = agentId
  }

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    state, // Para identificar qual agente está conectando e rota de retorno
    prompt: 'consent' // Força exibição do consent screen para obter refresh_token
  })

  return url
}

/**
 * Troca código de autorização por tokens
 */
export async function exchangeCodeForTokens(code: string): Promise<GoogleCalendarCredentials> {
  const oauth2Client = createOAuth2Client()

  try {
    const { tokens } = await oauth2Client.getToken(code)

    if (!tokens.refresh_token) {
      throw new Error('No refresh_token received. User may have already authorized this app.')
    }

    return {
      access_token: tokens.access_token || '',
      refresh_token: tokens.refresh_token,
      expiry_date: tokens.expiry_date
    }
  } catch (error: any) {
    console.error('❌ [Google Calendar] Erro ao trocar código por tokens:', error)
    throw new Error(`Failed to exchange code for tokens: ${error.message}`)
  }
}

/**
 * Lista calendários disponíveis do Google
 */
export async function listGoogleCalendars(agentId: string): Promise<GoogleCalendarListItem[]> {
  console.log(`📅 [Google Calendar] Listando calendários para agente ${agentId}`)

  try {
    // IMPORTANTE: Criar novo cliente para cada request (evita cache)
    const supabase = createServiceClient()
    
    // Buscar integração (mesmo que não esteja is_active ainda, pois estamos configurando)
    console.log(`🔍 [Google Calendar] Buscando integração no banco...`)
    const { data: integration, error } = await supabase
      .from('ai_agent_integrations')
      .select('config, is_active, created_at')
      .eq('agent_id', agentId)
      .eq('integration_type', 'GOOGLE_CALENDAR')
      .maybeSingle()

    console.log(`📊 [Google Calendar] Resultado da busca:`, { integration, error })

    if (error || !integration) {
      console.warn(`⚠️ [Google Calendar] Integração não encontrada para agente ${agentId}`)
      throw new Error('Google Calendar not connected. Please authorize first.')
    }

    const config = integration.config as any

    if (!config.refresh_token) {
      console.warn(`⚠️ [Google Calendar] refresh_token não encontrado`)
      throw new Error('Google Calendar not connected. Please authorize first.')
    }

    const credentials = {
      access_token: config.access_token || '',
      refresh_token: config.refresh_token,
      expiry_date: config.expiry_date
    }

    const oauth2Client = createOAuth2Client()
    oauth2Client.setCredentials({
      access_token: credentials.access_token,
      refresh_token: credentials.refresh_token,
      expiry_date: credentials.expiry_date
    })

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client })

    const response = await calendar.calendarList.list()
    
    const calendars: GoogleCalendarListItem[] = (response.data.items || []).map(item => ({
      id: item.id || '',
      summary: item.summary || '',
      description: item.description,
      primary: item.primary || false,
      backgroundColor: item.backgroundColor
    }))

    console.log(`✅ [Google Calendar] ${calendars.length} calendários encontrados`)
    
    return calendars
  } catch (error: any) {
    console.error('❌ [Google Calendar] Erro ao listar calendários:', error)
    throw new Error(`Failed to list calendars: ${error.message}`)
  }
}

/**
 * Salva configuração completa do Google Calendar (com horários)
 */
export async function saveGoogleCalendarConfig(
  agentId: string,
  config: GoogleCalendarConfig
): Promise<void> {
  const supabase = createServiceClient()

  try {
    console.log(`💾 [Google Calendar] Salvando configuração para agente ${agentId}`)
    console.log(`   Calendário: ${config.calendar_name} (${config.calendar_id})`)
    console.log(`   Sempre disponível: ${config.always_available}`)

    // Buscar integração existente
    const { data: existing } = await supabase
      .from('ai_agent_integrations')
      .select('config')
      .eq('agent_id', agentId)
      .eq('integration_type', 'GOOGLE_CALENDAR')
      .maybeSingle()

    if (!existing) {
      throw new Error('Google Calendar integration not found. Please connect first.')
    }

    // Mesclar configurações (manter tokens, adicionar config)
    const updatedConfig = {
      ...(existing.config as any),
      ...config
    }

    await supabase
      .from('ai_agent_integrations')
      .update({
        config: updatedConfig,
        updated_at: new Date().toISOString()
      })
      .eq('agent_id', agentId)
      .eq('integration_type', 'GOOGLE_CALENDAR')

    console.log(`✅ [Google Calendar] Configuração salva com sucesso`)
  } catch (error: any) {
    console.error('❌ [Google Calendar] Erro ao salvar configuração:', error)
    throw error
  }
}

/**
 * Revoga acesso do Google Calendar
 */
export async function revokeGoogleAccess(agentId: string): Promise<void> {
  console.log(`🔓 [Google Calendar] Revogando acesso para agente ${agentId}`)

  // Buscar credenciais SEM filtrar por is_active (pois estamos desconectando)
  const supabase = createServiceClient()
  const { data: integration } = await supabase
    .from('ai_agent_integrations')
    .select('config')
    .eq('agent_id', agentId)
    .eq('integration_type', 'GOOGLE_CALENDAR')
    .maybeSingle()
  
  const credentials = integration?.config as any
  
  if (!credentials || !credentials.refresh_token) {
    console.warn('⚠️ [Google Calendar] Sem credenciais para revogar')
    // Mesmo sem credenciais, desativar no banco
    const { error } = await supabase
      .from('ai_agent_integrations')
      .update({ is_active: false })
      .eq('agent_id', agentId)
      .eq('integration_type', 'GOOGLE_CALENDAR')
    
    if (error) {
      console.error('❌ [Google Calendar] Erro ao desativar no banco:', error)
      throw new Error(`Failed to deactivate integration: ${error.message}`)
    }
    
    console.log(`✅ [Google Calendar] Integração desativada (sem credenciais)`)
    return
  }

  try {
    // Tentar revogar no Google (mas não falhar se der erro)
    try {
      const oauth2Client = createOAuth2Client()
      oauth2Client.setCredentials({
        access_token: credentials.access_token,
        refresh_token: credentials.refresh_token
      })

      console.log('🔓 [Google Calendar] Revogando credenciais no Google...')
      await oauth2Client.revokeCredentials()
      console.log('✅ [Google Calendar] Credenciais revogadas no Google')
    } catch (googleError: any) {
      console.warn('⚠️ [Google Calendar] Erro ao revogar no Google (continuando):', googleError.message)
      // Não falhar aqui - continuar para desativar no banco
    }

    // SEMPRE desativar integração no banco
    console.log('💾 [Google Calendar] Desativando integração no banco...')
    const { error } = await supabase
      .from('ai_agent_integrations')
      .update({ is_active: false })
      .eq('agent_id', agentId)
      .eq('integration_type', 'GOOGLE_CALENDAR')
    
    if (error) {
      console.error('❌ [Google Calendar] Erro ao desativar no banco:', error)
      throw new Error(`Failed to deactivate integration: ${error.message}`)
    }

    console.log(`✅ [Google Calendar] Integração desconectada com sucesso`)
  } catch (error: any) {
    console.error('❌ [Google Calendar] Erro ao desconectar:', error)
    throw error
  }
}


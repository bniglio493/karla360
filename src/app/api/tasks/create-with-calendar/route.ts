/**
 * Create Task with Optional Google Calendar Sync
 * 
 * API route para criar uma task (agendamento) na agenda do sistema
 * com opção de sincronizar com Google Calendar.
 * 
 * IMPORTANTE: Task é SEMPRE criada na tabela `tasks` primeiro.
 * Google Calendar é apenas uma sincronização opcional.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { createCalendarEvent } from '@/lib/integrations/google-calendar'

export const runtime = 'nodejs'

interface CreateTaskRequest {
  leadId: string
  type: 'CALL' | 'VISIT' | 'VIDEO_CALL' | 'MEETING' | 'FOLLOW_UP'
  dueDate: string // ISO datetime
  duration: number // minutos
  title: string
  description?: string
  location?: string
  videoCallLink?: string // ✅ Link opcional para videoconferência
  attendees?: Array<{ email: string; name?: string }>
  syncToGoogleCalendar: boolean
  agentId?: string // Para IA usar
}

export async function POST(req: Request) {
  console.log('📋 [Create Task API] Iniciando criação de task...')
  
  try {
    // ✅ CRÍTICO: Fazer parse do JSON diretamente
    let body: CreateTaskRequest
    try {
      body = await req.json()
      console.log('📋 [Create Task API] Body parseado com sucesso')
    } catch (parseError: any) {
      console.error('❌ [Create Task API] Erro ao fazer parse do JSON:', parseError)
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }
    
    const {
      leadId,
      type,
      dueDate,
      duration,
      title,
      description,
      location,
      videoCallLink, // ✅ Link de videoconferência
      attendees = [],
      syncToGoogleCalendar,
      agentId
    } = body

    console.log('📋 [Create Task API] Dados recebidos:', {
      leadId,
      type,
      dueDate,
      duration,
      title,
      hasDescription: !!description,
      hasLocation: !!location,
      attendeesCount: attendees.length,
      syncToGoogleCalendar,
      agentId
    })

    // Validações básicas
    if (!leadId || !type || !dueDate || !duration || !title) {
      console.error('❌ [Create Task API] Campos obrigatórios faltando')
      return NextResponse.json(
        { error: 'leadId, type, dueDate, duration, and title are required' },
        { status: 400 }
      )
    }

    // ✅ CRÍTICO: Usar createRouteHandlerClient para API routes (funciona melhor com cookies)
    const supabase = createRouteHandlerClient({ cookies })

    // 1. Buscar usuário autenticado PRIMEIRO (antes de buscar lead)
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      console.error('❌ [Create Task] Usuário não autenticado:', authError)
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // 2. Buscar informações do lead
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('id, organization_id, contact_id, contact:contacts(*)')
      .eq('id', leadId)
      .single()

    if (leadError || !lead) {
      console.error('❌ [Create Task] Lead não encontrado:', leadError)
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      )
    }

    const organizationId = lead.organization_id
    const contactId = lead.contact_id
    const dueDateObj = new Date(dueDate)
    const endDateObj = new Date(dueDateObj.getTime() + duration * 60 * 1000)

    // 3. ✅ SEMPRE criar task na tabela `tasks` primeiro (OBRIGATÓRIO)
    console.log(`📋 [Create Task] Criando task na agenda do sistema para lead ${leadId}`)
    
    // ✅ CRÍTICO: Usar apenas campos que existem na tabela tasks
    // Campos extras (duration, location, attendees, etc) vão em metadata (JSONB)
            const taskMetadata: any = {
              event_duration: duration,
              location: location || null,
              video_call_link: videoCallLink || null, // ✅ Link de videoconferência (Zoom, Teams, etc)
              attendees: attendees.length > 0 ? attendees : [],
              sync_to_google_calendar: syncToGoogleCalendar,
              google_event_id: null, // Será preenchido se sincronizar
              meet_link: null // Será preenchido se Google Calendar criar link
            }

    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .insert({
        organization_id: organizationId,
        title,
        description: description || null,
        type,
        status: 'PENDING',
        priority: 'MEDIUM',
        due_date: dueDate,
        lead_id: leadId,
        contact_id: contactId,
        assigned_to: user.id,
        created_by: user.id,
        updated_by: user.id,
        metadata: taskMetadata // ✅ Armazenar campos extras em metadata (JSONB)
      })
      .select()
      .single()

    if (taskError || !task) {
      console.error('❌ [Create Task] Erro ao criar task:', taskError)
      return NextResponse.json(
        { error: `Failed to create task: ${taskError?.message || 'Unknown error'}` },
        { status: 500 }
      )
    }

    console.log(`✅ [Create Task] Task criada com sucesso: ${task.id}`)

    let googleEvent: any = null
    let calendarEvent: any = null

    // 4. Se syncToGoogleCalendar = true (OPCIONAL), tentar sincronizar
    // Se não tem agentId, tentar buscar agente do usuário
    let finalAgentId = agentId
    
    if (syncToGoogleCalendar && !finalAgentId) {
      // Buscar agente do usuário
      const { data: userAgents } = await supabase
        .from('ai_agents')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .limit(1)
      
      if (userAgents && userAgents.length > 0) {
        finalAgentId = userAgents[0].id
        console.log(`📅 [Create Task] Usando agente do usuário: ${finalAgentId}`)
      }
    }
    
    if (syncToGoogleCalendar && finalAgentId) {
      try {
        console.log(`📅 [Create Task] Tentando sincronizar com Google Calendar...`)
        
        const contact = lead.contact as any
        const contactName = contact?.name || contact?.phone_number || 'Cliente'
        
        // Formatar data/hora para Google Calendar
        const startDateTime = dueDateObj.toISOString()
        const endDateTime = endDateObj.toISOString()

        // Criar evento no Google Calendar
        googleEvent = await createCalendarEvent(finalAgentId, {
          summary: title,
          description: description || `Agendamento com ${contactName}`,
          start: {
            dateTime: startDateTime,
            timeZone: 'America/Sao_Paulo'
          },
          end: {
            dateTime: endDateTime,
            timeZone: 'America/Sao_Paulo'
          },
          location: location || undefined,
          attendees: attendees.length > 0 ? attendees.map(a => ({
            email: a.email,
            displayName: a.name
          })) : undefined,
          // ✅ Para VIDEO_CALL: criar Google Meet apenas se não houver link fornecido
          conferenceData: (type === 'VIDEO_CALL' && !videoCallLink) ? {
            createRequest: {
              requestId: `meet-${task.id}`,
              conferenceSolutionKey: {
                type: 'hangoutsMeet'
              }
            }
          } : undefined,
          // ✅ Se houver link de videoconferência fornecido, adicionar na descrição
          description: videoCallLink 
            ? `${description || `Agendamento com ${contactName}`}\n\n🔗 Link da Videoconferência: ${videoCallLink}`
            : description || `Agendamento com ${contactName}`
        })

        // ✅ Atualizar task com google_event_id e meet_link no metadata
        // Priorizar link fornecido pelo usuário, senão usar Google Meet criado
        const finalVideoCallLink = videoCallLink || googleEvent?.hangoutLink || null
        const updatedMetadata = {
          ...taskMetadata,
          google_event_id: googleEvent.id,
          meet_link: googleEvent?.hangoutLink || null,
          video_call_link: finalVideoCallLink // ✅ Sempre salvar o link final (fornecido ou Google Meet)
        }
        
        const { error: updateError } = await supabase
          .from('tasks')
          .update({
            metadata: updatedMetadata
          })
          .eq('id', task.id)

        if (updateError) {
          console.error('⚠️ [Create Task] Erro ao atualizar task com google_event_id:', updateError)
          // Não falha - task já foi criada
        } else {
          console.log(`✅ [Create Task] Google Calendar sincronizado: ${googleEvent.id}`)
        }
      } catch (googleError: any) {
        console.error('⚠️ [Create Task] Erro ao sincronizar com Google Calendar:', googleError)
        // ⚠️ IMPORTANTE: Não falha - task já foi criada na agenda interna
        // Sistema funciona 100% sem Google Calendar
      }
    }

    // 5. Criar evento no calendar_events para aparecer no calendário visual
    try {
      console.log(`📅 [Create Task] Criando evento no calendar_events para visualização...`)
      
      const contact = lead.contact as any
      const eventType = type === 'CALL' ? 'call' : 
                       type === 'VISIT' ? 'visit' :
                       type === 'VIDEO_CALL' ? 'call' :
                       type === 'MEETING' ? 'meeting' :
                       'task'

      // ✅ CRÍTICO: Usar supabase do servidor (não calendarService que usa cliente do lado do cliente)
      const { data: calendarEventData, error: calendarEventError } = await supabase
        .from('calendar_events')
        .insert({
          user_id: user.id,
          title,
          description: description || null,
          start_time: dueDateObj.toISOString(),
          end_time: endDateObj.toISOString(),
          location: location || null,
          event_type: eventType,
          status: 'pending',
          priority: 'medium',
          contact_id: contactId,
          lead_id: leadId,
          google_event_id: googleEvent?.id || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (calendarEventError || !calendarEventData) {
        console.error('⚠️ [Create Task] Erro ao criar evento no calendário visual:', {
          error: calendarEventError,
          message: calendarEventError?.message,
          details: calendarEventError?.details,
          hint: calendarEventError?.hint,
          code: calendarEventError?.code
        })
        // Não falha - task já foi criada, apenas não aparece no calendário visual
      } else {
        calendarEvent = calendarEventData
        console.log(`✅ [Create Task] Evento criado no calendário visual: ${calendarEvent.id}`)
      }
    } catch (calendarError: any) {
      console.error('⚠️ [Create Task] Erro ao criar evento no calendário visual (exception):', {
        message: calendarError?.message,
        stack: calendarError?.stack,
        error: calendarError
      })
      // Não falha - task já foi criada, apenas não aparece no calendário visual
    }

    // 6. Retornar sucesso
    console.log('✅ [Create Task API] Retornando sucesso')
    
    // ✅ Extrair dados do metadata para resposta
    const taskMetadataFinal = task.metadata as any || {}
    const finalGoogleEventId = googleEvent?.id || taskMetadataFinal.google_event_id || null
    const finalMeetLink = googleEvent?.hangoutLink || taskMetadataFinal.meet_link || null
    const finalVideoCallLink = videoCallLink || taskMetadataFinal.video_call_link || finalMeetLink || null
    
    return NextResponse.json({
      success: true,
      task: {
        ...task,
        google_event_id: finalGoogleEventId,
        meet_link: finalMeetLink,
        video_call_link: finalVideoCallLink, // ✅ Link de videoconferência (fornecido ou Google Meet)
        event_duration: taskMetadataFinal.event_duration || duration,
        location: taskMetadataFinal.location || location || null,
        attendees: taskMetadataFinal.attendees || []
      },
      googleEvent: googleEvent ? {
        id: googleEvent.id,
        htmlLink: googleEvent.htmlLink,
        meetLink: googleEvent.hangoutLink
      } : null,
      calendarEvent: calendarEvent ? {
        id: calendarEvent.id
      } : null,
      message: 'Task criada com sucesso na agenda do sistema' + 
        (googleEvent ? ' e sincronizada com Google Calendar' : '')
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    })

  } catch (error: any) {
    console.error('❌ [Create Task API] Erro geral capturado:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      error: error
    })
    
    // ✅ CRÍTICO: Sempre retornar JSON, mesmo em caso de erro
    return NextResponse.json(
      { 
        error: error.message || 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )
  }
}


/**
 * AI Agent Schedule Meeting Route
 * 
 * Endpoint chamado pelo agente de IA para agendar uma reunião
 * no Google Calendar quando detectar a intenção de agendamento.
 */

import { NextResponse } from 'next/server'
import { 
  createCalendarEvent, 
  formatDateTimeForCalendar, 
  calculateEndDateTime 
} from '@/lib/integrations/google-calendar'
import { scheduleLeadAuto } from '@/lib/ai/actions/update-lead-status'
import { createServiceClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

interface ScheduleMeetingRequest {
  contactId: string
  leadId?: string
  date: string // "2025-10-23"
  time: string // "14:00"
  duration?: number // em minutos, padrão: 60
  title?: string
  description?: string
  createMeetLink?: boolean // Criar link do Google Meet?
}

export async function POST(
  req: Request,
  { params }: { params: { agentId: string } }
) {
  try {
    const agentId = params.agentId
    const body: ScheduleMeetingRequest = await req.json()

    const {
      contactId,
      leadId,
      date,
      time,
      duration = 60,
      title,
      description,
      createMeetLink = true
    } = body

    // Validações
    if (!contactId || !date || !time) {
      return NextResponse.json(
        { error: 'contactId, date, and time are required' },
        { status: 400 }
      )
    }

    console.log(`📅 [Schedule Meeting] Agendando para contato ${contactId}`)
    console.log(`   Data: ${date} ${time}`)
    console.log(`   Agente: ${agentId}`)

    const supabase = createServiceClient()

    // 1. Buscar informações do contato
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .select('*')
      .eq('id', contactId)
      .single()

    if (contactError || !contact) {
      console.error('❌ [Schedule Meeting] Contato não encontrado:', contactError)
      return NextResponse.json(
        { error: 'Contact not found' },
        { status: 404 }
      )
    }

    // 2. Buscar informações do agente
    const { data: agent, error: agentError } = await supabase
      .from('ai_agents')
      .select('name')
      .eq('id', agentId)
      .single()

    if (agentError || !agent) {
      console.error('❌ [Schedule Meeting] Agente não encontrado:', agentError)
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      )
    }

    // 3. Formatar data/hora para Google Calendar
    const startDateTime = formatDateTimeForCalendar(date, time)
    const endDateTime = calculateEndDateTime(startDateTime, duration)

    // 4. Preparar dados do evento
    const contactName = contact.name || contact.phone_number || 'Cliente'
    const eventTitle = title || `Reunião com ${contactName}`
    const eventDescription = description || 
      `Reunião agendada automaticamente pelo agente ${agent.name}\n\n` +
      `Cliente: ${contactName}\n` +
      `Telefone: ${contact.phone_number}\n` +
      (contact.email ? `Email: ${contact.email}\n` : '') +
      `\nAgendado via IA em ${new Date().toLocaleDateString('pt-BR')}`

    const eventData: any = {
      summary: eventTitle,
      description: eventDescription,
      start: {
        dateTime: startDateTime,
        timeZone: 'America/Sao_Paulo'
      },
      end: {
        dateTime: endDateTime,
        timeZone: 'America/Sao_Paulo'
      }
    }

    // Adicionar participante se tiver email
    if (contact.email) {
      eventData.attendees = [
        {
          email: contact.email,
          displayName: contactName
        }
      ]
    }

    // Criar link do Google Meet se solicitado
    if (createMeetLink) {
      eventData.conferenceData = {
        createRequest: {
          requestId: `${agentId}-${contactId}-${Date.now()}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      }
    }

    // 5. Criar evento no Google Calendar
    console.log(`📅 [Schedule Meeting] Criando evento no Google Calendar...`)
    
    let calendarEvent
    try {
      calendarEvent = await createCalendarEvent(agentId, eventData)
    } catch (calendarError: any) {
      console.error('❌ [Schedule Meeting] Erro ao criar evento:', calendarError)
      
      // Se não estiver conectado, retornar erro específico
      if (calendarError.message.includes('not connected')) {
        return NextResponse.json(
          { 
            error: 'Google Calendar not connected',
            message: 'Please connect your Google Calendar in agent integrations first.',
            requiresSetup: true
          },
          { status: 400 }
        )
      }
      
      throw calendarError
    }

    console.log(`✅ [Schedule Meeting] Evento criado: ${calendarEvent.id}`)

    // 6. Atualizar status do lead para "Agendado"
    if (leadId) {
      console.log(`📊 [Schedule Meeting] Atualizando status do lead para AGENDADO...`)
      
      try {
        const meetingDateFormatted = `${date} às ${time}`
        const statusResult = await scheduleLeadAuto(
          leadId,
          meetingDateFormatted,
          agentId
        )

        if (statusResult.success) {
          console.log(`✅ [Schedule Meeting] Lead atualizado: ${statusResult.newStage}`)
        } else {
          console.warn(`⚠️ [Schedule Meeting] Falha ao atualizar lead: ${statusResult.error}`)
        }
      } catch (statusError: any) {
        console.error('❌ [Schedule Meeting] Erro ao atualizar status (não crítico):', statusError)
        // Não bloqueamos o fluxo se der erro
      }
    }

    // 7. Salvar evento no banco de dados (opcional - para histórico)
    try {
      await supabase.from('calendar_events').insert({
        agent_id: agentId,
        contact_id: contactId,
        lead_id: leadId || null,
        google_event_id: calendarEvent.id,
        title: eventTitle,
        description: eventDescription,
        start_time: startDateTime,
        end_time: endDateTime,
        google_calendar_link: calendarEvent.htmlLink,
        google_meet_link: calendarEvent.hangoutLink || null,
        status: 'scheduled',
        created_by_ai: true,
        created_at: new Date().toISOString()
      })
    } catch (dbError: any) {
      console.warn('⚠️ [Schedule Meeting] Erro ao salvar no banco (não crítico):', dbError)
      // Não bloqueamos se der erro ao salvar no banco
    }

    // 8. Retornar sucesso
    return NextResponse.json({
      success: true,
      event: {
        id: calendarEvent.id,
        title: eventTitle,
        start: startDateTime,
        end: endDateTime,
        calendarLink: calendarEvent.htmlLink,
        meetLink: calendarEvent.hangoutLink,
        attendees: calendarEvent.attendees
      },
      leadUpdated: !!leadId,
      message: `Reunião agendada com sucesso para ${date} às ${time}`
    })

  } catch (error: any) {
    console.error('❌ [Schedule Meeting] Erro geral:', error)
    return NextResponse.json(
      { 
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    )
  }
}


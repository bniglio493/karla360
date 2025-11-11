/**
 * Task API Routes
 * 
 * DELETE /api/tasks/[id] - Delete a task
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export const runtime = 'nodejs'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  console.log('🗑️ [Delete Task API] Iniciando exclusão de task...')
  
  try {
    const supabase = createRouteHandlerClient({ cookies })

    // 1. Buscar usuário autenticado
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      console.error('❌ [Delete Task] Usuário não autenticado:', authError)
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const taskId = params.id

    // 2. Buscar task para verificar permissões
    const { data: task, error: fetchError } = await supabase
      .from('tasks')
      .select('id, lead_id, assigned_to, organization_id')
      .eq('id', taskId)
      .single()

    if (fetchError || !task) {
      console.error('❌ [Delete Task] Task não encontrada:', fetchError)
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 3. Verificar se usuário tem permissão (pode deletar suas próprias tasks ou tasks da organização)
    // Por enquanto, qualquer usuário autenticado pode deletar qualquer task
    // TODO: Implementar verificação de permissão mais rigorosa se necessário

    // 4. Buscar calendar_events relacionados para deletar também
    // ✅ Buscar por lead_id e título/data similar para encontrar eventos relacionados
    const { data: taskDetails } = await supabase
      .from('tasks')
      .select('title, due_date')
      .eq('id', taskId)
      .single()

    let calendarEventsToDelete: any[] = []
    
    if (taskDetails && task.lead_id) {
      // Buscar eventos com mesmo lead_id e título/data similar
      const taskDate = new Date(taskDetails.due_date).getTime()
      const { data: allEvents } = await supabase
        .from('calendar_events')
        .select('id, title, start_time, google_event_id')
        .eq('lead_id', task.lead_id)

      if (allEvents) {
        calendarEventsToDelete = allEvents.filter(event => {
          const eventStart = new Date(event.start_time).getTime()
          const timeDiff = Math.abs(eventStart - taskDate)
          const titleSimilar = taskDetails.title.toLowerCase().includes(event.title.toLowerCase()) ||
                               event.title.toLowerCase().includes(taskDetails.title.toLowerCase())
          // Considerar relacionados se título similar e data/hora próxima (±10 minutos)
          return titleSimilar && timeDiff < 10 * 60 * 1000
        })
      }
    }

    // 5. Deletar calendar_events relacionados (se houver)
    if (calendarEventsToDelete.length > 0) {
      console.log(`🗑️ [Delete Task] Deletando ${calendarEventsToDelete.length} evento(s) do calendário relacionados...`)
      
      for (const event of calendarEventsToDelete) {
        // TODO: Se tiver google_event_id, deletar do Google Calendar também
        // Por enquanto, apenas deletar do banco
        
        const { error: deleteEventError } = await supabase
          .from('calendar_events')
          .delete()
          .eq('id', event.id)

        if (deleteEventError) {
          console.error('⚠️ [Delete Task] Erro ao deletar calendar event:', deleteEventError)
          // Não falha - continua deletando a task
        } else {
          console.log(`✅ [Delete Task] Calendar event ${event.id} deletado`)
        }
      }
    }

    // 6. Deletar task
    const { error: deleteError } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)

    if (deleteError) {
      console.error('❌ [Delete Task] Erro ao deletar task:', deleteError)
      return NextResponse.json(
        { error: `Failed to delete task: ${deleteError.message}` },
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    console.log(`✅ [Delete Task] Task ${taskId} deletada com sucesso`)

    // ✅ CRÍTICO: Verificar se lead ainda tem agendamentos e mover de volta para "qualified" se não tiver
    if (task.lead_id) {
      try {
        // Buscar tasks e calendar_events restantes do lead
        const { data: remainingTasks } = await supabase
          .from('tasks')
          .select('id')
          .eq('lead_id', task.lead_id)

        const { data: remainingEvents } = await supabase
          .from('calendar_events')
          .select('id')
          .eq('lead_id', task.lead_id)

        const hasRemainingTasks = remainingTasks && remainingTasks.length > 0
        const hasRemainingEvents = remainingEvents && remainingEvents.length > 0

        // Se não há mais agendamentos, verificar se lead está em "meeting" e mover para "qualified"
        if (!hasRemainingTasks && !hasRemainingEvents) {
          const { data: leadData } = await supabase
            .from('leads')
            .select('id, pipeline_stage, status')
            .eq('id', task.lead_id)
            .single()

          if (leadData && (leadData.pipeline_stage === 'meeting' || leadData.status?.toLowerCase() === 'meeting')) {
            console.log(`🔄 [Delete Task] Lead ${task.lead_id} sem agendamentos - movendo para "qualified"`)
            
            const { error: updateLeadError } = await supabase
              .from('leads')
              .update({
                pipeline_stage: 'qualified',
                status: 'QUALIFIED',
                updated_at: new Date().toISOString()
              })
              .eq('id', task.lead_id)

            if (updateLeadError) {
              console.error('⚠️ [Delete Task] Erro ao mover lead para qualified:', updateLeadError)
              // Não falha - task já foi deletada
            } else {
              console.log(`✅ [Delete Task] Lead ${task.lead_id} movido para "qualified"`)
            }
          }
        }
      } catch (leadCheckError: any) {
        console.error('⚠️ [Delete Task] Erro ao verificar lead após deletar task:', leadCheckError)
        // Não falha - task já foi deletada
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Task deletada com sucesso',
      deletedTaskId: taskId,
      deletedCalendarEvents: calendarEventsToDelete.length
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    })

  } catch (error: any) {
    console.error('❌ [Delete Task API] Erro geral capturado:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      error: error
    })
    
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


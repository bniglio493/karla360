import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { addDays, differenceInCalendarDays, parseISO } from 'date-fns'
import { randomUUID } from 'crypto'
import { createClient } from '@supabase/supabase-js'

import { DEFAULT_PLANNING_PERIOD_DAYS, karla90DayBlueprint } from '@/lib/planning/blueprint'

interface BlueprintRequestBody {
  goal?: {
    title?: string
    description?: string
    startDate?: string
    endDate?: string
    periodDays?: number
    targets?: {
      revenue?: number
      leads?: number
      visits?: number
    }
  }
  options?: {
    cloneDailyTasks?: boolean
    cloneRecommendations?: boolean
  }
  sprintStatusOverrides?: Record<string, 'pending' | 'active'>
}

function parseDate(value?: string): Date | null {
  if (!value) return null
  try {
    return parseISO(value)
  } catch (error) {
    return null
  }
}

function toDateString(date: Date) {
  return date.toISOString().split('T')[0]
}

function ensurePositiveNumber(value?: number, fallback?: number) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value
  }
  return fallback
}

export async function POST(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const authHeader = request.headers.get('authorization')
    const body = (await request.json()) as BlueprintRequestBody

    const {
      goal: goalPayload,
      options,
      sprintStatusOverrides
    } = body ?? {}

    let { data: { user } } = await supabase.auth.getUser()
    let dbClient: ReturnType<typeof createRouteHandlerClient> | ReturnType<typeof createClient> = supabase

    if (!user && authHeader?.toLowerCase().startsWith('bearer ')) {
      const token = authHeader.slice(7).trim()
      const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

      if (token && serviceKey && supabaseUrl) {
        const serviceClient = createClient(supabaseUrl, serviceKey, {
          auth: { persistSession: false }
        })
        const { data, error } = await serviceClient.auth.getUser(token)
        if (!error && data?.user) {
          user = data.user
          dbClient = serviceClient
        }
      }
    }

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: membership } = await dbClient
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    let organizationId = membership?.organization_id ?? null

    if (!organizationId) {
      const { data: userRecord } = await dbClient
        .from('users')
        .select('primary_organization_id')
        .eq('id', user.id)
        .maybeSingle()

      organizationId = userRecord?.primary_organization_id ?? null
    }

    if (!organizationId) {
      return NextResponse.json({ error: 'Usuário sem organização vinculada' }, { status: 400 })
    }

    const blueprint = karla90DayBlueprint
    const planName = goalPayload?.title?.trim() || 'Plano Karla360'
    const startDate = parseDate(goalPayload?.startDate) ?? new Date()
    const desiredEndDate = parseDate(goalPayload?.endDate)
    const periodDays = goalPayload?.periodDays ?? DEFAULT_PLANNING_PERIOD_DAYS
    const endDate = desiredEndDate ?? addDays(startDate, periodDays)

    const calendarDiff = differenceInCalendarDays(endDate, startDate)
    if (calendarDiff < 1) {
      return NextResponse.json({ error: 'End date must be after start date' }, { status: 400 })
    }

    const defaultTargets = {
      revenue: blueprint.goals.find((goal) => goal.key === 'revenue')?.defaultTarget ?? 0,
      leads: blueprint.goals.find((goal) => goal.key === 'leads')?.defaultTarget ?? 0,
      visits: blueprint.goals.find((goal) => goal.key === 'visits')?.defaultTarget ?? 0
    }

    const targets = {
      revenue: ensurePositiveNumber(goalPayload?.targets?.revenue, defaultTargets.revenue),
      leads: ensurePositiveNumber(goalPayload?.targets?.leads, defaultTargets.leads),
      visits: ensurePositiveNumber(goalPayload?.targets?.visits, defaultTargets.visits)
    }

    const insertedGoalIds: string[] = []
    const insertedSprintIds: string[] = []
    const insertedTaskIds: string[] = []
    const insertedDailyTaskIds: string[] = []
    const insertedRecommendationIds: string[] = []
    const insertedMetricIds: string[] = []

    try {
      // Insert goals
      const goalsPayload = blueprint.goals.map((goalDef) => {
        const id = randomUUID()
        insertedGoalIds.push(id)

        let targetValue = goalDef.defaultTarget
        if (goalDef.key === 'revenue' && targets.revenue) {
          targetValue = targets.revenue
        }
        if (goalDef.key === 'leads' && targets.leads) {
          targetValue = targets.leads
        }
        if (goalDef.key === 'visits' && targets.visits) {
          targetValue = targets.visits
        }

        const goalTitle = `${planName} - ${goalDef.suffix}`
        const baseDescription = goalPayload?.description?.trim()
        const goalDescription = baseDescription
          ? `${baseDescription} • ${goalDef.description}`
          : goalDef.description

        return {
          id,
          user_id: user.id,
          organization_id: organizationId,
          title: goalTitle,
          description: goalDescription,
          target_value: targetValue,
          current_value: 0,
          unit: goalDef.unit,
          period_type: calendarDiff <= 31 ? 'MONTHLY' : calendarDiff <= 93 ? 'QUARTERLY' : 'CUSTOM',
          start_date: toDateString(startDate),
          end_date: toDateString(endDate),
          is_active: true
        }
      })

      if (goalsPayload.length > 0) {
        const { error } = await dbClient.from('user_goals').insert(goalsPayload)
        if (error) {
          throw error
        }
      }

      // Insert sprints
      const sprintPayload = blueprint.sprints.map((sprintDef) => {
        const id = randomUUID()
        insertedSprintIds.push(id)

        const sprintStart = addDays(startDate, sprintDef.startOffsetDays)
        const sprintEnd = addDays(sprintStart, sprintDef.durationDays > 0 ? sprintDef.durationDays - 1 : 0)

        return {
          id,
          user_id: user.id,
          organization_id: organizationId,
          title: sprintDef.title,
          description: sprintDef.description,
          start_date: toDateString(sprintStart),
          end_date: toDateString(sprintEnd),
          status: sprintStatusOverrides?.[sprintDef.key] ?? sprintDef.defaultStatus,
          progress: 0,
          is_active: true
        }
      })

      const sprintInsertMap: Record<string, string> = {}
      blueprint.sprints.forEach((sprint, index) => {
        sprintInsertMap[sprint.key] = sprintPayload[index]?.id ?? randomUUID()
      })

      if (sprintPayload.length > 0) {
        const { error } = await dbClient.from('sprints').insert(sprintPayload)
        if (error) {
          throw error
        }
      }

      // Insert sprint tasks
      const taskPayload = blueprint.sprints.flatMap((sprintDef) => {
        const sprintId = sprintInsertMap[sprintDef.key]
        const sprintStart = addDays(startDate, sprintDef.startOffsetDays)

        return sprintDef.tasks.map((taskDef) => {
          const id = randomUUID()
          insertedTaskIds.push(id)

          const dueDate = taskDef.dueOffsetDays != null
            ? addDays(startDate, taskDef.dueOffsetDays)
            : sprintStart

          return {
            id,
            sprint_id: sprintId,
            user_id: user.id,
            organization_id: organizationId,
            title: taskDef.title,
            description: taskDef.description,
            status: 'pending',
            priority: taskDef.priority,
            estimated_time: taskDef.estimatedTime ?? null,
            due_date: toDateString(dueDate),
            completed_at: null,
            sort_order: taskDef.sortOrder
          }
        })
      })

      if (taskPayload.length > 0) {
        const { error } = await dbClient.from('sprint_tasks').insert(taskPayload)
        if (error) {
          throw error
        }
      }

      // Insert metrics
      const metricPayload = blueprint.sprints.flatMap((sprintDef) => {
        const sprintId = sprintInsertMap[sprintDef.key]
        if (!sprintDef.metrics || sprintDef.metrics.length === 0) {
          return []
        }

        return sprintDef.metrics.map((metricDef) => {
          const id = randomUUID()
          insertedMetricIds.push(id)

          return {
            id,
            sprint_id: sprintId,
            user_id: user.id,
            organization_id: organizationId,
            metric_name: metricDef.metricName,
            target_value: metricDef.targetValue,
            current_value: 0,
            unit: metricDef.unit
          }
        })
      })

      if (metricPayload.length > 0) {
        const { error } = await dbClient.from('sprint_metrics').insert(metricPayload)
        if (error) {
          throw error
        }
      }

      // Insert daily tasks
      if (options?.cloneDailyTasks !== false) {
        const dailyTaskPayload = blueprint.dailyTasks.map((taskDef) => {
          const id = randomUUID()
          insertedDailyTaskIds.push(id)

          return {
            id,
            user_id: user.id,
            organization_id: organizationId,
            title: taskDef.title,
            description: taskDef.description,
            category: taskDef.category,
            status: 'pending',
            priority: taskDef.priority,
            estimated_time: taskDef.estimatedTime ?? null,
            due_date: toDateString(startDate),
            completed_at: null
          }
        })

        const { error } = await dbClient.from('daily_tasks').insert(dailyTaskPayload)
        if (error) {
          throw error
        }
      }

      // Insert recommendations
      if (options?.cloneRecommendations !== false) {
        const recommendationPayload = blueprint.recommendations.map((recDef) => {
          const id = randomUUID()
          insertedRecommendationIds.push(id)

          return {
            id,
            user_id: user.id,
            organization_id: organizationId,
            type: recDef.type,
            title: recDef.title,
            description: recDef.description,
            impact: recDef.impact,
            effort: recDef.effort,
            estimated_improvement: recDef.estimatedImprovement ?? null,
            status: 'pending'
          }
        })

        const { error } = await dbClient.from('ai_recommendations').insert(recommendationPayload)
        if (error) {
          throw error
        }
      }

      return NextResponse.json({
        success: true,
        blueprint: {
          goals: insertedGoalIds,
          sprints: insertedSprintIds,
          tasks: insertedTaskIds,
          dailyTasks: insertedDailyTaskIds,
          recommendations: insertedRecommendationIds,
          metrics: insertedMetricIds
        }
      })
    } catch (error) {
      // attempt cleanup
      if (insertedRecommendationIds.length > 0) {
        await dbClient.from('ai_recommendations').delete().in('id', insertedRecommendationIds)
      }
      if (insertedDailyTaskIds.length > 0) {
        await dbClient.from('daily_tasks').delete().in('id', insertedDailyTaskIds)
      }
      if (insertedMetricIds.length > 0) {
        await dbClient.from('sprint_metrics').delete().in('id', insertedMetricIds)
      }
      if (insertedTaskIds.length > 0) {
        await dbClient.from('sprint_tasks').delete().in('id', insertedTaskIds)
      }
      if (insertedSprintIds.length > 0) {
        await dbClient.from('sprints').delete().in('id', insertedSprintIds)
      }
      if (insertedGoalIds.length > 0) {
        await dbClient.from('user_goals').delete().in('id', insertedGoalIds)
      }

      console.error('Error applying blueprint:', error)
      return NextResponse.json({ error: 'Failed to apply blueprint' }, { status: 500 })
    }
  } catch (error) {
    console.error('Unexpected error applying blueprint:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}



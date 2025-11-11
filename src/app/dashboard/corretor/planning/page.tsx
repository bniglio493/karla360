"use client"

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Target, 
  Clock, 
  Plus,
  Edit,
  Trash2,
  Zap,
  Users,
  BarChart3,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Loader2,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  useSprints,
  useTasks,
  useRecommendations,
  usePlanningReset,
  Sprint,
  SprintTask,
  DailyTask
} from '@/hooks/usePlanning'
import {
  DEFAULT_COMMISSION_PER_SALE,
  estimateBlueprintTargets
} from '@/lib/planning/blueprint'
import { toast } from 'sonner'

type GoalUnit = 'percentage' | 'number' | 'currency' | string

interface UserGoal {
  id: string
  user_id: string
  organization_id: string
  title: string
  description?: string | null
  target_value: number | string
  current_value: number | string
  unit: GoalUnit
  period_type: string
  start_date: string
  end_date: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface GoalMetric {
  label: string
  target: number
  current: number
  unit: GoalUnit
}

interface GoalSummary {
  id: string
  title: string
  description?: string
  startDate: string
  endDate: string
  status: string
  progress: number
  metrics: Record<string, GoalMetric>
}

const INITIAL_GOAL_FORM = {
  title: '',
  description: '',
  startDate: '',
  endDate: '',
  targetSales: '',
  targetLeads: '',
  targetRevenue: ''
}

const INITIAL_SPRINT_FORM = {
  title: '',
  description: '',
  startDate: '',
  endDate: ''
}


const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'urgent':
      return 'bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-100'
    case 'high':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    case 'low':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
    case 'applied':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'active':
    case 'in_progress':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'pending':
    case 'paused':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    case 'cancelled':
    case 'dismissed':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const formatStatusLabel = (status: string) => {
  switch (status) {
    case 'active':
    case 'in_progress':
      return 'Em andamento'
    case 'pending':
      return 'Pendente'
    case 'completed':
      return 'Concluída'
    case 'cancelled':
      return 'Cancelada'
    case 'paused':
      return 'Pausada'
    case 'applied':
      return 'Aplicada'
    case 'dismissed':
      return 'Descartada'
    default:
      return status
  }
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'sales':
      return <Target className="h-4 w-4" />
    case 'marketing':
      return <BarChart3 className="h-4 w-4" />
    case 'admin':
      return <Users className="h-4 w-4" />
    case 'follow_up':
      return <RefreshCw className="h-4 w-4" />
    case 'prospecting':
      return <Target className="h-4 w-4" />
    default:
      return <Clock className="h-4 w-4" />
  }
}

const safeNumber = (value: number | string | null | undefined) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const formatMetricValue = (value: number, unit: GoalUnit) => {
  if (!Number.isFinite(value)) {
    return '0'
  }

  switch (unit) {
    case 'percentage':
      return `${Math.round(value)}%`
    case 'currency':
      return value.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      })
    default:
      return value.toLocaleString('pt-BR')
  }
}

const formatDate = (dateString?: string | null) => {
  if (!dateString) return '--'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '--'
  return date.toLocaleDateString('pt-BR')
}

const getGoalStatus = (goal: UserGoal): 'pending' | 'active' | 'completed' => {
  const now = new Date()
  const start = goal.start_date ? new Date(goal.start_date) : null
  const end = goal.end_date ? new Date(goal.end_date) : null
  const target = safeNumber(goal.target_value)
  const current = safeNumber(goal.current_value)

  if (!goal.is_active) {
    return 'pending'
  }

  if (target > 0 && current >= target) {
    return 'completed'
  }

  if (end && end < now) {
    return 'completed'
  }

  if (start && start > now) {
    return 'pending'
  }

  return 'active'
}

const buildGoalSummary = (goals: UserGoal[]): GoalSummary | null => {
  if (!goals || goals.length === 0) {
    return null
  }

  const goalsSorted = [...goals].sort((a, b) => {
    return new Date(b.start_date).getTime() - new Date(a.start_date).getTime()
  })

  const grouped = goalsSorted.reduce<Record<string, UserGoal[]>>((acc, goal) => {
    const baseTitle = goal.title.split(' - ')[0]?.trim() || goal.title
    if (!acc[baseTitle]) {
      acc[baseTitle] = []
    }
    acc[baseTitle].push(goal)
    return acc
  }, {})

  const [primaryTitle, primaryGoals] = Object.entries(grouped)[0]

  if (!primaryGoals || primaryGoals.length === 0) {
    return null
  }

  const primaryGoalsSorted = [...primaryGoals].sort((a, b) => {
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  const baseGoal = primaryGoalsSorted[0]

  const metrics: Record<string, GoalMetric> = {}

  primaryGoalsSorted.forEach((goal, index) => {
    const suffix = goal.title.startsWith(`${primaryTitle} -`)
      ? goal.title.slice(primaryTitle.length + 1).trim()
      : ''
    const label = suffix || (goal.unit === 'percentage' ? 'Progresso' : `Métrica ${index + 1}`)
    const keyBase = suffix || label
    const key = keyBase.toLowerCase().replace(/[\W_]+/g, '_') || `metric_${index}`

    metrics[key] = {
      label,
      unit: goal.unit,
      target: safeNumber(goal.target_value),
      current: safeNumber(goal.current_value)
    }
  })

  const progressValues = Object.values(metrics).map((metric) => {
    if (metric.unit === 'percentage') {
      return Math.round(Math.max(0, Math.min(100, metric.current)))
    }

    if (metric.target <= 0) {
      return 0
    }

    return Math.round(
      Math.max(0, Math.min(100, (metric.current / metric.target) * 100))
    )
  })

  const progress = progressValues.length > 0
    ? Math.round(progressValues.reduce((acc, value) => acc + value, 0) / progressValues.length)
    : 0

  return {
    id: baseGoal.id,
    title: primaryTitle,
    description: baseGoal.description ?? undefined,
    startDate: baseGoal.start_date,
    endDate: baseGoal.end_date,
    status: getGoalStatus(baseGoal),
    progress,
    metrics
  }
}

export default function PlanningPage() {
  const [selectedSprint, setSelectedSprint] = useState<Sprint | null>(null)
  const [newTask, setNewTask] = useState('')
  const [showAddTask, setShowAddTask] = useState(false)
  const [showNewGoalModal, setShowNewGoalModal] = useState(false)
  const [showNewSprintModal, setShowNewSprintModal] = useState(false)
  const [newGoal, setNewGoal] = useState({ ...INITIAL_GOAL_FORM })
  const [newSprint, setNewSprint] = useState({ ...INITIAL_SPRINT_FORM })
  const [planMode, setPlanMode] = useState<'manual' | 'blueprint' | 'ai'>('manual')
  const [blueprintPlanName, setBlueprintPlanName] = useState('Plano Karla360')
  const [blueprintPeriodDays, setBlueprintPeriodDays] = useState(90)
  const [blueprintCommissionTarget, setBlueprintCommissionTarget] = useState(60000)
  const [blueprintCommissionPerSale, setBlueprintCommissionPerSale] = useState(DEFAULT_COMMISSION_PER_SALE)
  const [goals, setGoals] = useState<UserGoal[]>([])
  const [goalsLoading, setGoalsLoading] = useState(true)
  const [goalsError, setGoalsError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [creatingTask, setCreatingTask] = useState(false)
  const [creatingGoal, setCreatingGoal] = useState(false)
  const [creatingSprint, setCreatingSprint] = useState(false)
  const [recommendationProcessingId, setRecommendationProcessingId] = useState<string | null>(null)
  const [resetting, setResetting] = useState(false)

  const {
    sprints,
    loading: sprintsLoading,
    error: sprintsError,
    fetchSprints,
    createSprint: createSprintMutation
  } = useSprints()

  const {
    tasks: sprintTasksData,
    loading: sprintTasksLoading,
    error: sprintTasksError,
    fetchTasks: fetchSprintTasks,
    createTask: createSprintTask,
    updateTask: updateSprintTaskMutation
  } = useTasks('sprint', selectedSprint?.id)

  const {
    tasks: dailyTasksData,
    loading: dailyTasksLoading,
    error: dailyTasksError,
    fetchTasks: fetchDailyTasks,
    updateTask: updateDailyTaskMutation
  } = useTasks('daily')

  const {
    recommendations,
    loading: recsLoading,
    error: recsError,
    fetchRecommendations,
    applyRecommendation,
    dismissRecommendation
  } = useRecommendations()

  const { resetPlanning, loading: resetLoading } = usePlanningReset()

  const blueprintEstimation = useMemo(() => (
    estimateBlueprintTargets(blueprintCommissionTarget, blueprintCommissionPerSale)
  ), [blueprintCommissionTarget, blueprintCommissionPerSale])

  const formatCurrency = (value: number) => value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  })

  const resetGoalForms = () => {
    setPlanMode('manual')
    setNewGoal({ ...INITIAL_GOAL_FORM })
    setBlueprintPlanName('Plano Karla360')
    setBlueprintPeriodDays(90)
    setBlueprintCommissionTarget(60000)
    setBlueprintCommissionPerSale(DEFAULT_COMMISSION_PER_SALE)
  }

  const handleCloseGoalModal = () => {
    resetGoalForms()
    setShowNewGoalModal(false)
  }

  const sprintTasks = useMemo(() => (
    Array.isArray(sprintTasksData) ? (sprintTasksData as SprintTask[]) : []
  ), [sprintTasksData])

  const dailyTasks = useMemo(() => (
    Array.isArray(dailyTasksData) ? (dailyTasksData as DailyTask[]) : []
  ), [dailyTasksData])

  const fetchGoals = useCallback(async () => {
    try {
      setGoalsLoading(true)
      setGoalsError(null)

      const response = await fetch('/api/goals')

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}))
        throw new Error(errorPayload?.error || 'Falha ao carregar metas')
      }

      const payload = await response.json()
      setGoals(Array.isArray(payload?.goals) ? payload.goals : [])
    } catch (error) {
      console.error('Error fetching goals:', error)
      setGoalsError(error instanceof Error ? error.message : 'Erro ao carregar metas')
    } finally {
      setGoalsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGoals()
  }, [fetchGoals])

  useEffect(() => {
    if (!showNewGoalModal) {
      resetGoalForms()
    }
  }, [showNewGoalModal])

  useEffect(() => {
    if (sprints.length === 0) {
      setSelectedSprint(null)
      return
    }

    if (selectedSprint) {
      const existing = sprints.find((sprint) => sprint.id === selectedSprint.id)
      if (!existing) {
        const activeSprint = sprints.find((sprint) => sprint.status === 'active') || sprints[0]
        setSelectedSprint(activeSprint)
      }
    } else {
      const activeSprint = sprints.find((sprint) => sprint.status === 'active') || sprints[0]
      setSelectedSprint(activeSprint)
    }
  }, [sprints, selectedSprint])

  useEffect(() => {
    if (goalsError) {
      toast.error(goalsError)
    }
  }, [goalsError])

  useEffect(() => {
    if (sprintsError) {
      toast.error('Erro ao carregar sprints')
    }
  }, [sprintsError])

  useEffect(() => {
    if (sprintTasksError) {
      toast.error('Erro ao carregar tarefas da sprint')
    }
  }, [sprintTasksError])

  useEffect(() => {
    if (dailyTasksError) {
      toast.error('Erro ao carregar tarefas diárias')
    }
  }, [dailyTasksError])

  useEffect(() => {
    if (recsError) {
      toast.error('Erro ao carregar recomendações')
    }
  }, [recsError])

  const currentGoal = useMemo(() => buildGoalSummary(goals), [goals])

  const isInitialLoading =
    (sprintsLoading && sprints.length === 0) &&
    goalsLoading &&
    recsLoading

  const handleRefresh = async () => {
    try {
      setRefreshing(true)
      await Promise.all([
        fetchGoals(),
        fetchSprints(),
        fetchSprintTasks(),
        fetchDailyTasks(),
        fetchRecommendations()
      ])
      toast.success('Planejamento atualizado')
    } catch (error) {
      console.error('Error refreshing planning data:', error)
      toast.error('Não foi possível atualizar os dados agora')
    } finally {
      setRefreshing(false)
    }
  }

  const handleResetPlanning = async () => {
    if (resetLoading || resetting) return

    try {
      setResetting(true)
      await resetPlanning()
      await Promise.all([
        fetchGoals(),
        fetchSprints(),
        fetchSprintTasks(),
        fetchDailyTasks(),
        fetchRecommendations()
      ])
      toast.success('Planejamento zerado com sucesso')
    } catch (error) {
      console.error('Error resetting planning:', error)
      toast.error('Não foi possível zerar o planejamento')
    } finally {
      setResetting(false)
    }
  }

  const handleAddTask = async () => {
    if (!selectedSprint) {
      toast.error('Selecione uma sprint')
      return
    }

    if (!newTask.trim()) {
      toast.error('Descreva a tarefa antes de adicioná-la')
      return
    }

    try {
      setCreatingTask(true)
      await createSprintTask({
          sprint_id: selectedSprint.id,
        title: newTask.trim(),
          status: 'pending',
          priority: 'medium',
          sort_order: sprintTasks.length
        })
        setNewTask('')
        setShowAddTask(false)
      await fetchSprintTasks()
      await fetchSprints()
      toast.success('Tarefa adicionada com sucesso')
      } catch (error) {
        console.error('Error adding task:', error)
      toast.error('Não foi possível adicionar a tarefa')
    } finally {
      setCreatingTask(false)
    }
  }

  const handleTaskComplete = async (taskId: string, type: 'sprint' | 'daily') => {
    try {
      if (type === 'sprint') {
        const task = sprintTasks.find((item) => item.id === taskId)
        if (!task) return

        const newStatus = task.status === 'completed' ? 'pending' : 'completed'
        const completed_at = newStatus === 'completed' ? new Date().toISOString() : null

        await updateSprintTaskMutation(taskId, {
          status: newStatus,
          completed_at
        })

        await fetchSprintTasks()
        await fetchSprints()
      } else {
        const task = dailyTasks.find((item) => item.id === taskId)
      if (!task) return

        const newStatus = task.status === 'completed' ? 'pending' : 'completed'
      const completed_at = newStatus === 'completed' ? new Date().toISOString() : null

        await updateDailyTaskMutation(taskId, {
        status: newStatus,
        completed_at
      })

        await fetchDailyTasks()
      }

      toast.success('Tarefa atualizada')
    } catch (error) {
      console.error('Error updating task:', error)
      toast.error('Não foi possível atualizar a tarefa')
    }
  }

  const handleApplyRecommendation = async (id: string) => {
    try {
      setRecommendationProcessingId(id)
      await applyRecommendation(id)
      toast.success('Recomendação aplicada')
      await fetchRecommendations()
    } catch (error) {
      console.error('Error applying recommendation:', error)
      toast.error('Não foi possível aplicar a recomendação')
    } finally {
      setRecommendationProcessingId(null)
    }
  }

  const handleDismissRecommendation = async (id: string) => {
    try {
      setRecommendationProcessingId(id)
      await dismissRecommendation(id)
      toast.success('Recomendação descartada')
      await fetchRecommendations()
    } catch (error) {
      console.error('Error dismissing recommendation:', error)
      toast.error('Não foi possível descartar a recomendação')
    } finally {
      setRecommendationProcessingId(null)
    }
  }

  const handleCreateGoal = async () => {
    if (!newGoal.title || !newGoal.startDate || !newGoal.endDate) {
      toast.error('Preencha título e datas da meta')
      return
    }

    try {
      setCreatingGoal(true)
      const response = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGoal)
      })

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}))
        throw new Error(errorPayload?.error || 'Erro ao criar meta')
      }

      toast.success('Meta criada com sucesso')
      await fetchGoals()
      resetGoalForms()
      setShowNewGoalModal(false)
    } catch (error) {
      console.error('Error creating goal:', error)
      toast.error(error instanceof Error ? error.message : 'Erro ao criar meta')
    } finally {
      setCreatingGoal(false)
    }
  }

  const handleCreateBlueprintPlan = async () => {
    if (!blueprintPeriodDays || blueprintPeriodDays <= 0) {
      toast.error('Informe a duração do plano em dias')
      return
    }

    if (!blueprintEstimation.targetCommission || blueprintEstimation.salesTarget <= 0) {
      toast.error('Informe a comissão desejada para gerar o plano')
      return
    }

    try {
      setCreatingGoal(true)

      const planTitle = blueprintPlanName.trim() || 'Plano Karla360'
      const blueprintSummary = [
        `Comissão alvo: ${formatCurrency(blueprintEstimation.targetCommission)} em ${blueprintPeriodDays} dias`,
        `Comissão média por venda: ${formatCurrency(blueprintEstimation.commissionPerSale)}`,
        `${blueprintEstimation.salesTarget} venda(s), ${blueprintEstimation.proposalsTarget} proposta(s), ${blueprintEstimation.visitsTarget} visita(s)`,
        `${blueprintEstimation.scheduledTarget} agendamento(s), ${blueprintEstimation.leadsQualifiedTarget} leads qualificados, ${blueprintEstimation.leadsTotalTarget} leads totais`
      ].join(' • ')

      const response = await fetch('/api/planning/blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: {
            title: planTitle,
            description: blueprintSummary,
            periodDays: blueprintPeriodDays,
            targets: {
              revenue: blueprintEstimation.targetCommission,
              leads: blueprintEstimation.leadsQualifiedTarget,
              visits: blueprintEstimation.visitsTarget
            }
          }
        })
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload?.error || 'Erro ao criar plano padrão')
      }

      await fetch('/api/planning/recommendations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: {
            periodDays: blueprintPeriodDays,
            commissionTarget: blueprintEstimation.targetCommission,
            commissionPerSale: blueprintEstimation.commissionPerSale
          }
        })
      }).catch(() => null)

      await Promise.all([
        fetchGoals(),
        fetchSprints(),
        fetchSprintTasks(),
        fetchDailyTasks(),
        fetchRecommendations()
      ])

      toast.success('Plano padrão aplicado com sucesso')
      resetGoalForms()
      setShowNewGoalModal(false)
    } catch (error) {
      console.error('Error creating blueprint plan:', error)
      toast.error(error instanceof Error ? error.message : 'Erro ao aplicar plano padrão')
    } finally {
      setCreatingGoal(false)
    }
  }

  const handleCreateSprint = async () => {
    if (!newSprint.title || !newSprint.startDate || !newSprint.endDate) {
      toast.error('Preencha título e datas da sprint')
      return
    }

    try {
      setCreatingSprint(true)
      const created = await createSprintMutation({
        title: newSprint.title,
        description: newSprint.description,
        start_date: newSprint.startDate,
        end_date: newSprint.endDate,
        status: 'pending'
      })

      toast.success('Sprint criada com sucesso')
      setShowNewSprintModal(false)
      setNewSprint({ ...INITIAL_SPRINT_FORM })

      if (created) {
        setSelectedSprint(created)
      }

      await fetchSprints()
    } catch (error) {
      console.error('Error creating sprint:', error)
      toast.error('Não foi possível criar a sprint')
    } finally {
      setCreatingSprint(false)
    }
  }

  if (isInitialLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Planejamento
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Cadência completa de metas, sprints e ações diárias
          </p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={handleResetPlanning}
            disabled={resetting || resetLoading}
          >
            {resetting || resetLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
            )}
            {resetting || resetLoading ? 'Zerando...' : 'Zerar'}
          </Button>
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            {refreshing ? 'Atualizando...' : 'Replanejar'}
          </Button>
          <Button onClick={() => setShowNewGoalModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Nova Meta
          </Button>
        </div>
      </div>

      {/* Current Goal Overview */}
      <Card>
        {currentGoal ? (
          <>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                    <span>{currentGoal.title}</span>
                    <Badge className={getStatusColor(currentGoal.status)}>
                      {formatStatusLabel(currentGoal.status)}
                </Badge>
              </CardTitle>
                  {currentGoal.description ? (
                    <CardDescription>{currentGoal.description}</CardDescription>
                  ) : null}
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                    {currentGoal.progress}%
              </div>
                  <div className="text-sm text-gray-500">Progresso médio</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
                  <Progress value={currentGoal.progress} className="h-3" />
              <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>Início: {formatDate(currentGoal.startDate)}</span>
                    <span>Fim: {formatDate(currentGoal.endDate)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(currentGoal.metrics).map(([key, metric]) => {
                    const progressValue = metric.unit === 'percentage'
                      ? Math.max(0, Math.min(100, metric.current))
                      : metric.target > 0
                        ? Math.max(0, Math.min(100, (metric.current / metric.target) * 100))
                        : 0

                    return (
                <div key={key} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">{metric.label}</span>
                    <span className="text-sm text-gray-500">
                            {formatMetricValue(metric.current, metric.unit)} / {formatMetricValue(metric.target, metric.unit)}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-primary">
                          {Math.round(progressValue)}%
                  </div>
                        <Progress value={progressValue} className="h-2 mt-2" />
                </div>
                    )
                  })}
            </div>
          </div>
        </CardContent>
          </>
        ) : (
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Target className="h-10 w-10 text-primary mb-4" />
              <p className="text-sm text-gray-500 mb-4">
                Nenhuma meta ativa encontrada. Crie uma meta de 90 dias para começar o planejamento épico do corretor.
              </p>
              <Button onClick={() => setShowNewGoalModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Criar primeira meta
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sprints */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Sprints</CardTitle>
              <CardDescription>
                Planejamento semanal para atingir a meta
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sprints.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>Nenhuma sprint criada ainda.</p>
                    <Button variant="outline" className="mt-4" onClick={() => setShowNewSprintModal(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Criar primeira sprint
                    </Button>
                  </div>
                ) : (
                  sprints.map((sprint) => (
                    <div
                      key={sprint.id}
                      className={cn(
                        'p-4 border rounded-lg cursor-pointer transition-all duration-200',
                        selectedSprint?.id === sprint.id
                          ? 'border-primary bg-primary/5'
                          : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                      )}
                      onClick={() => setSelectedSprint(sprint)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-medium">{sprint.title}</h3>
                          <p className="text-sm text-gray-500">
                            {formatDate(sprint.start_date)} - {formatDate(sprint.end_date)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(sprint.status)}>
                            {formatStatusLabel(sprint.status)}
                          </Badge>
                          <span className="text-sm font-medium">{sprint.progress ?? 0}%</span>
                        </div>
                      </div>
                      
                      <Progress value={sprint.progress ?? 0} className="h-2 mb-3" />
                      
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>
                          {sprint.sprint_tasks?.filter((task) => task.status === 'completed').length || 0} de {sprint.sprint_tasks?.length || 0} tarefas concluídas
                        </span>
                        <span className="flex items-center">
                          {selectedSprint?.id === sprint.id ? (
                            <ArrowRight className="h-4 w-4" />
                          ) : (
                            <ArrowLeft className="h-4 w-4" />
                          )}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Recommendations */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Recomendações IA</span>
              </CardTitle>
              <CardDescription>
                Sugestões baseadas em dados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recommendations.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p className="text-sm">Nenhuma recomendação disponível no momento.</p>
                  </div>
                ) : (
                  recommendations.map((rec) => (
                    <div key={rec.id} className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-sm font-medium">{rec.title}</h4>
                        <Badge 
                          variant="secondary" 
                          className={cn(
                            "text-xs",
                            rec.impact === 'high' ? "bg-red-100 text-red-800" : 
                            rec.impact === 'medium' ? "bg-yellow-100 text-yellow-800" : 
                            "bg-green-100 text-green-800"
                          )}
                        >
                          {rec.impact}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mb-2">
                        {rec.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-green-600 font-medium">
                          {rec.estimated_improvement || 'N/A'}
                        </span>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="h-6 px-2 text-xs"
                            onClick={() => handleApplyRecommendation(rec.id)}
                            disabled={recommendationProcessingId === rec.id}
                          >
                            {recommendationProcessingId === rec.id ? (
                              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                            ) : null}
                            Aplicar
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-6 px-2 text-xs"
                            onClick={() => handleDismissRecommendation(rec.id)}
                            disabled={recommendationProcessingId === rec.id}
                          >
                            Dispensar
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Selected Sprint Details */}
      {selectedSprint && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{selectedSprint.title}</CardTitle>
                <CardDescription>
                  {formatDate(selectedSprint.start_date)} - {formatDate(selectedSprint.end_date)}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={getStatusColor(selectedSprint.status)}>
                  {formatStatusLabel(selectedSprint.status)}
                </Badge>
                <span className="text-sm font-medium">{selectedSprint.progress ?? 0}%</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Progress value={selectedSprint.progress ?? 0} className="h-3" />
              
              <div className="space-y-3">
                {sprintTasksLoading ? (
                  <div className="flex items-center justify-center py-8 text-gray-500">
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Carregando tarefas...
                  </div>
                ) : sprintTasks.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p className="text-sm">Nenhuma tarefa nesta sprint ainda.</p>
                  </div>
                ) : (
                  sprintTasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={task.status === 'completed'}
                          onChange={() => handleTaskComplete(task.id, 'sprint')}
                          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                        />
                        <div>
                          <p
                            className={cn(
                              'text-sm font-medium',
                              task.status === 'completed' && 'line-through text-gray-500'
                            )}
                          >
                            {task.title}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge 
                              variant="secondary" 
                              className={cn('text-xs', getPriorityColor(task.priority))}
                            >
                              {task.priority}
                            </Badge>
                            <Badge 
                              variant="secondary" 
                              className={cn('text-xs', getStatusColor(task.status))}
                            >
                              {formatStatusLabel(task.status)}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm" disabled>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" disabled>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>

            {/* Add New Task */}
            {showAddTask ? (
              <div className="flex items-center space-x-2 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                <Input
                  placeholder="Nova tarefa..."
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  className="flex-1"
                />
                <Button size="sm" onClick={handleAddTask} disabled={creatingTask}>
                  {creatingTask ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                  <Plus className="h-4 w-4" />
                  )}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowAddTask(false)}>
                  Cancelar
                </Button>
              </div>
            ) : (
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={() => setShowAddTask(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Tarefa
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
      )}

      {/* Daily Tasks */}
      <Card>
        <CardHeader>
          <CardTitle>Tarefas de Hoje</CardTitle>
          <CardDescription>
            Ações diárias para manter o progresso
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {dailyTasksLoading ? (
              <div className="flex items-center justify-center py-8 text-gray-500">
                <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Carregando tarefas...
              </div>
            ) : dailyTasks.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">Nenhuma tarefa diária programada.</p>
              </div>
            ) : (
              dailyTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => handleTaskComplete(task.id, 'daily')}
                      className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                    />
                    <div
                      className={cn(
                        'p-2 rounded-full',
                        task.category === 'sales'
                          ? 'bg-blue-100 dark:bg-blue-900'
                          : task.category === 'marketing'
                            ? 'bg-green-100 dark:bg-green-900'
                            : task.category === 'admin'
                              ? 'bg-purple-100 dark:bg-purple-900'
                              : 'bg-gray-100 dark:bg-gray-800'
                      )}
                    >
                      {getCategoryIcon(task.category)}
                    </div>
                    <div>
                      <p
                        className={cn(
                          'text-sm font-medium',
                          task.status === 'completed' && 'line-through text-gray-500'
                        )}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge 
                          variant="secondary" 
                          className={cn('text-xs', getPriorityColor(task.priority))}
                        >
                          {task.priority}
                        </Badge>
                        <span className="text-xs text-gray-500">{task.estimated_time || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant="secondary" 
                      className={cn('text-xs', getStatusColor(task.status))}
                    >
                      {formatStatusLabel(task.status)}
                    </Badge>
                    <Button variant="ghost" size="sm" disabled>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Modal Nova Meta */}
      {showNewGoalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Nova Meta</h3>
              <Button variant="ghost" size="sm" onClick={handleCloseGoalModal}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant={planMode === 'manual' ? 'default' : 'outline'}
                  className="w-full"
                  onClick={() => setPlanMode('manual')}
                >
                  Manual
                </Button>
                <Button
                  variant={planMode === 'blueprint' ? 'default' : 'outline'}
                  className="w-full"
                  onClick={() => setPlanMode('blueprint')}
                >
                  Plano Karla360
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  disabled
                >
                  IA (em breve)
                </Button>
              </div>

              {planMode === 'manual' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="goal-title">Título da Meta *</Label>
                      <Input
                        id="goal-title"
                        value={newGoal.title}
                        onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                        placeholder="Ex: Meta Q1 2024"
                      />
                    </div>
                    <div>
                      <Label htmlFor="goal-description">Descrição</Label>
                      <Input
                        id="goal-description"
                        value={newGoal.description}
                        onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                        placeholder="Resumo da meta"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="goal-start">Data Início *</Label>
                      <Input
                        id="goal-start"
                        type="date"
                        value={newGoal.startDate}
                        onChange={(e) => setNewGoal({ ...newGoal, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="goal-end">Data Fim *</Label>
                      <Input
                        id="goal-end"
                        type="date"
                        value={newGoal.endDate}
                        onChange={(e) => setNewGoal({ ...newGoal, endDate: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="goal-sales">Meta Vendas (%)</Label>
                      <Input
                        id="goal-sales"
                        type="number"
                        value={newGoal.targetSales}
                        onChange={(e) => setNewGoal({ ...newGoal, targetSales: e.target.value })}
                        placeholder="35"
                      />
                    </div>
                    <div>
                      <Label htmlFor="goal-leads">Meta Leads</Label>
                      <Input
                        id="goal-leads"
                        type="number"
                        value={newGoal.targetLeads}
                        onChange={(e) => setNewGoal({ ...newGoal, targetLeads: e.target.value })}
                        placeholder="200"
                      />
                    </div>
                    <div>
                      <Label htmlFor="goal-revenue">Meta Receita (R$)</Label>
                      <Input
                        id="goal-revenue"
                        type="number"
                        value={newGoal.targetRevenue}
                        onChange={(e) => setNewGoal({ ...newGoal, targetRevenue: e.target.value })}
                        placeholder="2500000"
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {planMode === 'blueprint' ? (
                <div className="space-y-5 border border-dashed border-gray-200 dark:border-gray-700 rounded-lg p-5">
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Aplique o blueprint Karla360 para gerar metas, sprints e ações diárias alinhadas à comissão desejada.
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Ajuste duração e ticket médio; os números do funil são recalculados automaticamente.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="blueprint-name">Nome do plano</Label>
                      <Input
                        id="blueprint-name"
                        value={blueprintPlanName}
                        onChange={(e) => setBlueprintPlanName(e.target.value)}
                        placeholder="Ex.: Plano Dezembro 2025"
                      />
                    </div>
                    <div>
                      <Label htmlFor="blueprint-period">Duração (dias)</Label>
                      <Input
                        id="blueprint-period"
                        type="number"
                        min={15}
                        value={blueprintPeriodDays}
                        onChange={(e) => setBlueprintPeriodDays(Number(e.target.value) || 0)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="blueprint-commission-target">Comissão desejada (R$)</Label>
                      <Input
                        id="blueprint-commission-target"
                        type="number"
                        min={0}
                        value={blueprintCommissionTarget}
                        onChange={(e) => setBlueprintCommissionTarget(Number(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="blueprint-commission-sale">Comissão média por venda (R$)</Label>
                      <Input
                        id="blueprint-commission-sale"
                        type="number"
                        min={1}
                        value={blueprintCommissionPerSale}
                        onChange={(e) => setBlueprintCommissionPerSale(Number(e.target.value) || 0)}
                      />
                    </div>
                    <div className="flex flex-col justify-end text-sm text-gray-500 dark:text-gray-300">
                      <span>
                        Ajuste os valores conforme o ticket médio/percentual praticado.
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-900/40">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Comissão alvo</p>
                      <p className="text-xl font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(blueprintEstimation.targetCommission)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-900/40">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Comissão média por venda</p>
                      <p className="text-xl font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(blueprintEstimation.commissionPerSale)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Leads totais</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {blueprintEstimation.leadsTotalTarget.toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Leads qualificados</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {blueprintEstimation.leadsQualifiedTarget.toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Agendamentos</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {blueprintEstimation.scheduledTarget.toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Visitas realizadas</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {blueprintEstimation.visitsTarget.toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Propostas</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {blueprintEstimation.proposalsTarget.toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Vendas</p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {blueprintEstimation.salesTarget.toLocaleString('pt-BR')}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <Button variant="outline" onClick={handleCloseGoalModal}>
                Cancelar
              </Button>
              {planMode === 'manual' ? (
                <Button onClick={handleCreateGoal} disabled={creatingGoal}>
                  {creatingGoal ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : null}
                Criar Meta
              </Button>
              ) : null}
              {planMode === 'blueprint' ? (
                <Button onClick={handleCreateBlueprintPlan} disabled={creatingGoal}>
                  {creatingGoal ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : null}
                  Aplicar Plano Karla360
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Modal Nova Sprint */}
      {showNewSprintModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Nova Sprint</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowNewSprintModal(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="sprint-title">Título da Sprint *</Label>
                <Input
                  id="sprint-title"
                  value={newSprint.title}
                  onChange={(e) => setNewSprint({...newSprint, title: e.target.value})}
                  placeholder="Ex: Sprint 1 - Janeiro"
                />
              </div>
              
              <div>
                <Label htmlFor="sprint-description">Descrição</Label>
                <Textarea
                  id="sprint-description"
                  value={newSprint.description}
                  onChange={(e) => setNewSprint({...newSprint, description: e.target.value})}
                  placeholder="Descreva os objetivos desta sprint..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sprint-start">Data Início *</Label>
                  <Input
                    id="sprint-start"
                    type="date"
                    value={newSprint.startDate}
                    onChange={(e) => setNewSprint({...newSprint, startDate: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="sprint-end">Data Fim *</Label>
                  <Input
                    id="sprint-end"
                    type="date"
                    value={newSprint.endDate}
                    onChange={(e) => setNewSprint({...newSprint, endDate: e.target.value})}
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <Button variant="outline" onClick={() => setShowNewSprintModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreateSprint} disabled={creatingSprint}>
                {creatingSprint ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : null}
                Criar Sprint
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}



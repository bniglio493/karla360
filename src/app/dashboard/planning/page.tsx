'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { 
  Target, 
  Calendar, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  Star,
  Zap,
  Users,
  DollarSign,
  BarChart3,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Loader2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSprints, useTasks, useRecommendations, Sprint, SprintTask, DailyTask, AIRecommendation } from '@/hooks/usePlanning'
import { toast } from 'sonner'

const getPriorityColor = (priority: string) => {
  switch (priority) {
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
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'in_progress':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'pending':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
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
      return <CheckCircle className="h-4 w-4" />
    case 'prospecting':
      return <TrendingUp className="h-4 w-4" />
    case 'general':
      return <Clock className="h-4 w-4" />
    default:
      return <Clock className="h-4 w-4" />
  }
}

export default function PlanningPage() {
  // Hooks para dados reais
  const { sprints, loading: sprintsLoading, createSprint, updateSprint } = useSprints()
  const { tasks: sprintTasks, loading: tasksLoading, createTask, updateTask } = useTasks('sprint')
  const { tasks: dailyTasks, loading: dailyTasksLoading, createTask: createDailyTask, updateTask: updateDailyTask } = useTasks('daily')
  const { recommendations, loading: recommendationsLoading, applyRecommendation } = useRecommendations()

  // Estados locais
  const [selectedSprint, setSelectedSprint] = useState<Sprint | null>(null)
  const [newTask, setNewTask] = useState('')
  const [showAddTask, setShowAddTask] = useState(false)
  const [newSprintTitle, setNewSprintTitle] = useState('')
  const [showAddSprint, setShowAddSprint] = useState(false)

  // Selecionar primeiro sprint ativo ou primeiro sprint
  useEffect(() => {
    if (sprints.length > 0 && !selectedSprint) {
      const activeSprint = sprints.find(s => s.status === 'active') || sprints[0]
      setSelectedSprint(activeSprint)
    }
  }, [sprints, selectedSprint])

  const handleAddTask = async () => {
    if (newTask.trim() && selectedSprint) {
      try {
        await createTask({
          sprint_id: selectedSprint.id,
          title: newTask.trim(),
          status: 'pending',
          priority: 'medium',
          sort_order: sprintTasks.length + 1
        })
        setNewTask('')
        setShowAddTask(false)
        toast.success('Tarefa adicionada com sucesso!')
      } catch (error) {
        toast.error('Erro ao adicionar tarefa')
      }
    }
  }

  const handleTaskComplete = async (taskId: string, type: 'sprint' | 'daily') => {
    try {
      const updateData = type === 'sprint' 
        ? { status: 'completed', completed_at: new Date().toISOString() }
        : { status: 'completed', completed_at: new Date().toISOString() }
      
      if (type === 'sprint') {
        await updateTask(taskId, updateData)
      } else {
        await updateDailyTask(taskId, updateData)
      }
      toast.success('Tarefa concluída!')
    } catch (error) {
      toast.error('Erro ao atualizar tarefa')
    }
  }

  const handleAddSprint = async () => {
    if (newSprintTitle.trim()) {
      try {
        const today = new Date()
        const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate())
        
        await createSprint({
          title: newSprintTitle.trim(),
          description: `Sprint criado em ${today.toLocaleDateString('pt-BR')}`,
          start_date: today.toISOString().split('T')[0],
          end_date: nextMonth.toISOString().split('T')[0],
          status: 'pending'
        })
        setNewSprintTitle('')
        setShowAddSprint(false)
        toast.success('Sprint criado com sucesso!')
      } catch (error) {
        toast.error('Erro ao criar sprint')
      }
    }
  }

  const handleApplyRecommendation = async (recommendationId: string) => {
    try {
      await applyRecommendation(recommendationId)
      toast.success('Recomendação aplicada!')
    } catch (error) {
      toast.error('Erro ao aplicar recomendação')
    }
  }

  // Calcular métricas do sprint selecionado
  const selectedSprintTasks = selectedSprint ? sprintTasks.filter(t => t.sprint_id === selectedSprint.id) : []
  const completedTasks = selectedSprintTasks.filter(t => t.status === 'completed').length
  const totalTasks = selectedSprintTasks.length
  const sprintProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  // Calcular progresso geral
  const totalSprints = sprints.length
  const completedSprints = sprints.filter(s => s.status === 'completed').length
  const overallProgress = totalSprints > 0 ? Math.round((completedSprints / totalSprints) * 100) : 0

  if (sprintsLoading || tasksLoading || dailyTasksLoading || recommendationsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Carregando planejamento...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Planejamento 90 Dias
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie metas, sprints e tarefas diárias
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          <Button onClick={() => setShowAddSprint(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Sprint
          </Button>
        </div>
      </div>

      {/* Overall Progress Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Progresso Geral</span>
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  {sprints.length} sprints
                </Badge>
              </CardTitle>
              <CardDescription>
                {completedSprints} de {totalSprints} sprints concluídos
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                {overallProgress}%
              </div>
              <div className="text-sm text-gray-500">Progresso</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Progress Bar */}
            <div>
              <Progress value={overallProgress} className="h-3" />
              <div className="flex justify-between text-sm text-gray-500 mt-2">
                <span>Sprints: {completedSprints}/{totalSprints}</span>
                <span>Tarefas: {sprintTasks.filter(t => t.status === 'completed').length}/{sprintTasks.length}</span>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Sprints Ativos</span>
                  <Target className="h-4 w-4 text-blue-500" />
                </div>
                <div className="text-2xl font-bold text-primary">
                  {sprints.filter(s => s.status === 'active').length}
                </div>
              </div>
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Tarefas Pendentes</span>
                  <Clock className="h-4 w-4 text-yellow-500" />
                </div>
                <div className="text-2xl font-bold text-primary">
                  {sprintTasks.filter(t => t.status === 'pending').length}
                </div>
              </div>
              <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Recomendações</span>
                  <Zap className="h-4 w-4 text-purple-500" />
                </div>
                <div className="text-2xl font-bold text-primary">
                  {recommendations.filter(r => r.status === 'pending').length}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sprints */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Sprints</CardTitle>
                  <CardDescription>
                    Planejamento semanal para atingir metas
                  </CardDescription>
                </div>
                {showAddSprint ? (
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Nome do sprint..."
                      value={newSprintTitle}
                      onChange={(e) => setNewSprintTitle(e.target.value)}
                      className="w-48"
                    />
                    <Button size="sm" onClick={handleAddSprint}>
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setShowAddSprint(false)}>
                      Cancelar
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" onClick={() => setShowAddSprint(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Sprint
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sprints.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhum sprint criado ainda</p>
                    <p className="text-sm">Clique em "Novo Sprint" para começar</p>
                  </div>
                ) : (
                  sprints.map((sprint) => {
                    const sprintTasksCount = sprintTasks.filter(t => t.sprint_id === sprint.id).length
                    const completedTasksCount = sprintTasks.filter(t => t.sprint_id === sprint.id && t.status === 'completed').length
                    const progress = sprintTasksCount > 0 ? Math.round((completedTasksCount / sprintTasksCount) * 100) : 0
                    
                    return (
                      <div
                        key={sprint.id}
                        className={cn(
                          "p-4 border rounded-lg cursor-pointer transition-all duration-200",
                          selectedSprint?.id === sprint.id
                            ? "border-primary bg-primary/5"
                            : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                        )}
                        onClick={() => setSelectedSprint(sprint)}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h3 className="font-medium">{sprint.title}</h3>
                            <p className="text-sm text-gray-500">
                              {new Date(sprint.start_date).toLocaleDateString('pt-BR')} - {new Date(sprint.end_date).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusColor(sprint.status)}>
                              {sprint.status}
                            </Badge>
                            <span className="text-sm font-medium">{progress}%</span>
                          </div>
                        </div>
                        
                        <Progress value={progress} className="h-2 mb-3" />
                        
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>{completedTasksCount} de {sprintTasksCount} tarefas concluídas</span>
                          <span className="flex items-center">
                            {selectedSprint?.id === sprint.id ? (
                              <ArrowRight className="h-4 w-4" />
                            ) : (
                              <ArrowLeft className="h-4 w-4" />
                            )}
                          </span>
                        </div>
                      </div>
                    )
                  })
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
                    <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhuma recomendação disponível</p>
                    <p className="text-sm">A IA analisará seus dados em breve</p>
                  </div>
                ) : (
                  recommendations.filter(r => r.status === 'pending').map((rec) => (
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
                        {rec.estimated_improvement && (
                          <span className="text-xs text-green-600 font-medium">
                            {rec.estimated_improvement}
                          </span>
                        )}
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="h-6 px-2 text-xs"
                          onClick={() => handleApplyRecommendation(rec.id)}
                        >
                          Aplicar
                        </Button>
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
                  {new Date(selectedSprint.start_date).toLocaleDateString('pt-BR')} - {new Date(selectedSprint.end_date).toLocaleDateString('pt-BR')}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={getStatusColor(selectedSprint.status)}>
                  {selectedSprint.status}
                </Badge>
                <span className="text-sm font-medium">{sprintProgress}%</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Progress value={sprintProgress} className="h-3" />
              
              <div className="space-y-3">
                {selectedSprintTasks.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhuma tarefa neste sprint</p>
                    <p className="text-sm">Adicione tarefas para começar</p>
                  </div>
                ) : (
                  selectedSprintTasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={task.status === 'completed'}
                          onChange={() => handleTaskComplete(task.id, 'sprint')}
                          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                        />
                        <div>
                          <p className={cn(
                            "text-sm font-medium",
                            task.status === 'completed' && "line-through text-gray-500"
                          )}>
                            {task.title}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge 
                              variant="secondary" 
                              className={cn("text-xs", getPriorityColor(task.priority))}
                            >
                              {task.priority}
                            </Badge>
                            <Badge 
                              variant="secondary" 
                              className={cn("text-xs", getStatusColor(task.status))}
                            >
                              {task.status}
                            </Badge>
                            {task.estimated_time && (
                              <span className="text-xs text-gray-500">{task.estimated_time}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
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
                  <Button size="sm" onClick={handleAddTask}>
                    <Plus className="h-4 w-4" />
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
            {dailyTasks.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Nenhuma tarefa para hoje</p>
                <p className="text-sm">Você está em dia! 🎉</p>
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
                    <div className={cn(
                      "p-2 rounded-full",
                      task.category === 'sales' ? "bg-blue-100 dark:bg-blue-900" :
                      task.category === 'marketing' ? "bg-green-100 dark:bg-green-900" :
                      task.category === 'admin' ? "bg-purple-100 dark:bg-purple-900" :
                      task.category === 'follow_up' ? "bg-orange-100 dark:bg-orange-900" :
                      task.category === 'prospecting' ? "bg-pink-100 dark:bg-pink-900" :
                      "bg-gray-100 dark:bg-gray-800"
                    )}>
                      {getCategoryIcon(task.category)}
                    </div>
                    <div>
                      <p className={cn(
                        "text-sm font-medium",
                        task.status === 'completed' && "line-through text-gray-500"
                      )}>
                        {task.title}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge 
                          variant="secondary" 
                          className={cn("text-xs", getPriorityColor(task.priority))}
                        >
                          {task.priority}
                        </Badge>
                        {task.estimated_time && (
                          <span className="text-xs text-gray-500">{task.estimated_time}</span>
                        )}
                        <span className="text-xs text-gray-500">
                          {new Date(task.due_date).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant="secondary" 
                      className={cn("text-xs", getStatusColor(task.status))}
                    >
                      {task.status}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


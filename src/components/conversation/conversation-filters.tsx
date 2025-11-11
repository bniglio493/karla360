/**
 * ConversationFilters - Advanced filtering component for conversations
 * Provides comprehensive filtering options for conversations
 */

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { 
  Filter, 
  X, 
  Calendar,
  Clock,
  User,
  Bot,
  AlertCircle,
  Star,
  Archive,
  Tag,
  Search,
  RefreshCw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ConversationFilters as FilterType } from '@/types/conversation'
import { ChannelType } from '@/types/ai-agent'

interface ConversationFiltersProps {
  onFiltersChange: (filters: FilterType) => void
  initialFilters?: FilterType
  availableAgents?: Array<{ id: string; name: string; avatar_url?: string }>
  availableTags?: string[]
  className?: string
}

const channelOptions = [
  { value: 'all', label: 'Todos os Canais', color: 'bg-gray-500' },
  { value: 'WHATSAPP', label: 'WhatsApp Meta', color: 'bg-green-500' },
  { value: 'WHATSAPP_WEB', label: 'WhatsApp Web', color: 'bg-green-600' },
  { value: 'INSTAGRAM', label: 'Instagram', color: 'bg-pink-500' },
  { value: 'EMAIL', label: 'Email', color: 'bg-blue-500' },
  { value: 'MESSENGER', label: 'Messenger', color: 'bg-blue-600' },
  { value: 'TELEGRAM', label: 'Telegram', color: 'bg-blue-400' },
  { value: 'SMS', label: 'SMS', color: 'bg-gray-600' },
]

const statusOptions = [
  { value: 'all', label: 'Todos os Status' },
  { value: 'ai_handling', label: 'IA Atendendo', icon: '🤖', color: 'text-blue-500' },
  { value: 'human_handling', label: 'Humano Atendendo', icon: '👤', color: 'text-green-500' },
  { value: 'escalated', label: 'Escaladas', icon: '⚠️', color: 'text-red-500' },
  { value: 'closed', label: 'Fechadas', icon: '✅', color: 'text-gray-500' },
  { value: 'pending', label: 'Pendentes', icon: '⏳', color: 'text-yellow-500' },
]

const priorityOptions = [
  { value: 'all', label: 'Todas as Prioridades' },
  { value: 'low', label: 'Baixa', color: 'bg-gray-500' },
  { value: 'normal', label: 'Normal', color: 'bg-blue-500' },
  { value: 'high', label: 'Alta', color: 'bg-orange-500' },
  { value: 'urgent', label: 'Urgente', color: 'bg-red-500' },
]

const timeRangeOptions = [
  { value: 'all', label: 'Todo o período' },
  { value: 'today', label: 'Hoje' },
  { value: 'yesterday', label: 'Ontem' },
  { value: 'week', label: 'Esta semana' },
  { value: 'month', label: 'Este mês' },
  { value: 'custom', label: 'Período personalizado' },
]

export function ConversationFilters({
  onFiltersChange,
  initialFilters = {},
  availableAgents = [],
  availableTags = [],
  className
}: ConversationFiltersProps) {
  const [filters, setFilters] = useState<FilterType>({
    organization_id: initialFilters.organization_id,
    status: initialFilters.status || 'all',
    agent_id: initialFilters.agent_id || 'all',
    priority: initialFilters.priority || 'all',
    channel: initialFilters.channel || 'all',
    tags: initialFilters.tags || [],
    search: initialFilters.search || '',
    time_range: initialFilters.time_range || 'all',
    custom_start_date: initialFilters.custom_start_date,
    custom_end_date: initialFilters.custom_end_date,
    limit: initialFilters.limit || 50,
    offset: initialFilters.offset || 0
  })

  const [isOpen, setIsOpen] = useState(false)
  const [activeFiltersCount, setActiveFiltersCount] = useState(0)

  // Update active filters count
  useEffect(() => {
    let count = 0
    if (filters.status !== 'all') count++
    if (filters.agent_id !== 'all') count++
    if (filters.priority !== 'all') count++
    if (filters.channel !== 'all') count++
    if (filters.tags && filters.tags.length > 0) count++
    if (filters.search) count++
    if (filters.time_range !== 'all') count++
    setActiveFiltersCount(count)
  }, [filters])

  // Notify parent of filter changes
  useEffect(() => {
    onFiltersChange(filters)
  }, [filters, onFiltersChange])

  const handleFilterChange = (key: keyof FilterType, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleTagToggle = (tag: string) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags?.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...(prev.tags || []), tag]
    }))
  }

  const clearFilters = () => {
    setFilters({
      organization_id: filters.organization_id,
      status: 'all',
      agent_id: 'all',
      priority: 'all',
      channel: 'all',
      tags: [],
      search: '',
      time_range: 'all',
      custom_start_date: undefined,
      custom_end_date: undefined,
      limit: 50,
      offset: 0
    })
  }

  const getTimeRangeDates = (range: string) => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    
    switch (range) {
      case 'today':
        return { start: today, end: now }
      case 'yesterday':
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)
        return { start: yesterday, end: today }
      case 'week':
        const weekStart = new Date(today)
        weekStart.setDate(weekStart.getDate() - 7)
        return { start: weekStart, end: now }
      case 'month':
        const monthStart = new Date(today)
        monthStart.setMonth(monthStart.getMonth() - 1)
        return { start: monthStart, end: now }
      default:
        return null
    }
  }

  const handleTimeRangeChange = (range: string) => {
    if (range === 'custom') {
      handleFilterChange('time_range', 'custom')
    } else {
      const dates = getTimeRangeDates(range)
      handleFilterChange('time_range', range)
      if (dates) {
        handleFilterChange('custom_start_date', dates.start.toISOString())
        handleFilterChange('custom_end_date', dates.end.toISOString())
      }
    }
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Search Input */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Buscar conversas..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filters Popover */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filtros
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-1">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-80 p-4" align="end">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Filtros</h3>
              <div className="flex items-center gap-2">
                {activeFiltersCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="text-xs"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Limpar
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Channel Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Canal</label>
              <Select
                value={filters.channel}
                onValueChange={(value) => handleFilterChange('channel', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar canal" />
                </SelectTrigger>
                <SelectContent>
                  {channelOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <div className={cn("w-3 h-3 rounded-full", option.color)} />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Status</label>
              <Select
                value={filters.status}
                onValueChange={(value) => handleFilterChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        {option.icon && <span>{option.icon}</span>}
                        <span className={option.color}>{option.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Agent Filter */}
            {availableAgents.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Agente</label>
                <Select
                  value={filters.agent_id}
                  onValueChange={(value) => handleFilterChange('agent_id', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar agente" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os agentes</SelectItem>
                    {availableAgents.map(agent => (
                      <SelectItem key={agent.id} value={agent.id}>
                        <div className="flex items-center gap-2">
                          <Bot className="h-4 w-4" />
                          {agent.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Priority Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Prioridade</label>
              <Select
                value={filters.priority}
                onValueChange={(value) => handleFilterChange('priority', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar prioridade" />
                </SelectTrigger>
                <SelectContent>
                  {priorityOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <div className={cn("w-3 h-3 rounded-full", option.color)} />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Tags Filter */}
            {availableTags.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Tags</label>
                <div className="flex flex-wrap gap-1">
                  {availableTags.map(tag => (
                    <Button
                      key={tag}
                      variant={filters.tags?.includes(tag) ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleTagToggle(tag)}
                      className="text-xs"
                    >
                      <Tag className="h-3 w-3 mr-1" />
                      {tag}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Time Range Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Período</label>
              <Select
                value={filters.time_range}
                onValueChange={handleTimeRangeChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecionar período" />
                </SelectTrigger>
                <SelectContent>
                  {timeRangeOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Custom Date Range */}
            {filters.time_range === 'custom' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Período Personalizado</label>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-gray-500">Início</label>
                    <Input
                      type="date"
                      value={filters.custom_start_date?.split('T')[0] || ''}
                      onChange={(e) => handleFilterChange('custom_start_date', e.target.value ? new Date(e.target.value).toISOString() : undefined)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">Fim</label>
                    <Input
                      type="date"
                      value={filters.custom_end_date?.split('T')[0] || ''}
                      onChange={(e) => handleFilterChange('custom_end_date', e.target.value ? new Date(e.target.value).toISOString() : undefined)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Results Count */}
            <div className="pt-2 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>Filtros ativos: {activeFiltersCount}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="text-xs"
                >
                  Aplicar
                </Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Quick Actions */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onFiltersChange({ ...filters, offset: 0 })}
          className="h-8 w-8 p-0"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}


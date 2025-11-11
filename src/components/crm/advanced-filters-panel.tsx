'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  X, 
  Filter, 
  Calendar,
  Save,
  Trash2,
  Star,
  StarOff
} from 'lucide-react'
import { LeadWithDetails } from '@/hooks/use-leads'

export interface AdvancedFilters {
  dateRange: {
    start: string
    end: string
  }
  stages: string[]
  sources: string[]
  intents: string[]
  minScore: number | null
  maxScore: number | null
  hasProperty: boolean | null
  hasContact: boolean | null
  assignedAgent: string | null
}

export interface SavedFilter {
  id: string
  name: string
  filters: AdvancedFilters
}

interface AdvancedFiltersPanelProps {
  isOpen: boolean
  onClose: () => void
  onApply: (filters: AdvancedFilters) => void
  leads: LeadWithDetails[]
  currentFilters?: AdvancedFilters
}

const STORAGE_KEY = 'crm_saved_filters'

export function AdvancedFiltersPanel({
  isOpen,
  onClose,
  onApply,
  leads,
  currentFilters
}: AdvancedFiltersPanelProps) {
  const [filters, setFilters] = useState<AdvancedFilters>(currentFilters || {
    dateRange: {
      start: '',
      end: ''
    },
    stages: [],
    sources: [],
    intents: [],
    minScore: null,
    maxScore: null,
    hasProperty: null,
    hasContact: null,
    assignedAgent: null
  })

  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([])
  const [filterName, setFilterName] = useState('')

  // Carregar filtros salvos do localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        setSavedFilters(JSON.parse(saved))
      }
    } catch (error) {
      console.error('Erro ao carregar filtros salvos:', error)
    }
  }, [])

  // Extrair opções únicas dos leads
  const uniqueSources = Array.from(new Set(leads.map(l => l.source || l.lead_source).filter(Boolean)))
  const uniqueIntents = Array.from(new Set(leads.map(l => l.intent).filter(Boolean)))
  const pipelineStages = ['new_ai', 'new', 'qualified', 'meeting', 'negotiation', 'won', 'lost']

  const handleApply = () => {
    onApply(filters)
    onClose()
  }

  const handleReset = () => {
    setFilters({
      dateRange: { start: '', end: '' },
      stages: [],
      sources: [],
      intents: [],
      minScore: null,
      maxScore: null,
      hasProperty: null,
      hasContact: null,
      assignedAgent: null
    })
  }

  const handleSaveFilter = () => {
    if (!filterName.trim()) {
      alert('Digite um nome para o filtro')
      return
    }

    const newSavedFilter: SavedFilter = {
      id: Date.now().toString(),
      name: filterName.trim(),
      filters: { ...filters }
    }

    const updated = [...savedFilters, newSavedFilter]
    setSavedFilters(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    setFilterName('')
  }

  const handleLoadFilter = (savedFilter: SavedFilter) => {
    setFilters(savedFilter.filters)
  }

  const handleDeleteFilter = (id: string) => {
    const updated = savedFilters.filter(f => f.id !== id)
    setSavedFilters(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const toggleArrayFilter = (array: string[], value: string) => {
    if (array.includes(value)) {
      return array.filter(v => v !== value)
    }
    return [...array, value]
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filtros Avançados
              </CardTitle>
              <CardDescription>
                Configure filtros detalhados para encontrar leads específicos
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Filtros Salvos */}
          {savedFilters.length > 0 && (
            <div>
              <Label className="mb-2">Filtros Salvos</Label>
              <div className="flex flex-wrap gap-2">
                {savedFilters.map((saved) => (
                  <Badge
                    key={saved.id}
                    variant="outline"
                    className="cursor-pointer hover:bg-gray-100 flex items-center gap-2 px-3 py-1"
                    onClick={() => handleLoadFilter(saved)}
                  >
                    <Star className="h-3 w-3" />
                    {saved.name}
                    <Trash2
                      className="h-3 w-3 text-red-500"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteFilter(saved.id)
                      }}
                    />
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Data Range */}
          <div>
            <Label className="mb-2 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Período
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="start-date" className="text-xs">Data Inicial</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => setFilters({
                    ...filters,
                    dateRange: { ...filters.dateRange, start: e.target.value }
                  })}
                />
              </div>
              <div>
                <Label htmlFor="end-date" className="text-xs">Data Final</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => setFilters({
                    ...filters,
                    dateRange: { ...filters.dateRange, end: e.target.value }
                  })}
                />
              </div>
            </div>
          </div>

          {/* Estágios do Pipeline */}
          <div>
            <Label className="mb-2">Estágios do Pipeline</Label>
            <div className="flex flex-wrap gap-2">
              {pipelineStages.map(stage => (
                <Button
                  key={stage}
                  variant={filters.stages.includes(stage) ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilters({
                    ...filters,
                    stages: toggleArrayFilter(filters.stages, stage)
                  })}
                >
                  {stage.replace('_', ' ')}
                </Button>
              ))}
            </div>
          </div>

          {/* Fontes */}
          {uniqueSources.length > 0 && (
            <div>
              <Label className="mb-2">Fontes</Label>
              <div className="flex flex-wrap gap-2">
                {uniqueSources.map(source => (
                  <Button
                    key={source}
                    variant={filters.sources.includes(source) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilters({
                      ...filters,
                      sources: toggleArrayFilter(filters.sources, source)
                    })}
                  >
                    {source}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Intenções */}
          {uniqueIntents.length > 0 && (
            <div>
              <Label className="mb-2">Intenções</Label>
              <div className="flex flex-wrap gap-2">
                {uniqueIntents.map(intent => (
                  <Button
                    key={intent}
                    variant={filters.intents.includes(intent) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilters({
                      ...filters,
                      intents: toggleArrayFilter(filters.intents, intent)
                    })}
                  >
                    {intent}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Score Range */}
          <div>
            <Label className="mb-2">Score do Lead</Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="min-score" className="text-xs">Mínimo</Label>
                <Input
                  id="min-score"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={filters.minScore || ''}
                  onChange={(e) => setFilters({
                    ...filters,
                    minScore: e.target.value ? parseInt(e.target.value) : null
                  })}
                />
              </div>
              <div>
                <Label htmlFor="max-score" className="text-xs">Máximo</Label>
                <Input
                  id="max-score"
                  type="number"
                  min="0"
                  max="100"
                  placeholder="100"
                  value={filters.maxScore || ''}
                  onChange={(e) => setFilters({
                    ...filters,
                    maxScore: e.target.value ? parseInt(e.target.value) : null
                  })}
                />
              </div>
            </div>
          </div>

          {/* Opções Booleanas */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Propriedade Vinculada</Label>
              <div className="flex gap-2 mt-2">
                <Button
                  variant={filters.hasProperty === true ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilters({
                    ...filters,
                    hasProperty: filters.hasProperty === true ? null : true
                  })}
                >
                  Sim
                </Button>
                <Button
                  variant={filters.hasProperty === false ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilters({
                    ...filters,
                    hasProperty: filters.hasProperty === false ? null : false
                  })}
                >
                  Não
                </Button>
              </div>
            </div>
            <div>
              <Label>Contato Vinculado</Label>
              <div className="flex gap-2 mt-2">
                <Button
                  variant={filters.hasContact === true ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilters({
                    ...filters,
                    hasContact: filters.hasContact === true ? null : true
                  })}
                >
                  Sim
                </Button>
                <Button
                  variant={filters.hasContact === false ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilters({
                    ...filters,
                    hasContact: filters.hasContact === false ? null : false
                  })}
                >
                  Não
                </Button>
              </div>
            </div>
          </div>

          {/* Salvar Filtro */}
          <div>
            <Label className="mb-2 flex items-center gap-2">
              <Save className="h-4 w-4" />
              Salvar Filtro
            </Label>
            <div className="flex gap-2">
              <Input
                placeholder="Nome do filtro..."
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleSaveFilter} disabled={!filterName.trim()}>
                <Star className="h-4 w-4 mr-2" />
                Salvar
              </Button>
            </div>
          </div>

          {/* Ações */}
          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline" onClick={handleReset} className="flex-1">
              Limpar
            </Button>
            <Button onClick={handleApply} className="flex-1">
              Aplicar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


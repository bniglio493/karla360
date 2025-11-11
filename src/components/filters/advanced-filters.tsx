'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Filter, 
  X, 
  ChevronDown, 
  ChevronUp,
  Search,
  Calendar,
  DollarSign,
  Users,
  Home,
  Tag,
  Clock,
  Check,
  Plus,
  Minus,
  RotateCcw
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface FilterOption {
  id: string
  label: string
  type: 'text' | 'select' | 'multiselect' | 'date' | 'daterange' | 'number' | 'numberrange' | 'boolean' | 'tags'
  options?: { value: string; label: string }[]
  placeholder?: string
  min?: number
  max?: number
  step?: number
  defaultValue?: any
  multiple?: boolean
  required?: boolean
}

export interface FilterGroup {
  id: string
  label: string
  filters: FilterOption[]
  collapsible?: boolean
  defaultExpanded?: boolean
}

export interface AdvancedFiltersProps {
  groups: FilterGroup[]
  values: Record<string, any>
  onChange: (values: Record<string, any>) => void
  onReset: () => void
  onApply: () => void
  className?: string
  showSearch?: boolean
  showReset?: boolean
  showApply?: boolean
  maxHeight?: string
}

export function AdvancedFilters({
  groups,
  values,
  onChange,
  onReset,
  onApply,
  className,
  showSearch = true,
  showReset = true,
  showApply = true,
  maxHeight = '400px'
}: AdvancedFiltersProps) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(groups.filter(g => g.defaultExpanded).map(g => g.id))
  )
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set())

  // Initialize active filters based on current values
  useEffect(() => {
    const active = new Set<string>()
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && 
          (!Array.isArray(value) || value.length > 0)) {
        active.add(key)
      }
    })
    setActiveFilters(active)
  }, [values])

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => {
      const newSet = new Set(prev)
      if (newSet.has(groupId)) {
        newSet.delete(groupId)
      } else {
        newSet.add(groupId)
      }
      return newSet
    })
  }

  const handleFilterChange = (filterId: string, value: any) => {
    const newValues = { ...values, [filterId]: value }
    onChange(newValues)
  }

  const handleFilterReset = (filterId: string) => {
    const newValues = { ...values }
    delete newValues[filterId]
    onChange(newValues)
  }

  const handleGroupReset = (groupId: string) => {
    const group = groups.find(g => g.id === groupId)
    if (group) {
      const newValues = { ...values }
      group.filters.forEach(filter => {
        delete newValues[filter.id]
      })
      onChange(newValues)
    }
  }

  const getFilteredGroups = () => {
    if (!searchTerm) return groups
    
    return groups.map(group => ({
      ...group,
      filters: group.filters.filter(filter =>
        filter.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        filter.placeholder?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    })).filter(group => group.filters.length > 0)
  }

  const getActiveFiltersCount = () => {
    return activeFilters.size
  }

  const renderFilter = (filter: FilterOption) => {
    const value = values[filter.id] || filter.defaultValue

    switch (filter.type) {
      case 'text':
        return (
          <Input
            placeholder={filter.placeholder}
            value={value || ''}
            onChange={(e) => handleFilterChange(filter.id, e.target.value)}
            className="w-full"
          />
        )

      case 'select':
        return (
          <select
            value={value || ''}
            onChange={(e) => handleFilterChange(filter.id, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="">{filter.placeholder || 'Selecione...'}</option>
            {filter.options?.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )

      case 'multiselect':
        return (
          <div className="space-y-2">
            {filter.options?.map(option => (
              <label key={option.value} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={Array.isArray(value) ? value.includes(option.value) : false}
                  onChange={(e) => {
                    const currentValues = Array.isArray(value) ? value : []
                    const newValues = e.target.checked
                      ? [...currentValues, option.value]
                      : currentValues.filter(v => v !== option.value)
                    handleFilterChange(filter.id, newValues)
                  }}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </div>
        )

      case 'date':
        return (
          <Input
            type="date"
            value={value || ''}
            onChange={(e) => handleFilterChange(filter.id, e.target.value)}
            className="w-full"
          />
        )

      case 'daterange':
        return (
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="date"
              placeholder="De"
              value={value?.from || ''}
              onChange={(e) => handleFilterChange(filter.id, { ...value, from: e.target.value })}
            />
            <Input
              type="date"
              placeholder="Até"
              value={value?.to || ''}
              onChange={(e) => handleFilterChange(filter.id, { ...value, to: e.target.value })}
            />
          </div>
        )

      case 'number':
        return (
          <Input
            type="number"
            placeholder={filter.placeholder}
            value={value || ''}
            onChange={(e) => handleFilterChange(filter.id, parseFloat(e.target.value) || 0)}
            min={filter.min}
            max={filter.max}
            step={filter.step}
            className="w-full"
          />
        )

      case 'numberrange':
        return (
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              placeholder="Mín"
              value={value?.min || ''}
              onChange={(e) => handleFilterChange(filter.id, { ...value, min: parseFloat(e.target.value) || 0 })}
              min={filter.min}
              step={filter.step}
            />
            <Input
              type="number"
              placeholder="Máx"
              value={value?.max || ''}
              onChange={(e) => handleFilterChange(filter.id, { ...value, max: parseFloat(e.target.value) || 0 })}
              max={filter.max}
              step={filter.step}
            />
          </div>
        )

      case 'boolean':
        return (
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name={filter.id}
                checked={value === true}
                onChange={() => handleFilterChange(filter.id, true)}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
              />
              <span className="text-sm">Sim</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                name={filter.id}
                checked={value === false}
                onChange={() => handleFilterChange(filter.id, false)}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
              />
              <span className="text-sm">Não</span>
            </label>
          </div>
        )

      case 'tags':
        return (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {Array.isArray(value) && value.map((tag: string, index: number) => (
                <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                  <span>{tag}</span>
                  <button
                    onClick={() => {
                      const newTags = value.filter((_: string, i: number) => i !== index)
                      handleFilterChange(filter.id, newTags)
                    }}
                    className="ml-1 hover:text-red-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <Input
              placeholder="Adicionar tag..."
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  const newTag = e.currentTarget.value.trim()
                  if (newTag && (!Array.isArray(value) || !value.includes(newTag))) {
                    const currentTags = Array.isArray(value) ? value : []
                    handleFilterChange(filter.id, [...currentTags, newTag])
                    e.currentTarget.value = ''
                  }
                }
              }}
            />
          </div>
        )

      default:
        return null
    }
  }

  const filteredGroups = getFilteredGroups()

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <CardTitle className="text-lg">Filtros Avançados</CardTitle>
            {getActiveFiltersCount() > 0 && (
              <Badge variant="secondary">
                {getActiveFiltersCount()} ativo(s)
              </Badge>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {showReset && (
              <Button variant="outline" size="sm" onClick={onReset}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Limpar
              </Button>
            )}
            {showApply && (
              <Button size="sm" onClick={onApply}>
                <Check className="h-4 w-4 mr-2" />
                Aplicar
              </Button>
            )}
          </div>
        </div>

        {showSearch && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Buscar filtros..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        )}
      </CardHeader>

      <CardContent className="p-0">
        <div className="max-h-96 overflow-y-auto">
          {filteredGroups.map(group => (
            <div key={group.id} className="border-b border-gray-200 dark:border-gray-700 last:border-b-0">
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                onClick={() => group.collapsible !== false && toggleGroup(group.id)}
              >
                <div className="flex items-center space-x-2">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {group.label}
                  </h3>
                  {group.filters.some(f => activeFilters.has(f.id)) && (
                    <Badge variant="secondary" className="text-xs">
                      {group.filters.filter(f => activeFilters.has(f.id)).length}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  {group.filters.some(f => activeFilters.has(f.id)) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleGroupReset(group.id)
                      }}
                      className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                  {group.collapsible !== false && (
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      {expandedGroups.has(group.id) ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  )}
                </div>
              </div>

              {(group.collapsible === false || expandedGroups.has(group.id)) && (
                <div className="px-4 pb-4 space-y-4">
                  {group.filters.map(filter => (
                    <div key={filter.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {filter.label}
                          {filter.required && <span className="text-red-500 ml-1">*</span>}
                        </label>
                        {activeFilters.has(filter.id) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleFilterReset(filter.id)}
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                      {renderFilter(filter)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}


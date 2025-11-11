'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  MoreHorizontal, 
  Move, 
  Settings, 
  RefreshCw, 
  Maximize2, 
  Minimize2,
  X,
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Home,
  MessageSquare,
  Calendar,
  Target,
  Zap,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface WidgetConfig {
  id: string
  type: 'metric' | 'chart' | 'list' | 'table' | 'custom'
  title: string
  description?: string
  size: 'sm' | 'md' | 'lg' | 'xl'
  position: { x: number; y: number }
  data?: any
  refreshInterval?: number
  isCollapsible?: boolean
  isResizable?: boolean
  isDraggable?: boolean
  showHeader?: boolean
  showActions?: boolean
  customComponent?: React.ComponentType<any>
}

interface DashboardWidgetProps {
  config: WidgetConfig
  onUpdate: (config: WidgetConfig) => void
  onRemove: (id: string) => void
  onMove: (id: string, position: { x: number; y: number }) => void
  onResize: (id: string, size: 'sm' | 'md' | 'lg' | 'xl') => void
  isEditing?: boolean
  className?: string
}

const sizeClasses = {
  sm: 'col-span-1 row-span-1',
  md: 'col-span-2 row-span-1',
  lg: 'col-span-2 row-span-2',
  xl: 'col-span-3 row-span-2'
}

const getWidgetIcon = (type: string) => {
  switch (type) {
    case 'metric':
      return BarChart3
    case 'chart':
      return TrendingUp
    case 'list':
      return Users
    case 'table':
      return Activity
    case 'custom':
      return Zap
    default:
      return BarChart3
  }
}

const getWidgetColor = (type: string) => {
  switch (type) {
    case 'metric':
      return 'text-blue-600'
    case 'chart':
      return 'text-green-600'
    case 'list':
      return 'text-purple-600'
    case 'table':
      return 'text-orange-600'
    case 'custom':
      return 'text-pink-600'
    default:
      return 'text-gray-600'
  }
}

export function DashboardWidget({
  config,
  onUpdate,
  onRemove,
  onMove,
  onResize,
  isEditing = false,
  className
}: DashboardWidgetProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  
  const widgetRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<HTMLDivElement>(null)
  const resizeRef = useRef<HTMLDivElement>(null)

  const IconComponent = getWidgetIcon(config.type)
  const iconColor = getWidgetColor(config.type)

  // Auto-refresh functionality
  useEffect(() => {
    if (config.refreshInterval && config.refreshInterval > 0) {
      const interval = setInterval(() => {
        handleRefresh()
      }, config.refreshInterval * 1000)

      return () => clearInterval(interval)
    }
  }, [config.refreshInterval])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsRefreshing(false)
  }

  const handleCollapse = () => {
    setIsCollapsed(!isCollapsed)
  }

  const handleRemove = () => {
    onRemove(config.id)
  }

  const handleSizeChange = (newSize: 'sm' | 'md' | 'lg' | 'xl') => {
    onResize(config.id, newSize)
  }

  const handleDragStart = (e: React.DragEvent) => {
    if (!config.isDraggable || !isEditing) return
    
    setIsDragging(true)
    e.dataTransfer.setData('text/plain', config.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragEnd = () => {
    setIsDragging(false)
  }

  const handleResizeStart = (e: React.MouseEvent) => {
    if (!config.isResizable || !isEditing) return
    
    e.preventDefault()
    setIsResizing(true)
    
    const startX = e.clientX
    const startY = e.clientY
    const startSize = config.size

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startX
      const deltaY = e.clientY - startY
      
      // Determine new size based on movement
      let newSize = startSize
      if (Math.abs(deltaX) > 50 || Math.abs(deltaY) > 50) {
        if (deltaX > 0 && deltaY > 0) {
          newSize = 'xl'
        } else if (deltaX > 0 || deltaY > 0) {
          newSize = 'lg'
        } else if (deltaX < -50 || deltaY < -50) {
          newSize = 'sm'
        } else {
          newSize = 'md'
        }
      }
      
      if (newSize !== startSize) {
        handleSizeChange(newSize)
      }
    }

    const handleMouseUp = () => {
      setIsResizing(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const renderWidgetContent = () => {
    if (isCollapsed) return null

    switch (config.type) {
      case 'metric':
        return <MetricWidget data={config.data} />
      case 'chart':
        return <ChartWidget data={config.data} />
      case 'list':
        return <ListWidget data={config.data} />
      case 'table':
        return <TableWidget data={config.data} />
      case 'custom':
        return config.customComponent ? <config.customComponent data={config.data} /> : null
      default:
        return <div className="p-4 text-center text-gray-500">Widget não suportado</div>
    }
  }

  return (
    <Card
      ref={widgetRef}
      className={cn(
        "relative group transition-all duration-200",
        sizeClasses[config.size],
        isDragging && "opacity-50",
        isResizing && "ring-2 ring-primary",
        className
      )}
      draggable={config.isDraggable && isEditing}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {/* Header */}
      {config.showHeader !== false && (
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <IconComponent className={cn("h-4 w-4", iconColor)} />
              <div>
                <CardTitle className="text-sm font-medium">{config.title}</CardTitle>
                {config.description && (
                  <CardDescription className="text-xs">{config.description}</CardDescription>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-1">
              {/* Refresh Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <RefreshCw className={cn("h-3 w-3", isRefreshing && "animate-spin")} />
              </Button>

              {/* Collapse Button */}
              {config.isCollapsible && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCollapse}
                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {isCollapsed ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
                </Button>
              )}

              {/* Settings Button */}
              {config.showActions !== false && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSettings(!showSettings)}
                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Settings className="h-3 w-3" />
                </Button>
              )}

              {/* Remove Button */}
              {isEditing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRemove}
                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700"
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      )}

      {/* Content */}
      <CardContent className="p-4">
        {renderWidgetContent()}
      </CardContent>

      {/* Resize Handle */}
      {config.isResizable && isEditing && (
        <div
          ref={resizeRef}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity"
          onMouseDown={handleResizeStart}
        >
          <div className="w-full h-full border-r-2 border-b-2 border-gray-300 rounded-bl-lg" />
        </div>
      )}

      {/* Drag Handle */}
      {config.isDraggable && isEditing && (
        <div
          ref={dragRef}
          className="absolute top-0 left-0 w-full h-6 cursor-move opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
        >
          <Move className="h-3 w-3 text-gray-400" />
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-12 right-2 z-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-2 min-w-48">
          <div className="space-y-2">
            <div className="text-xs font-medium text-gray-700 dark:text-gray-300">Tamanho</div>
            <div className="flex space-x-1">
              {(['sm', 'md', 'lg', 'xl'] as const).map(size => (
                <Button
                  key={size}
                  variant={config.size === size ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleSizeChange(size)}
                  className="text-xs"
                >
                  {size.toUpperCase()}
                </Button>
              ))}
            </div>
            
            <div className="text-xs font-medium text-gray-700 dark:text-gray-300">Atualização</div>
            <select
              value={config.refreshInterval || 0}
              onChange={(e) => onUpdate({ ...config, refreshInterval: parseInt(e.target.value) })}
              className="w-full text-xs px-2 py-1 border border-gray-300 rounded"
            >
              <option value={0}>Manual</option>
              <option value={30}>30s</option>
              <option value={60}>1min</option>
              <option value={300}>5min</option>
              <option value={900}>15min</option>
            </select>
          </div>
        </div>
      )}
    </Card>
  )
}

// Widget Components
function MetricWidget({ data }: { data: any }) {
  return (
    <div className="space-y-2">
      <div className="text-2xl font-bold text-primary">
        {data?.value || '0'}
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-sm text-gray-500">
          {data?.label || 'Métrica'}
        </span>
        {data?.change && (
          <Badge variant={data.change > 0 ? 'default' : 'destructive'}>
            {data.change > 0 ? '+' : ''}{data.change}%
          </Badge>
        )}
      </div>
    </div>
  )
}

function ChartWidget({ data }: { data: any }) {
  return (
    <div className="h-32 flex items-center justify-center bg-gray-50 dark:bg-gray-800 rounded">
      <div className="text-center">
        <BarChart3 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-500">Gráfico</p>
      </div>
    </div>
  )
}

function ListWidget({ data }: { data: any }) {
  const items = data?.items || [
    { id: 1, name: 'Item 1', status: 'active' },
    { id: 2, name: 'Item 2', status: 'pending' },
    { id: 3, name: 'Item 3', status: 'completed' }
  ]

  return (
    <div className="space-y-2">
      {items.map((item: any) => (
        <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
          <span className="text-sm">{item.name}</span>
          <Badge variant="secondary" className="text-xs">
            {item.status}
          </Badge>
        </div>
      ))}
    </div>
  )
}

function TableWidget({ data }: { data: any }) {
  const columns = data?.columns || ['Nome', 'Status', 'Ação']
  const rows = data?.rows || [
    ['João Silva', 'Ativo', 'Ver'],
    ['Maria Santos', 'Pendente', 'Editar'],
    ['Carlos Costa', 'Inativo', 'Excluir']
  ]

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700">
            {columns.map((col: string, index: number) => (
              <th key={index} className="text-left py-2 font-medium text-gray-500">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row: string[], index: number) => (
            <tr key={index} className="border-b border-gray-100 dark:border-gray-800">
              {row.map((cell: string, cellIndex: number) => (
                <td key={cellIndex} className="py-2">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


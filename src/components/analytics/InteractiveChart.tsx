'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart, 
  LineChart,
  Activity,
  RefreshCw,
  Download,
  Maximize2,
  Minimize2,
  Filter,
  Calendar,
  Target,
  DollarSign,
  Users,
  MessageSquare
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ChartDataPoint {
  label: string
  value: number
  color?: string
  trend?: number
  metadata?: Record<string, any>
}

export interface InteractiveChartProps {
  title: string
  description?: string
  data: ChartDataPoint[]
  type: 'bar' | 'line' | 'pie' | 'area' | 'funnel'
  height?: number
  showTrend?: boolean
  showLegend?: boolean
  interactive?: boolean
  onDataPointClick?: (point: ChartDataPoint) => void
  onExport?: () => void
  className?: string
}

export function InteractiveChart({
  title,
  description,
  data,
  type,
  height = 300,
  showTrend = true,
  showLegend = true,
  interactive = true,
  onDataPointClick,
  onExport,
  className
}: InteractiveChartProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [selectedPoint, setSelectedPoint] = useState<ChartDataPoint | null>(null)
  const [hoveredPoint, setHoveredPoint] = useState<ChartDataPoint | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const normalizedValues = data.map(d => Number.isFinite(d.value) ? d.value : 0)
  const rawMaxValue = normalizedValues.length ? Math.max(...normalizedValues) : 0
  const maxValue = rawMaxValue > 0 ? rawMaxValue : 1
  const totalValue = normalizedValues.reduce((sum, value) => sum + value, 0)
  const safeTotalValue = totalValue > 0 ? totalValue : 1

  const getColor = (index: number, point?: ChartDataPoint) => {
    if (point?.color) return point.color
    
    const colors = [
      'bg-blue-500',
      'bg-green-500', 
      'bg-yellow-500',
      'bg-red-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-indigo-500',
      'bg-teal-500'
    ]
    return colors[index % colors.length]
  }

  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `${(value / 1000).toFixed(1)}k`
    return value.toString()
  }

  const renderBarChart = () => {
    return (
      <div className="space-y-2">
        {data.map((point, index) => {
          const percentage = ((Number.isFinite(point.value) ? point.value : 0) / maxValue) * 100
          const color = getColor(index, point)
          
          return (
            <div 
              key={point.label}
              className={cn(
                "group cursor-pointer transition-all duration-200",
                interactive && "hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg p-2 -m-2",
                selectedPoint?.label === point.label && "bg-blue-50 dark:bg-blue-900/20"
              )}
              onClick={() => {
                if (interactive) {
                  setSelectedPoint(selectedPoint?.label === point.label ? null : point)
                  onDataPointClick?.(point)
                }
              }}
              onMouseEnter={() => setHoveredPoint(point)}
              onMouseLeave={() => setHoveredPoint(null)}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <div className={cn("w-3 h-3 rounded-full", color)} />
                  <span className="text-sm font-medium">{point.label}</span>
                  {showTrend && point.trend && (
                    <Badge 
                      variant={point.trend > 0 ? "default" : "destructive"}
                      className="text-xs"
                    >
                      {point.trend > 0 ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {Math.abs(point.trend)}%
                    </Badge>
                  )}
                </div>
                <div className="text-sm font-medium">
                  {formatValue(Number.isFinite(point.value) ? point.value : 0)}
                </div>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className={cn(
                    "h-2 rounded-full transition-all duration-500",
                    color,
                    hoveredPoint?.label === point.label && "opacity-80"
                  )}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  const renderLineChart = () => {
    if (!data.length) {
      return (
        <div className="flex items-center justify-center h-40 text-sm text-gray-500">
          Sem dados suficientes para exibir o gráfico.
        </div>
      )
    }
    const denominator = data.length > 1 ? data.length - 1 : 1

    return (
      <div className="relative" style={{ height: `${height}px` }}>
        <svg 
          width="100%" 
          height="100%" 
          className="overflow-visible"
          viewBox={`0 0 400 ${height}`}
        >
          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e7eb" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Line path */}
          <path
            d={data.map((point, index) => {
              const safeValue = Number.isFinite(point.value) ? point.value : 0
              const x = (index / denominator) * 400
              const y = height - (safeValue / maxValue) * height
              return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
            }).join(' ')}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
            className="cursor-pointer hover:stroke-blue-600"
          />
          
          {/* Data points */}
          {data.map((point, index) => {
            const safeValue = Number.isFinite(point.value) ? point.value : 0
            const x = (index / denominator) * 400
            const y = height - (safeValue / maxValue) * height
            
            return (
              <circle
                key={point.label}
                cx={x}
                cy={y}
                r="4"
                fill="#3b82f6"
                className="cursor-pointer hover:r-6 transition-all"
                onClick={() => {
                  if (interactive) {
                    setSelectedPoint(selectedPoint?.label === point.label ? null : point)
                    onDataPointClick?.(point)
                  }
                }}
              />
            )
          })}
        </svg>
        
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500">
          <span>{formatValue(maxValue)}</span>
          <span>{formatValue(maxValue / 2)}</span>
          <span>0</span>
        </div>
      </div>
    )
  }

  const renderPieChart = () => {
    let cumulativePercentage = 0
    
    return (
      <div className="flex items-center space-x-6">
        <div className="relative" style={{ width: `${height}px`, height: `${height}px` }}>
          <svg width="100%" height="100%" viewBox="0 0 100 100" className="transform -rotate-90">
            {data.map((point, index) => {
              const safeValue = Number.isFinite(point.value) ? point.value : 0
              const percentage = (safeValue / safeTotalValue) * 100
              const startAngle = cumulativePercentage * 3.6
              const endAngle = (cumulativePercentage + percentage) * 3.6
              
              const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180)
              const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180)
              const x2 = 50 + 40 * Math.cos((endAngle * Math.PI) / 180)
              const y2 = 50 + 40 * Math.sin((endAngle * Math.PI) / 180)
              
              const largeArcFlag = percentage > 50 ? 1 : 0
              const pathData = [
                `M 50 50`,
                `L ${x1} ${y1}`,
                `A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                'Z'
              ].join(' ')
              
              cumulativePercentage += percentage
              
              return (
                <path
                  key={point.label}
                  d={pathData}
                  fill={point.color || `hsl(${index * 45}, 70%, 50%)`}
                  className="cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => {
                    if (interactive) {
                      setSelectedPoint(selectedPoint?.label === point.label ? null : point)
                      onDataPointClick?.(point)
                    }
                  }}
                />
              )
            })}
          </svg>
        </div>
        
        {showLegend && (
          <div className="space-y-2">
            {data.map((point, index) => {
              const safeValue = Number.isFinite(point.value) ? point.value : 0
              const percentage = (safeValue / safeTotalValue) * 100
              const color = getColor(index, point)
              
              return (
                <div 
                  key={point.label}
                  className={cn(
                    "flex items-center space-x-2 cursor-pointer transition-colors",
                    selectedPoint?.label === point.label && "bg-blue-50 dark:bg-blue-900/20 rounded p-1"
                  )}
                  onClick={() => {
                    if (interactive) {
                      setSelectedPoint(selectedPoint?.label === point.label ? null : point)
                      onDataPointClick?.(point)
                    }
                  }}
                >
                  <div className={cn("w-3 h-3 rounded-full", color)} />
                  <span className="text-sm">{point.label}</span>
                  <span className="text-sm font-medium">{percentage.toFixed(1)}%</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  const renderFunnelChart = () => {
    return (
      <div className="space-y-4">
        {data.map((point, index) => {
          const safeValue = Number.isFinite(point.value) ? point.value : 0
          const percentage = (safeValue / maxValue) * 100
          const color = getColor(index, point)
          
          return (
            <div 
              key={point.label}
              className={cn(
                "group cursor-pointer transition-all duration-200",
                interactive && "hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg p-2 -m-2",
                selectedPoint?.label === point.label && "bg-blue-50 dark:bg-blue-900/20"
              )}
              onClick={() => {
                if (interactive) {
                  setSelectedPoint(selectedPoint?.label === point.label ? null : point)
                  onDataPointClick?.(point)
                }
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">{point.label}</span>
                <div className="text-sm font-medium">{formatValue(safeValue)}</div>
              </div>
              <div className="relative">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-lg h-6">
                  <div 
                    className={cn(
                      "h-6 rounded-lg transition-all duration-500 flex items-center justify-end pr-2",
                      color
                    )}
                    style={{ width: `${percentage}%` }}
                  >
                    <span className="text-white text-xs font-medium">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return renderBarChart()
      case 'line':
        return renderLineChart()
      case 'pie':
        return renderPieChart()
      case 'funnel':
        return renderFunnelChart()
      default:
        return renderBarChart()
    }
  }

  return (
    <Card className={cn("transition-all duration-300", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            {description && (
              <CardDescription>{description}</CardDescription>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {onExport && (
              <Button variant="ghost" size="sm" onClick={onExport}>
                <Download className="h-4 w-4" />
              </Button>
            )}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className={cn(
        "transition-all duration-300",
        isExpanded && "max-h-none"
      )}>
        {renderChart()}
        
        {/* Selected Point Details */}
        {selectedPoint && (
          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
              {selectedPoint.label}
            </h4>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              {formatValue(selectedPoint.value)}
            </div>
            {selectedPoint.metadata && (
              <div className="mt-2 text-sm text-blue-700 dark:text-blue-200">
                {Object.entries(selectedPoint.metadata).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="capitalize">{key}:</span>
                    <span>{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

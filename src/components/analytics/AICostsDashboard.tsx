/**
 * Componente: AICostsDashboard
 * Dashboard de custos de IA com controle de limites
 */

'use client'

import { useAICostsAnalytics } from '@/hooks/use-ads-analytics'
import { 
  Bot, 
  DollarSign, 
  TrendingUp, 
  AlertCircle,
  RefreshCw,
  BarChart3
} from 'lucide-react'

interface AICostsDashboardProps {
  organizationId?: string
}

export default function AICostsDashboard({ organizationId }: AICostsDashboardProps) {
  const { analytics, loading, error, refreshAnalytics } = useAICostsAnalytics(organizationId)

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
        <span className="ml-2 text-gray-600">Carregando custos de IA...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">Erro ao carregar custos: {error}</p>
      </div>
    )
  }

  if (!analytics) return null

  const dailyPercent = analytics.limits.daily_used_percent
  const monthlyPercent = analytics.limits.monthly_used_percent

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-purple-500" />
          <h2 className="text-2xl font-bold text-gray-900">Custos de IA</h2>
        </div>
        <button
          onClick={refreshAnalytics}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <RefreshCw className="w-4 h-4" />
          Atualizar
        </button>
      </div>

      {/* Alertas */}
      {(dailyPercent > 80 || monthlyPercent > 80) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-yellow-900">Atenção: Limite de IA próximo!</p>
            <p className="text-sm text-yellow-700 mt-1">
              {dailyPercent > 80 && `Você já usou ${dailyPercent.toFixed(1)}% do limite diário. `}
              {monthlyPercent > 80 && `Você já usou ${monthlyPercent.toFixed(1)}% do limite mensal.`}
            </p>
          </div>
        </div>
      )}

      {/* KPIs Hoje */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Custo Hoje */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Custo Hoje</span>
            <DollarSign className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            ${analytics.today.total_cost.toFixed(2)}
          </p>
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-600">Limite diário</span>
              <span className="text-gray-900">${analytics.limits.daily_limit}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all ${
                  dailyPercent > 90 ? 'bg-red-500' : dailyPercent > 70 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(dailyPercent, 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">{dailyPercent.toFixed(1)}% usado</p>
          </div>
        </div>

        {/* Requests Hoje */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Requests Hoje</span>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{analytics.today.total_requests}</p>
          <p className="text-xs text-gray-500 mt-1">
            Média: ${analytics.today.average_cost.toFixed(4)}/request
          </p>
        </div>

        {/* Custo Mês */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Custo Mês</span>
            <DollarSign className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            ${analytics.month.total_cost.toFixed(2)}
          </p>
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-600">Limite mensal</span>
              <span className="text-gray-900">${analytics.limits.monthly_limit}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all ${
                  monthlyPercent > 90 ? 'bg-red-500' : monthlyPercent > 70 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(monthlyPercent, 100)}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">{monthlyPercent.toFixed(1)}% usado</p>
          </div>
        </div>
      </div>

      {/* Por Operação (Hoje) */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Custos por Operação (Hoje)</h3>
        </div>
        <div className="p-6">
          <div className="space-y-3">
            {Object.entries(analytics.today.by_operation).map(([operation, stats]) => (
              <div key={operation} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900 capitalize">{operation.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-500">{stats.requests} requests</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">${stats.cost.toFixed(3)}</p>
                  <p className="text-xs text-gray-500">${(stats.cost / stats.requests).toFixed(4)}/req</p>
                </div>
              </div>
            ))}
          </div>

          {Object.keys(analytics.today.by_operation).length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">Nenhuma operação de IA hoje</p>
            </div>
          )}
        </div>
      </div>

      {/* Histórico do Mês */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Histórico do Mês</h3>
        </div>
        <div className="p-6">
          {/* Gráfico simples de barras */}
          <div className="space-y-2">
            {analytics.month.by_day.map((day) => {
              const maxCost = Math.max(...analytics.month.by_day.map(d => d.cost))
              const widthPercent = maxCost > 0 ? (day.cost / maxCost) * 100 : 0

              return (
                <div key={day.date} className="flex items-center gap-3">
                  <span className="text-xs text-gray-600 w-20 flex-shrink-0">
                    {new Date(day.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                  </span>
                  <div className="flex-1 flex items-center gap-2">
                    <div className="flex-1 bg-gray-100 rounded-full h-6 relative overflow-hidden">
                      <div 
                        className="bg-purple-500 h-full rounded-full transition-all"
                        style={{ width: `${widthPercent}%` }}
                      />
                      <span className="absolute inset-0 flex items-center justify-start px-2 text-xs font-medium text-gray-900">
                        ${day.cost.toFixed(2)}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 w-16 text-right">
                      {day.requests} req
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {analytics.month.by_day.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">Nenhum dado disponível</p>
            </div>
          )}
        </div>
      </div>

      {/* Por Operação (Mês) */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Custos por Operação (Mês)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Operação
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Requests
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Custo Total
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Custo/Request
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  % do Total
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Object.entries(analytics.month.by_operation).map(([operation, stats]) => (
                <tr key={operation} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-medium text-gray-900 capitalize">
                      {operation.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    {stats.requests}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-gray-900">
                    ${stats.cost.toFixed(3)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-600">
                    ${(stats.cost / stats.requests).toFixed(4)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-600">
                    {((stats.cost / analytics.month.total_cost) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}


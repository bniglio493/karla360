/**
 * Componente: AdsDashboard
 * Dashboard de analytics de campanhas de ADS
 */

'use client'

import { useAdsAnalytics } from '@/hooks/use-ads-analytics'
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Target, 
  Percent,
  BarChart3,
  RefreshCw
} from 'lucide-react'

interface AdsDashboardProps {
  organizationId?: string
}

export default function AdsDashboard({ organizationId }: AdsDashboardProps) {
  const { campaigns, summary, loading, error, refreshAnalytics } = useAdsAnalytics(organizationId)

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
        <span className="ml-2 text-gray-600">Carregando analytics...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">Erro ao carregar analytics: {error}</p>
      </div>
    )
  }

  if (!summary) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard de Campanhas</h2>
        <button
          onClick={refreshAnalytics}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <RefreshCw className="w-4 h-4" />
          Atualizar
        </button>
      </div>

      {/* KPIs Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Investido */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Total Investido</span>
            <DollarSign className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.total_spend)}
          </p>
          <p className="text-xs text-gray-500 mt-1">{summary.total_campaigns} campanhas ativas</p>
        </div>

        {/* Total de Leads */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Total de Leads</span>
            <Users className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{summary.total_leads}</p>
          <p className="text-xs text-gray-500 mt-1">
            {summary.total_qualified_leads} qualificados ({Math.round((summary.total_qualified_leads / (summary.total_leads || 1)) * 100)}%)
          </p>
        </div>

        {/* CPL Médio */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">CPL Médio</span>
            <Target className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.average_cpl)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Qualificado: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(summary.average_cpl_qualified)}
          </p>
        </div>

        {/* ROI Médio */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">ROI Médio</span>
            <TrendingUp className="w-5 h-5 text-yellow-500" />
          </div>
          <p className={`text-2xl font-bold ${summary.average_roi > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {summary.average_roi > 0 ? '+' : ''}{Math.round(summary.average_roi * 100)}%
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Canal destaque: {summary.best_performing_channel}
          </p>
        </div>
      </div>

      {/* Tabela de Campanhas */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Campanhas Detalhadas</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Campanha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Plataforma
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Impressões
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  CTR
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Leads
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Qualificação
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Investido
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  CPL
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ROI
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{campaign.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full capitalize">
                      {campaign.platform}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      campaign.status === 'active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {campaign.status === 'active' ? 'Ativa' : 'Pausada'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    {campaign.impressions.toLocaleString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    {campaign.ctr}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm text-gray-900">{campaign.leads_count}</div>
                    <div className="text-xs text-gray-500">{campaign.qualified_leads_count} qualif.</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Percent className="w-3 h-3 text-gray-400" />
                      <span className="text-sm text-gray-900">{campaign.qualification_rate}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(campaign.spend)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm text-gray-900">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(campaign.cost_per_lead)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(campaign.cost_per_qualified_lead)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span className={`text-sm font-semibold ${
                      campaign.roi > 1 
                        ? 'text-green-600' 
                        : campaign.roi > 0 
                        ? 'text-yellow-600' 
                        : 'text-red-600'
                    }`}>
                      {campaign.roi > 0 ? '+' : ''}{Math.round(campaign.roi * 100)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {campaigns.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Nenhuma campanha encontrada</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


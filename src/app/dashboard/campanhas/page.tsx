/**
 * Página: Dashboard de Analytics
 * Visualização completa de campanhas de ADS e custos de IA
 */

'use client'

import { useState } from 'react'
import AdsDashboard from '@/components/analytics/AdsDashboard'
import AICostsDashboard from '@/components/analytics/AICostsDashboard'
import { BarChart3, Bot } from 'lucide-react'

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState<'ads' | 'ai-costs'>('ads')

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Tabs */}
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('ads')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'ads'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              Campanhas de ADS
            </button>
            <button
              onClick={() => setActiveTab('ai-costs')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'ai-costs'
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Bot className="w-5 h-5" />
              Custos de IA
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'ads' && <AdsDashboard />}
        {activeTab === 'ai-costs' && <AICostsDashboard />}
      </div>
    </div>
  )
}

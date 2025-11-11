/**
 * Componente: LeadCardWithSummary
 * Card de lead com resumo IA, canal preferencial e dados extraídos
 */

'use client'

import { useState } from 'react'
import { EnrichedLead } from '@/hooks/use-lead-enrichment'
import { 
  Bot, 
  MessageCircle, 
  Mail, 
  Phone, 
  Instagram, 
  Facebook,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Clock,
  ThumbsUp,
  ThumbsDown,
  Minus
} from 'lucide-react'

interface LeadCardWithSummaryProps {
  lead: EnrichedLead
  onRegenerateSummary?: (leadId: string) => void
  onUpdateChannel?: (leadId: string, channel: string) => void
  onClick?: (leadId: string) => void
}

export default function LeadCardWithSummary({
  lead,
  onRegenerateSummary,
  onUpdateChannel,
  onClick
}: LeadCardWithSummaryProps) {
  const [regenerating, setRegenerating] = useState(false)

  // Ícone do canal
  const getChannelIcon = (channel: string | null) => {
    switch (channel) {
      case 'whatsapp': return <MessageCircle className="w-4 h-4 text-green-500" />
      case 'email': return <Mail className="w-4 h-4 text-blue-500" />
      case 'phone': return <Phone className="w-4 h-4 text-gray-500" />
      case 'instagram': return <Instagram className="w-4 h-4 text-pink-500" />
      case 'messenger': return <Facebook className="w-4 h-4 text-blue-600" />
      default: return <MessageCircle className="w-4 h-4 text-gray-400" />
    }
  }

  // Badge de confiança
  const getConfidenceBadge = (confidence: number | null) => {
    if (!confidence) return null
    
    if (confidence >= 0.9) {
      return <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Alta</span>
    } else if (confidence >= 0.7) {
      return <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">Média</span>
    } else {
      return <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">Baixa</span>
    }
  }

  // Ícone de sentimento
  const getSentimentIcon = (sentiment: string | null) => {
    switch (sentiment) {
      case 'positive': return <ThumbsUp className="w-4 h-4 text-green-500" />
      case 'negative': return <ThumbsDown className="w-4 h-4 text-red-500" />
      case 'neutral': return <Minus className="w-4 h-4 text-gray-500" />
      default: return null
    }
  }

  // Badge de urgência
  const getUrgencyBadge = (urgency: string | null) => {
    switch (urgency) {
      case 'high':
        return <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full flex items-center gap-1">
          <AlertCircle className="w-3 h-3" /> Urgente
        </span>
      case 'medium':
        return <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full flex items-center gap-1">
          <Clock className="w-3 h-3" /> Moderado
        </span>
      case 'low':
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-full flex items-center gap-1">
          <Clock className="w-3 h-3" /> Baixo
        </span>
      default: return null
    }
  }

  const handleRegenerate = async () => {
    if (!onRegenerateSummary) return
    setRegenerating(true)
    await onRegenerateSummary(lead.id)
    setRegenerating(false)
  }

  return (
    <div 
      className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => onClick?.(lead.id)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">
            {lead.full_name || 'Lead sem nome'}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            {lead.phone_whatsapp && (
              <span className="text-sm text-gray-600">{lead.phone_whatsapp}</span>
            )}
            {lead.email && (
              <span className="text-sm text-gray-600">{lead.email}</span>
            )}
          </div>
        </div>
        
        {/* Canal Preferencial */}
        {lead.preferred_contact_channel && (
          <div className="flex items-center gap-1 px-2 py-1 bg-gray-50 rounded-md">
            {getChannelIcon(lead.preferred_contact_channel)}
            <span className="text-xs text-gray-700 capitalize">
              {lead.preferred_contact_channel}
            </span>
          </div>
        )}
      </div>

      {/* Resumo IA */}
      {lead.conversation_summary ? (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-purple-500" />
              <span className="text-xs font-medium text-gray-700">Resumo IA</span>
              {getConfidenceBadge(lead.conversation_summary_confidence)}
            </div>
            
            {onRegenerateSummary && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleRegenerate()
                }}
                disabled={regenerating}
                className="text-xs text-gray-500 hover:text-purple-600 flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${regenerating ? 'animate-spin' : ''}`} />
                {regenerating ? 'Regenerando...' : 'Regenerar'}
              </button>
            )}
          </div>
          
          <p className="text-sm text-gray-700 line-clamp-3 bg-gray-50 p-2 rounded">
            {lead.conversation_summary}
          </p>
          
          <div className="flex items-center gap-1 mt-1">
            <span className="text-xs text-gray-500">
              Método: {lead.conversation_summary_method || 'N/A'}
            </span>
          </div>
        </div>
      ) : (
        <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-600" />
            <span className="text-xs text-yellow-700">Resumo IA em processamento...</span>
          </div>
        </div>
      )}

      {/* Dados Extraídos */}
      {(lead.extracted_budget || lead.extracted_urgency || lead.extracted_sentiment || (lead.extracted_interest_areas && lead.extracted_interest_areas.length > 0)) && (
        <div className="grid grid-cols-2 gap-2 mb-3">
          {/* Orçamento */}
          {lead.extracted_budget && (
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
              <DollarSign className="w-4 h-4 text-green-600" />
              <div className="flex flex-col">
                <span className="text-xs text-gray-600">Orçamento</span>
                <span className="text-sm font-semibold text-green-700">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(lead.extracted_budget)}
                </span>
              </div>
            </div>
          )}

          {/* Urgência */}
          {lead.extracted_urgency && (
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              {getUrgencyBadge(lead.extracted_urgency)}
            </div>
          )}

          {/* Sentimento */}
          {lead.extracted_sentiment && (
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              {getSentimentIcon(lead.extracted_sentiment)}
              <span className="text-xs text-gray-700 capitalize">
                {lead.extracted_sentiment}
              </span>
            </div>
          )}

          {/* Áreas de Interesse */}
          {lead.extracted_interest_areas && lead.extracted_interest_areas.length > 0 && (
            <div className="col-span-2 flex flex-wrap gap-1">
              {lead.extracted_interest_areas.slice(0, 3).map((area, idx) => (
                <span key={idx} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                  {area}
                </span>
              ))}
              {lead.extracted_interest_areas.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  +{lead.extracted_interest_areas.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Campanha */}
      {lead.campaign_name && (
        <div className="flex items-center gap-2 p-2 bg-purple-50 rounded mb-3">
          <TrendingUp className="w-4 h-4 text-purple-600" />
          <div className="flex flex-col">
            <span className="text-xs text-gray-600">Campanha</span>
            <span className="text-sm font-medium text-purple-700">{lead.campaign_name}</span>
          </div>
        </div>
      )}

      {/* UTMs */}
      {(lead.utm_source || lead.utm_medium || lead.utm_campaign) && (
        <div className="flex flex-wrap gap-1">
          {lead.utm_source && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
              {lead.utm_source}
            </span>
          )}
          {lead.utm_medium && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
              {lead.utm_medium}
            </span>
          )}
          {lead.utm_campaign && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
              {lead.utm_campaign}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
        <span>Criado: {new Date(lead.created_at).toLocaleDateString('pt-BR')}</span>
        {lead.last_interaction && (
          <span>Última interação: {new Date(lead.last_interaction).toLocaleDateString('pt-BR')}</span>
        )}
      </div>
    </div>
  )
}


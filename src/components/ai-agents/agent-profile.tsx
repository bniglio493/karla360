'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bot, Edit, Check, X } from 'lucide-react'
import { AIAgent, AgentCommunicationStyle } from '@/types/ai-agent'

interface AgentProfileProps {
  agent: AIAgent
  setAgent: (agent: AIAgent) => void
  isEditing: boolean
}

const communicationStyles: { value: AgentCommunicationStyle; label: string }[] = [
  { value: 'FORMAL', label: 'FORMAL' },
  { value: 'NORMAL', label: 'NORMAL' },
  { value: 'DESCONTRAIDA', label: 'DESCONTRAÍDA' },
]

const aiModels = [
  'GPT-5 Mini',
  'GPT-4',
  'GPT-3.5 Turbo',
  'Claude 3',
  'Gemini Pro',
]

export function AgentProfile({ agent, setAgent, isEditing }: AgentProfileProps) {
  const [isEditingAvatar, setIsEditingAvatar] = useState(false)
  const [isEditingModel, setIsEditingModel] = useState(false)

  const handleInputChange = (field: keyof AIAgent, value: any) => {
    setAgent({
      ...agent,
      [field]: value,
    })
  }

  const handleCommunicationStyleChange = (style: AgentCommunicationStyle) => {
    handleInputChange('communication_style', style)
  }

  return (
    <div className="space-y-6">
      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle>Informações pessoais</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar and Basic Info */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                {agent.avatar_url ? (
                  <img
                    src={agent.avatar_url}
                    alt={agent.name}
                    className="h-20 w-20 rounded-full object-cover"
                  />
                ) : (
                  <Bot className="h-10 w-10 text-white" />
                )}
              </div>
              {isEditing && (
                <button
                  onClick={() => setIsEditingAvatar(true)}
                  className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-green-500 flex items-center justify-center hover:bg-green-600 transition-colors"
                >
                  <Edit className="h-3 w-3 text-white" />
                </button>
              )}
            </div>
            <div className="flex-1">
              <div className="space-y-2">
                <div>
                  <Label htmlFor="name">Nome do agente</Label>
                  <Input
                    id="name"
                    value={agent.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    disabled={!isEditing}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="role">Função</Label>
                  <Input
                    id="role"
                    value={agent.role || ''}
                    onChange={(e) => handleInputChange('role', e.target.value)}
                    disabled={!isEditing}
                    placeholder="Ex: Vendedor em Garden Manhattan"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* AI Model Selection */}
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Label>Modelo de IA</Label>
              {isEditing && !isEditingModel ? (
                <div className="mt-1">
                  <Button
                    variant="outline"
                    onClick={() => setIsEditingModel(true)}
                    className="justify-between w-full"
                  >
                    <span>{agent.ai_model || 'Modelo não definido'}</span>
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              ) : isEditing && isEditingModel ? (
                <div className="mt-1 space-y-2">
                  <select
                    value={agent.ai_model || ''}
                    onChange={(e) => handleInputChange('ai_model', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {aiModels.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => setIsEditingModel(false)}
                      className="flex items-center space-x-1"
                    >
                      <Check className="h-3 w-3" />
                      <span>Confirmar</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsEditingModel(false)}
                      className="flex items-center space-x-1"
                    >
                      <X className="h-3 w-3" />
                      <span>Cancelar</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-1">
                  <Badge variant="outline" className="text-sm">
                    {agent.ai_model || 'Modelo não definido'}
                  </Badge>
                </div>
              )}
            </div>
          </div>

          {/* Communication Style */}
          <div>
            <Label>Comunicação</Label>
            <div className="mt-2 flex space-x-2">
              {communicationStyles.map((style) => (
                <Button
                  key={style.value}
                  variant={agent.communication_style === style.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => isEditing && handleCommunicationStyleChange(style.value)}
                  disabled={!isEditing}
                  className="flex-1"
                >
                  {style.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Behavior Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Comportamento</CardTitle>
          <CardDescription>
            Configure como o agente se comporta durante as conversas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Identity */}
          <div>
            <Label htmlFor="identity">Identidade</Label>
            <Textarea
              id="identity"
              value={agent.identity || ''}
              onChange={(e) => handleInputChange('identity', e.target.value)}
              disabled={!isEditing}
              placeholder="Ex: Você é Zaia, assistente da proprietária Karla do Garden 509 - Manhattan."
              className="mt-1 min-h-[100px]"
            />
            <div className="mt-1 text-right text-sm text-gray-500">
              {(agent.identity || '').length}/3000
            </div>
          </div>

          {/* Opening Message */}
          <div>
            <Label htmlFor="opening_message">Abertura congruente</Label>
            <Textarea
              id="opening_message"
              value={agent.opening_message || ''}
              onChange={(e) => handleInputChange('opening_message', e.target.value)}
              disabled={!isEditing}
              placeholder="Ex: Oi, tudo bem? 👋 Eu sou a Zaia, assistente da Karla..."
              className="mt-1 min-h-[100px]"
            />
            <div className="mt-1 text-right text-sm text-gray-500">
              {(agent.opening_message || '').length}/1000
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

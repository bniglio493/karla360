'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Headphones, ShoppingCart, User, Home } from 'lucide-react'
import { AIAgent, AgentPurpose } from '@/types/ai-agent'

interface AgentWorkProps {
  agent: AIAgent
  setAgent: (agent: AIAgent) => void
  isEditing: boolean
}

const purposes: { value: AgentPurpose; label: string; description: string; icon: any }[] = [
  {
    value: 'SUPORTE',
    label: 'Suporte',
    description: 'Use essa opção sempre que o objetivo do seu agente for prestar suporte.',
    icon: Headphones,
  },
  {
    value: 'VENDAS',
    label: 'Vendas',
    description: 'Use sempre que quiser criar um agente no setor de vendas.',
    icon: ShoppingCart,
  },
  {
    value: 'USO_PESSOAL',
    label: 'Uso pessoal',
    description: 'Escolha esta opção caso queira um agente para uso pessoal.',
    icon: User,
  },
]

export function AgentWork({ agent, setAgent, isEditing }: AgentWorkProps) {
  const handleInputChange = (field: keyof AIAgent, value: any) => {
    setAgent({
      ...agent,
      [field]: value,
    })
  }

  const handlePurposeChange = (purpose: AgentPurpose) => {
    if (isEditing) {
      handleInputChange('purpose', purpose)
    }
  }

  return (
    <div className="space-y-6">
      {/* Work Information */}
      <Card>
        <CardHeader>
          <CardTitle>Informações sobre trabalho</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Purpose Selection */}
          <div>
            <Label className="text-base font-medium">Finalidade:</Label>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
              {purposes.map((purpose) => {
                const Icon = purpose.icon
                const isSelected = agent.purpose === purpose.value
                return (
                  <Card
                    key={purpose.value}
                    className={`cursor-pointer transition-all ${
                      isSelected
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'hover:shadow-md'
                    } ${!isEditing ? 'cursor-not-allowed opacity-50' : ''}`}
                    onClick={() => handlePurposeChange(purpose.value)}
                  >
                    <CardContent className="p-4 text-center">
                      <div className="flex flex-col items-center space-y-3">
                        <div
                          className={`p-3 rounded-full ${
                            isSelected ? 'bg-primary text-primary-foreground' : 'bg-gray-100'
                          }`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-medium text-sm">{purpose.label}</h3>
                          <p className="text-xs text-gray-500 mt-1">
                            {purpose.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Product Information */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="product_name">Vende o produto:</Label>
              <Input
                id="product_name"
                value={agent.product_name || ''}
                onChange={(e) => handleInputChange('product_name', e.target.value)}
                disabled={!isEditing}
                placeholder="Ex: Garden Manhattan"
                className="mt-1"
              />
              <div className="mt-1 text-right text-sm text-gray-500">
                {(agent.product_name || '').length}/50
              </div>
            </div>

            <div>
              <Label htmlFor="official_website">Site oficial: (opcional)</Label>
              <Input
                id="official_website"
                type="url"
                value={agent.official_website || ''}
                onChange={(e) => handleInputChange('official_website', e.target.value)}
                disabled={!isEditing}
                placeholder="https://exemplo.com"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="product_description">
                Descreva um pouco sobre {agent.product_name || 'seu produto'}:
              </Label>
              <div className="mt-1 relative">
                <Textarea
                  id="product_description"
                  value={agent.product_description || ''}
                  onChange={(e) => handleInputChange('product_description', e.target.value)}
                  disabled={!isEditing}
                  placeholder="Descreva o produto ou serviço que o agente vende..."
                  className="min-h-[120px] resize-none"
                />
                <div className="absolute bottom-2 right-2 flex items-center space-x-1 text-sm text-gray-500">
                  <Home className="h-4 w-4" />
                  <span>{(agent.product_description || '').length}/500</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Summary */}
      {agent.product_name && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Home className="h-5 w-5" />
              <span>Resumo do Produto</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Produto</span>
                <Badge variant="outline">{agent.product_name}</Badge>
              </div>
              
              {agent.official_website && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Website</span>
                  <a
                    href={agent.official_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    {agent.official_website}
                  </a>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Finalidade</span>
                <Badge
                  variant={
                    agent.purpose === 'VENDAS'
                      ? 'default'
                      : agent.purpose === 'SUPORTE'
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {purposes.find(p => p.value === agent.purpose)?.label}
                </Badge>
              </div>

              {agent.product_description && (
                <div>
                  <span className="text-sm font-medium text-gray-500 block mb-2">Descrição</span>
                  <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-3 rounded-md">
                    {agent.product_description}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft,
  Bot, 
  User, 
  Building,
  Headphones,
  ShoppingCart,
  Save,
  Check
} from 'lucide-react'
import { AIAgent, AgentPurpose, AgentCommunicationStyle } from '@/types/ai-agent'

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

const communicationStyles: { value: AgentCommunicationStyle; label: string }[] = [
  { value: 'FORMAL', label: 'FORMAL' },
  { value: 'NORMAL', label: 'NORMAL' },
  { value: 'DESCONTRAIDA', label: 'DESCONTRAÍDA' },
]


export default function NovoAgentePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [agent, setAgent] = useState<Partial<AIAgent>>({
    name: '',
    role: '',
    ai_model: null, // Será definido pelo admin
    purpose: 'VENDAS',
    communication_style: 'NORMAL',
    use_emojis: true,
    sign_responses: false,
    restrict_topics: true,
    split_responses: true,
    allow_reminders: true,
    smart_training_search: true,
    timezone: 'America/Sao_Paulo',
    response_time: 5,
    is_active: true,
  })
  const supabase = createClient()

  const handleInputChange = (field: keyof AIAgent, value: any) => {
    setAgent({
      ...agent,
      [field]: value,
    })
  }

  const handleSave = async () => {
    if (!agent.name) {
      alert('Nome do agente é obrigatório')
      return
    }

    setLoading(true)
    try {
      if (!supabase) {
        alert('Erro de conexão com o banco de dados')
        return
      }
      
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        alert('Usuário não está logado. Faça login novamente.')
        return
      }

      const userId = session.user.id
      console.log('User ID:', userId)

      // First, check if user already has an organization
      let organizationId = null
      
      // Check if user has an organization in user_metadata
      if (session.user.user_metadata?.organization_id) {
        organizationId = session.user.user_metadata.organization_id
        console.log('Organization ID from metadata:', organizationId)
      } else {
        // Try to find existing organization by user
        console.log('Buscando organização existente...')
        const { data: existingOrgs, error: findError } = await supabase
          .from('organizations')
          .select('id, name')
          .eq('created_by', userId)
          .limit(1)

        if (findError) {
          console.error('Erro ao buscar organização existente:', findError)
          alert(`Erro ao buscar organização: ${findError.message}`)
          return
        } else if (existingOrgs && existingOrgs.length > 0) {
          organizationId = existingOrgs[0].id
          console.log('Organização encontrada:', existingOrgs[0])
        } else {
          // Create a new organization only if none exists
          console.log('Criando nova organização...')
          
          const orgName = `${session.user.email?.split('@')[0] || 'User'}'s Organization`
          
          // Generate a truly unique slug using crypto
          const timestamp = Date.now()
          const randomPart = Math.random().toString(36).substr(2, 9)
          const orgSlug = `org-${userId.slice(0, 8)}-${timestamp}-${randomPart}`
          
          console.log('Dados da organização:', { name: orgName, slug: orgSlug, created_by: userId })
          
          try {
            const { data: newOrg, error: orgError } = await supabase
              .from('organizations')
              .insert({
                name: orgName,
                slug: orgSlug,
                created_by: userId,
                updated_by: userId,
              })
              .select()
              .single()

            if (orgError) {
              console.error('Erro ao criar organização:', orgError)
              console.error('Detalhes do erro:', {
                code: orgError.code,
                message: orgError.message,
                details: orgError.details,
                hint: orgError.hint
              })
              
              // Se der erro de slug duplicado, tenta novamente com slug diferente
              if (orgError.code === '23505' && orgError.message.includes('slug')) {
                console.log('Slug duplicado, tentando novamente...')
                const newSlug = `org-${userId.slice(0, 8)}-${timestamp}-${Math.random().toString(36).substr(2, 9)}`
                
                const { data: retryOrg, error: retryError } = await supabase
                  .from('organizations')
                  .insert({
                    name: orgName,
                    slug: newSlug,
                    created_by: userId,
                    updated_by: userId,
                  })
                  .select()
                  .single()
                
                if (retryError) {
                  alert(`Erro ao criar organização: ${retryError.message}`)
                  return
                }
                
                organizationId = retryOrg?.id
                console.log('Organização criada na segunda tentativa:', retryOrg)
              } else {
                alert(`Erro ao criar organização: ${orgError.message}`)
                return
              }
            } else {
              organizationId = newOrg?.id
              console.log('Nova organização criada:', newOrg)
            }
          } catch (error) {
            console.error('Erro inesperado:', error)
            alert(`Erro inesperado: ${error.message}`)
            return
          }
        }
      }

      if (!organizationId) {
        alert('Erro: Não foi possível obter ou criar uma organização')
        return
      }

      console.log('Organization ID final:', organizationId)

      const agentData = {
        ...agent,
        name: agent.name || 'Novo Agente',
        user_id: userId,
        organization_id: organizationId,
        created_by: userId,
        updated_by: userId,
      }

      console.log('Criando agente com dados:', agentData)

      const { data, error } = await supabase
        .from('ai_agents')
        .insert(agentData)
        .select()
        .single()

      if (error) {
        console.error('Erro ao criar agente:', error)
        alert(`Erro ao criar agente: ${error.message}`)
        return
      }

      console.log('Agente criado com sucesso:', data)
      router.push('/dashboard/corretor/agentes-ia')
    } catch (error) {
      console.error('Erro geral:', error)
      alert(`Erro inesperado: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    { number: 1, title: 'Informações básicas' },
    { number: 2, title: 'Configuração de trabalho' },
    { number: 3, title: 'Comportamento' },
  ]

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/dashboard/corretor/agentes-ia')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Voltar</span>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Criar Novo Agente IA
              </h1>
              <p className="mt-1 text-gray-600 dark:text-gray-400">
                Configure seu agente de inteligência artificial personalizado
              </p>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                  currentStep >= step.number
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {currentStep > step.number ? <Check className="h-4 w-4" /> : step.number}
                </div>
                <span className={`ml-2 text-sm ${
                  currentStep >= step.number ? 'text-primary font-medium' : 'text-gray-500'
                }`}>
                  {step.title}
                </span>
                {index < steps.length - 1 && (
                  <div className="w-8 h-px bg-gray-300 mx-4" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
              <CardDescription>
                Configure as informações básicas do seu agente
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Bot className="h-10 w-10 text-white" />
                </div>
                <div className="flex-1">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Nome do agente</Label>
                      <Input
                        id="name"
                        value={agent.name || ''}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="Ex: Zaia"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="role">Função</Label>
                      <Input
                        id="role"
                        value={agent.role || ''}
                        onChange={(e) => handleInputChange('role', e.target.value)}
                        placeholder="Ex: Vendedor em Garden Manhattan"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>
              </div>


              <div>
                <Label>Estilo de comunicação</Label>
                <div className="mt-2 flex space-x-2">
                  {communicationStyles.map((style) => (
                    <Button
                      key={style.value}
                      variant={agent.communication_style === style.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleInputChange('communication_style', style.value)}
                      className="flex-1"
                    >
                      {style.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={() => setCurrentStep(2)}
                  disabled={!agent.name}
                >
                  Continuar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Work Configuration */}
        {currentStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Configuração de Trabalho</CardTitle>
              <CardDescription>
                Configure o propósito e informações do produto/serviço
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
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
                        }`}
                        onClick={() => handleInputChange('purpose', purpose.value)}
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

              <div className="space-y-4">
                <div>
                  <Label htmlFor="product_name">Vende o produto:</Label>
                  <Input
                    id="product_name"
                    value={agent.product_name || ''}
                    onChange={(e) => handleInputChange('product_name', e.target.value)}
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
                    placeholder="https://exemplo.com"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="product_description">
                    Descreva um pouco sobre {agent.product_name || 'seu produto'}:
                  </Label>
                  <Textarea
                    id="product_description"
                    value={agent.product_description || ''}
                    onChange={(e) => handleInputChange('product_description', e.target.value)}
                    placeholder="Descreva o produto ou serviço que o agente vende..."
                    className="mt-1 min-h-[120px]"
                  />
                  <div className="mt-1 text-right text-sm text-gray-500">
                    {(agent.product_description || '').length}/500
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(1)}
                >
                  Voltar
                </Button>
                <Button
                  onClick={() => setCurrentStep(3)}
                >
                  Continuar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Behavior */}
        {currentStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Comportamento</CardTitle>
              <CardDescription>
                Configure como o agente se comporta durante as conversas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="identity">Identidade</Label>
                <Textarea
                  id="identity"
                  value={agent.identity || ''}
                  onChange={(e) => handleInputChange('identity', e.target.value)}
                  placeholder="Ex: Você é Zaia, assistente da proprietária Karla do Garden 509 - Manhattan."
                  className="mt-1 min-h-[100px]"
                />
                <div className="mt-1 text-right text-sm text-gray-500">
                  {(agent.identity || '').length}/3000
                </div>
              </div>

              <div>
                <Label htmlFor="opening_message">Abertura congruente</Label>
                <Textarea
                  id="opening_message"
                  value={agent.opening_message || ''}
                  onChange={(e) => handleInputChange('opening_message', e.target.value)}
                  placeholder="Ex: Oi, tudo bem? 👋 Eu sou a Zaia, assistente da Karla..."
                  className="mt-1 min-h-[100px]"
                />
                <div className="mt-1 text-right text-sm text-gray-500">
                  {(agent.opening_message || '').length}/1000
                </div>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(2)}
                >
                  Voltar
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={loading || !agent.name}
                  className="flex items-center space-x-2"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>{loading ? 'Criando...' : 'Criar Agente'}</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
    </div>
  )
}

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  X, 
  Plus,
  Calendar,
  MapPin,
  DollarSign,
  User,
  Phone,
  Mail,
  Tag,
  Clock,
  Target,
  Check
} from 'lucide-react'
import toast from 'react-hot-toast'
import { CurrencyInput } from '@/components/ui/currency-input'
import { 
  LEAD_SOURCES,
  SEARCH_OBJECTIVES,
  PROPERTY_TYPES,
  BUYER_STATUSES,
  PURCHASE_TIMELINES,
  PAYMENT_METHODS,
  NEXT_ACTIONS,
  PIPELINE_STAGES
} from '@/types/crm'
import { Contato, CreateContatoData, UpdateContatoData } from '@/hooks/use-contatos'

interface ContatoFormProps {
  contato?: Contato | null
  onSubmit: (data: CreateContatoData | UpdateContatoData) => Promise<boolean>
  onCancel: () => void
  loading?: boolean
}

export function ContatoForm({ contato, onSubmit, onCancel, loading = false }: ContatoFormProps) {
  const [formData, setFormData] = useState({
    // Campos básicos
    name: contato?.name || '',
    email: contato?.email || '',
    phone: contato?.phone || '',
    source: contato?.source || 'manual',
    tags: contato?.tags || [],
    metadata: contato?.metadata || {},
    
    // Campos de interesse (iguais ao lead)
    search_objective: contato?.metadata?.search_objective || 'Comprar',
    property_type: contato?.metadata?.property_type || 'Apartamento',
    max_price: contato?.metadata?.max_price || 0,
    location_interest: contato?.metadata?.location_interest || [],
    min_price: contato?.metadata?.min_price || 0,
    buyer_status: contato?.metadata?.buyer_status || '1ª Viagem',
    purchase_timeline: contato?.metadata?.purchase_timeline || 'Curto Prazo (90 dias)',
    payment_method: contato?.metadata?.payment_method || 'Financiamento',
    specific_details: contato?.metadata?.specific_details || '',
    
    // Campos de gestão
    assigned_agent: contato?.metadata?.assigned_agent || '',
    pipeline_stage: contato?.metadata?.pipeline_stage || 'new',
    next_action: contato?.metadata?.next_action || 'Ligar',
    follow_up_date: contato?.metadata?.follow_up_date || '',
  })
  
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [locationInput, setLocationInput] = useState('')
  const [tagInput, setTagInput] = useState('')

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    // Para CONTATO: todos os campos básicos são obrigatórios
    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório para contatos'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Nome deve ter pelo menos 2 caracteres'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório para contatos'
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Email inválido'
      }
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Telefone é obrigatório para contatos'
    } else {
      const phoneRegex = /^[\d\s\-\+\(\)]+$/
      if (!phoneRegex.test(formData.phone)) {
        newErrors.phone = 'Telefone inválido'
      }
    }

    // Validação de preços
    if (formData.min_price && formData.max_price && formData.min_price > formData.max_price) {
      newErrors.max_price = 'Preço máximo deve ser maior que o mínimo'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    const success = await onSubmit({
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      source: formData.source,
      tags: formData.tags,
      metadata: {
        ...formData.metadata,
        search_objective: formData.search_objective,
        property_type: formData.property_type,
        min_price: formData.min_price,
        max_price: formData.max_price,
        location_interest: formData.location_interest,
        buyer_status: formData.buyer_status,
        purchase_timeline: formData.purchase_timeline,
        payment_method: formData.payment_method,
        specific_details: formData.specific_details,
        assigned_agent: formData.assigned_agent,
        pipeline_stage: formData.pipeline_stage,
        next_action: formData.next_action,
        follow_up_date: formData.follow_up_date
      }
    })

    if (success) {
      // Reset form se for criação
      if (!contato) {
        setFormData({
          name: '',
          email: '',
          phone: '',
          source: 'manual',
          tags: [],
          metadata: {},
          search_objective: 'Comprar',
          property_type: 'Apartamento',
          max_price: 0,
          location_interest: [],
          min_price: 0,
          buyer_status: '1ª Viagem',
          purchase_timeline: 'Curto Prazo (90 dias)',
          payment_method: 'Financiamento',
          specific_details: '',
          assigned_agent: '',
          pipeline_stage: 'new',
          next_action: 'Ligar',
          follow_up_date: ''
        })
        setErrors({})
      }
    }
  }

  const addLocation = () => {
    if (locationInput.trim() && !formData.location_interest.includes(locationInput.trim())) {
      setFormData({
        ...formData,
        location_interest: [...formData.location_interest, locationInput.trim()]
      })
      setLocationInput('')
    }
  }

  const removeLocation = (location: string) => {
    setFormData({
      ...formData,
      location_interest: formData.location_interest.filter(l => l !== location)
    })
  }

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()]
      })
      setTagInput('')
    }
  }

  const removeTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(t => t !== tag)
    })
  }

  return (
    <Card className="w-full max-w-4xl max-h-[95vh] overflow-y-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              {contato ? 'Editar Contato' : 'Novo Contato'}
            </CardTitle>
            <CardDescription>
              Preencha todas as informações do contato. Nome, email e telefone são obrigatórios.
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Seção 1: Informações Básicas */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <User className="h-5 w-5" />
              Informações Básicas
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Nome Completo <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nome completo do contato"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <div className="text-red-500 text-sm mt-1">{errors.name}</div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Telefone/WhatsApp <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+55 11 99999-9999"
                    className={errors.phone ? 'border-red-500' : ''}
                  />
                  {errors.phone && (
                    <div className="text-red-500 text-sm mt-1">{errors.phone}</div>
                  )}
                </div>
                <div>
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    E-mail <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@exemplo.com"
                    className={errors.email ? 'border-red-500' : ''}
                  />
                  {errors.email && (
                    <div className="text-red-500 text-sm mt-1">{errors.email}</div>
                  )}
                </div>
              </div>
              <div>
                <Label htmlFor="source" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Origem do Contato <span className="text-red-500">*</span>
                </Label>
                <select
                  id="source"
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  {LEAD_SOURCES.map(source => (
                    <option key={source} value={source}>{source}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Seção 2: Interesse e Qualificação */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Target className="h-5 w-5" />
              Interesse e Qualificação
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="search_objective" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Objetivo da Busca
                </Label>
                <select
                  id="search_objective"
                  value={formData.search_objective}
                  onChange={(e) => setFormData({ ...formData, search_objective: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  {SEARCH_OBJECTIVES.map(objective => (
                    <option key={objective} value={objective}>{objective}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="property_type" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Tipo de Imóvel
                </Label>
                <select
                  id="property_type"
                  value={formData.property_type}
                  onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  {PROPERTY_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <CurrencyInput
                  label="Faixa de Preço (Mín.)"
                  value={formData.min_price || 0}
                  onChange={(value) => setFormData({ ...formData, min_price: value })}
                  placeholder="0"
                />
              </div>
              <div>
                <CurrencyInput
                  label="Faixa de Preço (Máx.)"
                  value={formData.max_price || 0}
                  onChange={(value) => setFormData({ ...formData, max_price: value })}
                  placeholder="500000"
                />
                {errors.max_price && (
                  <div className="text-red-500 text-sm mt-1">{errors.max_price}</div>
                )}
              </div>
              <div>
                <Label htmlFor="buyer_status" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Status Atual do Comprador
                </Label>
                <select
                  id="buyer_status"
                  value={formData.buyer_status}
                  onChange={(e) => setFormData({ ...formData, buyer_status: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  {BUYER_STATUSES.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="purchase_timeline" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Tempo para Compra/Aluguel
                </Label>
                <select
                  id="purchase_timeline"
                  value={formData.purchase_timeline}
                  onChange={(e) => setFormData({ ...formData, purchase_timeline: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  {PURCHASE_TIMELINES.map(timeline => (
                    <option key={timeline} value={timeline}>{timeline}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="payment_method" className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Forma de Pagamento
                </Label>
                <select
                  id="payment_method"
                  value={formData.payment_method}
                  onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  {PAYMENT_METHODS.map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Localização de Interesse */}
            <div>
              <Label className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Localização/Bairro de Interesse
              </Label>
              <div className="flex gap-2 mt-2">
                <Input
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="Digite um bairro ou região"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLocation())}
                />
                <Button type="button" onClick={addLocation} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.location_interest.map((location, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeLocation(location)}>
                    {location} ×
                  </Badge>
                ))}
              </div>
            </div>

            {/* Detalhes Específicos */}
            <div>
              <Label htmlFor="specific_details">Detalhes Específicos da Busca</Label>
              <textarea
                id="specific_details"
                value={formData.specific_details}
                onChange={(e) => setFormData({ ...formData, specific_details: e.target.value })}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-background min-h-20"
                placeholder="Descreva necessidades específicas, preferências, características desejadas..."
              />
            </div>
          </div>

          {/* Seção 3: Gestão e Follow-up */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Gestão e Follow-up
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="pipeline_stage" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Estágio no Pipeline
                </Label>
                <select
                  id="pipeline_stage"
                  value={formData.pipeline_stage}
                  onChange={(e) => setFormData({ ...formData, pipeline_stage: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  {PIPELINE_STAGES.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="next_action" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Próxima Ação
                </Label>
                <select
                  id="next_action"
                  value={formData.next_action}
                  onChange={(e) => setFormData({ ...formData, next_action: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  {NEXT_ACTIONS.map(action => (
                    <option key={action} value={action}>{action}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="follow_up_date" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Data/Hora do Follow-up
                </Label>
                <div className="relative">
                  <Input
                    id="follow_up_date"
                    type="datetime-local"
                    value={formData.follow_up_date}
                    onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
                    className="pr-20"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (formData.follow_up_date) {
                        const now = new Date()
                        const selectedDate = new Date(formData.follow_up_date)
                        const timeDiff = selectedDate.getTime() - now.getTime()
                        const hoursDiff = Math.floor(timeDiff / (1000 * 60 * 60))
                        const minutesDiff = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))
                        
                        if (timeDiff > 0) {
                          toast.success(
                            `Follow-up agendado!`,
                            {
                              description: `${selectedDate.toLocaleString('pt-BR')} • Tempo restante: ${hoursDiff}h ${minutesDiff}min`
                            }
                          )
                        } else {
                          toast.error(
                            `Data no passado!`,
                            {
                              description: `Selecionado: ${selectedDate.toLocaleString('pt-BR')}`
                            }
                          )
                        }
                      } else {
                        toast.error('Selecione uma data e hora primeiro')
                      }
                    }}
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 px-2 text-xs"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    OK
                  </Button>
                </div>
                {formData.follow_up_date && (
                  <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Selecionado:</span> {new Date(formData.follow_up_date).toLocaleString('pt-BR')}
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            <div>
              <Label className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Tags (IA/Manual)
              </Label>
              <div className="flex gap-2 mt-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Digite uma tag (ex: #Investidor, #Urgente)"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                />
                <Button type="button" onClick={addTag} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                    {tag} ×
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>}
              <Plus className="h-4 w-4 mr-2" />
              {contato ? 'Atualizar' : 'Criar'} Contato
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
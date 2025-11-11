'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  User, 
  Mail, 
  Phone, 
  Home, 
  DollarSign, 
  MapPin, 
  Calendar,
  MessageSquare,
  Save,
  X,
  Plus,
  Trash2,
  Upload,
  Camera
} from 'lucide-react'
import { cn } from '@/lib/utils'

const leadSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().min(10, 'Telefone deve ter pelo menos 10 dígitos'),
  propertyType: z.string().min(1, 'Tipo de propriedade é obrigatório'),
  budgetMin: z.number().min(0, 'Orçamento mínimo deve ser positivo'),
  budgetMax: z.number().min(0, 'Orçamento máximo deve ser positivo'),
  bedrooms: z.number().min(0, 'Número de quartos deve ser positivo'),
  bathrooms: z.number().min(0, 'Número de banheiros deve ser positivo'),
  location: z.string().min(2, 'Localização deve ter pelo menos 2 caracteres'),
  source: z.string().min(1, 'Fonte é obrigatória'),
  priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed']),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
  preferredContactTime: z.string().optional(),
  hasFinancing: z.boolean().optional(),
  timeline: z.string().optional(),
  additionalInfo: z.string().optional()
})

type LeadFormData = z.infer<typeof leadSchema>

const propertyTypes = [
  { value: 'apartment', label: 'Apartamento' },
  { value: 'house', label: 'Casa' },
  { value: 'studio', label: 'Studio' },
  { value: 'penthouse', label: 'Cobertura' },
  { value: 'commercial', label: 'Comercial' },
  { value: 'land', label: 'Terreno' }
]

const leadSources = [
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'website', label: 'Site' },
  { value: 'referral', label: 'Indicação' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'google', label: 'Google' },
  { value: 'walk-in', label: 'Visita' },
  { value: 'other', label: 'Outros' }
]

const contactTimes = [
  { value: 'morning', label: 'Manhã (8h-12h)' },
  { value: 'afternoon', label: 'Tarde (12h-18h)' },
  { value: 'evening', label: 'Noite (18h-22h)' },
  { value: 'anytime', label: 'Qualquer horário' }
]

const timelines = [
  { value: 'immediate', label: 'Imediato' },
  { value: '1month', label: '1 mês' },
  { value: '3months', label: '3 meses' },
  { value: '6months', label: '6 meses' },
  { value: '1year', label: '1 ano' },
  { value: 'flexible', label: 'Flexível' }
]

interface LeadFormProps {
  initialData?: Partial<LeadFormData>
  onSubmit: (data: LeadFormData) => void
  onCancel: () => void
  isLoading?: boolean
  className?: string
}

export function LeadForm({ 
  initialData, 
  onSubmit, 
  onCancel, 
  isLoading = false,
  className 
}: LeadFormProps) {
  const [tags, setTags] = useState<string[]>(initialData?.tags || [])
  const [newTag, setNewTag] = useState('')
  const [attachments, setAttachments] = useState<File[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: initialData?.name || '',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      propertyType: initialData?.propertyType || '',
      budgetMin: initialData?.budgetMin || 0,
      budgetMax: initialData?.budgetMax || 0,
      bedrooms: initialData?.bedrooms || 0,
      bathrooms: initialData?.bathrooms || 0,
      location: initialData?.location || '',
      source: initialData?.source || '',
      priority: initialData?.priority || 'medium',
      status: initialData?.status || 'new',
      notes: initialData?.notes || '',
      preferredContactTime: initialData?.preferredContactTime || '',
      hasFinancing: initialData?.hasFinancing || false,
      timeline: initialData?.timeline || '',
      additionalInfo: initialData?.additionalInfo || ''
    }
  })

  const watchedValues = watch()

  const handleFormSubmit = (data: LeadFormData) => {
    onSubmit({ ...data, tags })
  }

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    setAttachments([...attachments, ...files])
  }

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index))
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  return (
    <div className={cn("space-y-6", className)}>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Informações Básicas</span>
            </CardTitle>
            <CardDescription>
              Dados pessoais e de contato do lead
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo *</Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="João Silva"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  {...register('email')}
                  placeholder="joao@email.com"
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone *</Label>
                <Input
                  id="phone"
                  {...register('phone')}
                  placeholder="+55 11 99999-9999"
                  className={errors.phone ? 'border-red-500' : ''}
                />
                {errors.phone && (
                  <p className="text-sm text-red-500">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="preferredContactTime">Melhor Horário para Contato</Label>
                <select
                  id="preferredContactTime"
                  {...register('preferredContactTime')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Selecione um horário</option>
                  {contactTimes.map(time => (
                    <option key={time.value} value={time.value}>
                      {time.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Property Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Home className="h-5 w-5" />
              <span>Preferências do Imóvel</span>
            </CardTitle>
            <CardDescription>
              Características desejadas pelo cliente
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="propertyType">Tipo de Propriedade *</Label>
                <select
                  id="propertyType"
                  {...register('propertyType')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Selecione o tipo</option>
                  {propertyTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                {errors.propertyType && (
                  <p className="text-sm text-red-500">{errors.propertyType.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Localização *</Label>
                <Input
                  id="location"
                  {...register('location')}
                  placeholder="Vila Madalena, São Paulo"
                  className={errors.location ? 'border-red-500' : ''}
                />
                {errors.location && (
                  <p className="text-sm text-red-500">{errors.location.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="bedrooms">Quartos</Label>
                <Input
                  id="bedrooms"
                  type="number"
                  min="0"
                  {...register('bedrooms', { valueAsNumber: true })}
                  className={errors.bedrooms ? 'border-red-500' : ''}
                />
                {errors.bedrooms && (
                  <p className="text-sm text-red-500">{errors.bedrooms.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="bathrooms">Banheiros</Label>
                <Input
                  id="bathrooms"
                  type="number"
                  min="0"
                  {...register('bathrooms', { valueAsNumber: true })}
                  className={errors.bathrooms ? 'border-red-500' : ''}
                />
                {errors.bathrooms && (
                  <p className="text-sm text-red-500">{errors.bathrooms.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Budget Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5" />
              <span>Informações Financeiras</span>
            </CardTitle>
            <CardDescription>
              Orçamento e condições de pagamento
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budgetMin">Orçamento Mínimo *</Label>
                <Input
                  id="budgetMin"
                  type="number"
                  min="0"
                  {...register('budgetMin', { valueAsNumber: true })}
                  placeholder="300000"
                  className={errors.budgetMin ? 'border-red-500' : ''}
                />
                {errors.budgetMin && (
                  <p className="text-sm text-red-500">{errors.budgetMin.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="budgetMax">Orçamento Máximo *</Label>
                <Input
                  id="budgetMax"
                  type="number"
                  min="0"
                  {...register('budgetMax', { valueAsNumber: true })}
                  placeholder="500000"
                  className={errors.budgetMax ? 'border-red-500' : ''}
                />
                {errors.budgetMax && (
                  <p className="text-sm text-red-500">{errors.budgetMax.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeline">Prazo para Compra</Label>
                <select
                  id="timeline"
                  {...register('timeline')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Selecione o prazo</option>
                  {timelines.map(timeline => (
                    <option key={timeline.value} value={timeline.value}>
                      {timeline.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="hasFinancing"
                    {...register('hasFinancing')}
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                  <Label htmlFor="hasFinancing">Precisa de financiamento</Label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lead Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Gestão do Lead</span>
            </CardTitle>
            <CardDescription>
              Classificação e acompanhamento
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="source">Fonte *</Label>
                <select
                  id="source"
                  {...register('source')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Selecione a fonte</option>
                  {leadSources.map(source => (
                    <option key={source.value} value={source.value}>
                      {source.label}
                    </option>
                  ))}
                </select>
                {errors.source && (
                  <p className="text-sm text-red-500">{errors.source.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Prioridade</Label>
                <select
                  id="priority"
                  {...register('priority')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  {...register('status')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="new">Novo</option>
                  <option value="contacted">Contatado</option>
                  <option value="qualified">Qualificado</option>
                  <option value="proposal">Proposta</option>
                  <option value="negotiation">Negociação</option>
                  <option value="closed">Fechado</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Observações</Label>
              <textarea
                id="notes"
                {...register('notes')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Informações adicionais sobre o lead..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="additionalInfo">Informações Adicionais</Label>
              <textarea
                id="additionalInfo"
                {...register('additionalInfo')}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Outras informações relevantes..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Tags */}
        <Card>
          <CardHeader>
            <CardTitle>Tags</CardTitle>
            <CardDescription>
              Organize o lead com tags personalizadas
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Adicionar tag..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
              <Button type="button" onClick={addTag} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-1 hover:text-red-500"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Attachments */}
        <Card>
          <CardHeader>
            <CardTitle>Anexos</CardTitle>
            <CardDescription>
              Documentos e imagens relacionados ao lead
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <input
                type="file"
                id="attachments"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <Label htmlFor="attachments" className="cursor-pointer">
                <Button type="button" variant="outline" size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Adicionar Arquivos
                </Button>
              </Label>
            </div>

            {attachments.length > 0 && (
              <div className="space-y-2">
                {attachments.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border border-gray-200 rounded-md">
                    <span className="text-sm">{file.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAttachment(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="h-4 w-4 mr-2" />
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            <Save className="h-4 w-4 mr-2" />
            {isLoading ? 'Salvando...' : 'Salvar Lead'}
          </Button>
        </div>
      </form>
    </div>
  )
}


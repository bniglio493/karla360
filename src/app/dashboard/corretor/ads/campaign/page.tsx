'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft,
  ArrowRight,
  Home,
  Wand2,
  Target,
  Check,
  Loader2,
  Eye,
  Sparkles,
  DollarSign,
  Users,
  MapPin,
  Calendar,
  BarChart3,
  Zap
} from 'lucide-react'
import { generateAdCopy } from '@/services/ai/content_generator'
import { AIContentRequest } from '@/types/db'
import { toast } from 'react-hot-toast'

interface Property {
  id: string
  title: string
  address: string
  price: number
  bedrooms: number
  bathrooms: number
  area: number
  features: string[]
  description: string
  images: string[]
}

interface CampaignData {
  propertyId: string
  name: string
  description: string
  budgetDaily: number
  budgetTotal: number
  currency: string
  targetAudience: {
    ageMin: number
    ageMax: number
    genders: number[]
    locations: string[]
    interests: string[]
  }
  adCreative: {
    headline: string
    description: string
    imageUrl: string
    callToAction: string
  }
}

const INTEREST_OPTIONS = [
  'Imóveis', 'Casa e Jardim', 'Decoração', 'Arquitetura', 'Investimentos',
  'Financiamento', 'Construção', 'Reforma', 'Móveis', 'Design de Interiores'
]

const LOCATION_OPTIONS = [
  'São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Brasília', 'Salvador',
  'Fortaleza', 'Manaus', 'Curitiba', 'Recife', 'Porto Alegre'
]

export default function CampaignPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [properties, setProperties] = useState<Property[]>([])
  const [integrations, setIntegrations] = useState<any[]>([])
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [aiContent, setAiContent] = useState<any>(null)
  const [campaignData, setCampaignData] = useState<CampaignData>({
    propertyId: '',
    name: '',
    description: '',
    budgetDaily: 50,
    budgetTotal: 1000,
    currency: 'BRL',
    targetAudience: {
      ageMin: 25,
      ageMax: 55,
      genders: [1, 2], // 1 = female, 2 = male
      locations: ['São Paulo'],
      interests: ['Imóveis', 'Casa e Jardim']
    },
    adCreative: {
      headline: '',
      description: '',
      imageUrl: '',
      callToAction: 'Agendar Visita'
    }
  })
  
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.user) {
        router.push('/auth/signin')
        return
      }

      // Fetch properties
      const { data: propertiesData, error: propertiesError } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)

      if (propertiesError) throw propertiesError

      // Fetch integrations
      const { data: integrationsData, error: integrationsError } = await supabase
        .from('integrations')
        .select('*')
        .eq('integration_type', 'meta_ads')
        .eq('is_active', true)

      if (integrationsError) throw integrationsError

      setProperties(propertiesData || [])
      setIntegrations(integrationsData || [])

      if (integrationsData?.length === 0) {
        toast.error('Configure a integração Meta Ads primeiro')
        router.push('/dashboard/corretor/ads/integration')
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Erro ao carregar dados')
    } finally {
      setLoading(false)
    }
  }

  const handlePropertySelect = (property: Property) => {
    setSelectedProperty(property)
    setCampaignData(prev => ({
      ...prev,
      propertyId: property.id,
      name: `Campanha - ${property.title}`,
      description: `Campanha de anúncios para ${property.title}`
    }))
  }

  const handleGenerateContent = async () => {
    if (!selectedProperty) return

    try {
      setLoading(true)
      
      const request: AIContentRequest = {
        propertyData: {
          title: selectedProperty.title,
          description: selectedProperty.description,
          price: selectedProperty.price,
          address: selectedProperty.address,
          bedrooms: selectedProperty.bedrooms,
          bathrooms: selectedProperty.bathrooms,
          area: selectedProperty.area,
          features: selectedProperty.features
        },
        budget: campaignData.budgetDaily
      }

      const response = await generateAdCopy(request)
      
      if (response.success) {
        setAiContent(response.content)
        setCampaignData(prev => ({
          ...prev,
          adCreative: {
            headline: response.content.adHeadline || response.content.headline,
            description: response.content.adDescription || response.content.description,
            imageUrl: selectedProperty.images?.[0] || '',
            callToAction: response.content.cta || 'Agendar Visita'
          }
        }))
        toast.success('Conteúdo de anúncio gerado com sucesso!')
      } else {
        throw new Error(response.error || 'Erro ao gerar conteúdo')
      }
    } catch (error) {
      console.error('Error generating content:', error)
      toast.error('Erro ao gerar conteúdo com IA')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        router.push('/auth/signin')
        return
      }

      // Get organization ID
      const { data: orgData } = await supabase
        .from('user_organizations')
        .select('organization_id')
        .eq('user_id', session.user.id)
        .single()

      if (!orgData) {
        throw new Error('Organização não encontrada')
      }

      const { error } = await supabase
        .from('ad_campaigns')
        .insert({
          organization_id: orgData.organization_id,
          integration_id: integrations[0]?.id,
          property_id: campaignData.propertyId,
          name: campaignData.name,
          description: campaignData.description,
          budget_daily: campaignData.budgetDaily,
          budget_total: campaignData.budgetTotal,
          currency: campaignData.currency,
          status: 'draft',
          target_audience: campaignData.targetAudience,
          target_locations: { countries: ['BR'], cities: campaignData.targetAudience.locations },
          target_interests: campaignData.targetAudience.interests,
          ad_creative: campaignData.adCreative,
          ad_copy: aiContent?.adCopy || '',
          ad_headline: campaignData.adCreative.headline,
          ad_description: campaignData.adCreative.description,
          ad_image_url: campaignData.adCreative.imageUrl
        })

      if (error) throw error

      toast.success('Campanha criada com sucesso!')
      router.push('/dashboard/corretor/ads')
    } catch (error) {
      console.error('Error saving campaign:', error)
      toast.error('Erro ao salvar campanha')
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    { id: 1, name: 'Propriedade', icon: Home, description: 'Selecione a propriedade' },
    { id: 2, name: 'Público', icon: Users, description: 'Configure o público-alvo' },
    { id: 3, name: 'Orçamento', icon: DollarSign, description: 'Defina o orçamento' },
    { id: 4, name: 'Criativo', icon: Wand2, description: 'Gere o conteúdo com IA' }
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Criar Nova Campanha
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Crie uma campanha de anúncios inteligente com IA
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className={`flex items-center space-x-2 ${
              currentStep >= step.id ? 'text-orange-600' : 'text-gray-400'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep >= step.id 
                  ? 'bg-orange-100 text-orange-600' 
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {currentStep > step.id ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <step.icon className="h-4 w-4" />
                )}
              </div>
              <div className="hidden sm:block">
                <p className="font-medium">{step.name}</p>
                <p className="text-sm text-gray-500">{step.description}</p>
              </div>
            </div>
            {index < steps.length - 1 && (
              <div className={`w-12 h-0.5 mx-4 ${
                currentStep > step.id ? 'bg-orange-200' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className="p-6">
          {/* Step 1: Property Selection */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Selecione uma Propriedade</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Escolha a propriedade para criar a campanha de anúncios
                </p>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {properties.map((property) => (
                    <Card 
                      key={property.id}
                      className={`cursor-pointer transition-all ${
                        selectedProperty?.id === property.id 
                          ? 'ring-2 ring-orange-500 bg-orange-50' 
                          : 'hover:shadow-md'
                      }`}
                      onClick={() => handlePropertySelect(property)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                            <Home className="h-6 w-6 text-gray-400" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold line-clamp-2">{property.title}</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">
                              {property.address}
                            </p>
                            <p className="text-lg font-bold text-orange-600 mt-1">
                              {new Intl.NumberFormat('pt-BR', {
                                style: 'currency',
                                currency: 'BRL'
                              }).format(property.price)}
                            </p>
                            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                              <span>{property.bedrooms} quartos</span>
                              <span>{property.bathrooms} banheiros</span>
                              <span>{property.area}m²</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {selectedProperty && (
                <div className="mt-6 p-4 bg-orange-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Check className="h-5 w-5 text-orange-600" />
                    <span className="font-medium text-orange-800">Propriedade Selecionada</span>
                  </div>
                  <p className="text-orange-700">{selectedProperty.title}</p>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Target Audience */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Configure o Público-Alvo</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Defina quem deve ver seus anúncios
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label>Idade Mínima</Label>
                    <Input
                      type="number"
                      value={campaignData.targetAudience.ageMin}
                      onChange={(e) => setCampaignData(prev => ({
                        ...prev,
                        targetAudience: {
                          ...prev.targetAudience,
                          ageMin: parseInt(e.target.value) || 18
                        }
                      }))}
                      min="18"
                      max="65"
                    />
                  </div>
                  <div>
                    <Label>Idade Máxima</Label>
                    <Input
                      type="number"
                      value={campaignData.targetAudience.ageMax}
                      onChange={(e) => setCampaignData(prev => ({
                        ...prev,
                        targetAudience: {
                          ...prev.targetAudience,
                          ageMax: parseInt(e.target.value) || 65
                        }
                      }))}
                      min="18"
                      max="65"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Localizações</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {LOCATION_OPTIONS.map((location) => (
                        <Badge
                          key={location}
                          className={`cursor-pointer ${
                            campaignData.targetAudience.locations.includes(location)
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                          onClick={() => {
                            const locations = campaignData.targetAudience.locations.includes(location)
                              ? campaignData.targetAudience.locations.filter(l => l !== location)
                              : [...campaignData.targetAudience.locations, location]
                            setCampaignData(prev => ({
                              ...prev,
                              targetAudience: { ...prev.targetAudience, locations }
                            }))
                          }}
                        >
                          {location}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Label>Interesses</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {INTEREST_OPTIONS.map((interest) => (
                    <Badge
                      key={interest}
                      className={`cursor-pointer ${
                        campaignData.targetAudience.interests.includes(interest)
                          ? 'bg-orange-100 text-orange-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                      onClick={() => {
                        const interests = campaignData.targetAudience.interests.includes(interest)
                          ? campaignData.targetAudience.interests.filter(i => i !== interest)
                          : [...campaignData.targetAudience.interests, interest]
                        setCampaignData(prev => ({
                          ...prev,
                          targetAudience: { ...prev.targetAudience, interests }
                        }))
                      }}
                    >
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Budget */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Configure o Orçamento</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Defina quanto deseja investir na campanha
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label>Orçamento Diário (R$)</Label>
                  <Input
                    type="number"
                    value={campaignData.budgetDaily}
                    onChange={(e) => setCampaignData(prev => ({
                      ...prev,
                      budgetDaily: parseFloat(e.target.value) || 0
                    }))}
                    min="10"
                    step="10"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Mínimo: R$ 10,00 por dia
                  </p>
                </div>

                <div>
                  <Label>Orçamento Total (R$)</Label>
                  <Input
                    type="number"
                    value={campaignData.budgetTotal}
                    onChange={(e) => setCampaignData(prev => ({
                      ...prev,
                      budgetTotal: parseFloat(e.target.value) || 0
                    }))}
                    min="100"
                    step="100"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Mínimo: R$ 100,00 total
                  </p>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">Estimativa de Alcance</h4>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-blue-600 font-medium">Alcance Diário</p>
                    <p className="text-blue-700">~{Math.round(campaignData.budgetDaily * 20)} pessoas</p>
                  </div>
                  <div>
                    <p className="text-blue-600 font-medium">Alcance Total</p>
                    <p className="text-blue-700">~{Math.round(campaignData.budgetTotal * 20)} pessoas</p>
                  </div>
                  <div>
                    <p className="text-blue-600 font-medium">Duração Estimada</p>
                    <p className="text-blue-700">{Math.round(campaignData.budgetTotal / campaignData.budgetDaily)} dias</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Creative Content */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Gere o Conteúdo com IA</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Use IA para criar anúncios otimizados para sua propriedade
                </p>
              </div>

              {selectedProperty && (
                <div className="p-4 bg-orange-50 rounded-lg mb-6">
                  <h4 className="font-medium text-orange-800 mb-2">Propriedade Selecionada</h4>
                  <p className="text-orange-700">{selectedProperty.title}</p>
                </div>
              )}

              <div className="flex justify-center">
                <Button
                  onClick={handleGenerateContent}
                  disabled={loading}
                  className="bg-orange-600 hover:bg-orange-700"
                  size="lg"
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-5 w-5 mr-2" />
                  )}
                  Gerar Conteúdo com IA
                </Button>
              </div>

              {/* Generated Content Preview */}
              {aiContent && (
                <div className="mt-6 space-y-4">
                  <h4 className="font-medium">Conteúdo Gerado:</h4>
                  
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm font-medium">Título do Anúncio</Label>
                        <p className="text-lg font-semibold">{aiContent.adHeadline}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Descrição</Label>
                        <p className="text-gray-700">{aiContent.adDescription}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Texto do Anúncio</Label>
                        <p className="text-gray-700">{aiContent.adCopy}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Nome da Campanha</Label>
                      <Input
                        value={campaignData.name}
                        onChange={(e) => setCampaignData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Nome da campanha"
                      />
                    </div>
                    <div>
                      <Label>Descrição</Label>
                      <Input
                        value={campaignData.description}
                        onChange={(e) => setCampaignData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Descrição da campanha"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
          disabled={currentStep === 1}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Anterior
        </Button>

        <div className="flex items-center space-x-2">
          {currentStep < 4 ? (
            <Button
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={currentStep === 1 && !selectedProperty}
              className="bg-orange-600 hover:bg-orange-700"
            >
              Próximo
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSave}
              disabled={loading || !aiContent}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Zap className="h-4 w-4 mr-2" />
              )}
              Criar Campanha
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

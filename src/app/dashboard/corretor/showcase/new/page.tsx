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
  Settings,
  Check,
  Loader2,
  Eye,
  Sparkles,
  Target,
  Globe,
  BarChart3
} from 'lucide-react'
import { generateLPCopy } from '@/services/ai/content_generator'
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

interface ShowcaseData {
  propertyId: string
  title: string
  slug: string
  description: string
  templateType: 'modern' | 'luxury' | 'minimalist'
  metaTitle: string
  metaDescription: string
  metaPixelId: string
  googleTrackingId: string
  googleTagManagerId: string
}

const TEMPLATE_OPTIONS = [
  {
    id: 'modern',
    name: 'Moderno',
    description: 'Design limpo e contemporâneo',
    icon: '🏠',
    features: ['Responsivo', 'SEO otimizado', 'Carregamento rápido']
  },
  {
    id: 'luxury',
    name: 'Luxo',
    description: 'Elegância e sofisticação',
    icon: '✨',
    features: ['Design premium', 'Animações suaves', 'UX refinada']
  },
  {
    id: 'minimalist',
    name: 'Minimalista',
    description: 'Simplicidade e funcionalidade',
    icon: '🎯',
    features: ['Foco no essencial', 'Navegação intuitiva', 'Performance otimizada']
  }
]

export default function NewShowcasePage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [properties, setProperties] = useState<Property[]>([])
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [aiContent, setAiContent] = useState<any>(null)
  const [showcaseData, setShowcaseData] = useState<ShowcaseData>({
    propertyId: '',
    title: '',
    slug: '',
    description: '',
    templateType: 'modern',
    metaTitle: '',
    metaDescription: '',
    metaPixelId: '',
    googleTrackingId: '',
    googleTagManagerId: ''
  })
  
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchProperties()
  }, [])

  const fetchProperties = async () => {
    try {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.user) {
        router.push('/auth/signin')
        return
      }

      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error

      setProperties(data || [])
    } catch (error) {
      console.error('Error fetching properties:', error)
      toast.error('Erro ao carregar propriedades')
    } finally {
      setLoading(false)
    }
  }

  const handlePropertySelect = (property: Property) => {
    setSelectedProperty(property)
    setShowcaseData(prev => ({
      ...prev,
      propertyId: property.id,
      title: `${property.title} - Showcase`,
      slug: property.title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').trim('-')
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
        templateType: showcaseData.templateType
      }

      const response = await generateLPCopy(request)
      
      if (response.success) {
        setAiContent(response.content)
        setShowcaseData(prev => ({
          ...prev,
          title: response.content.headline,
          description: response.content.description,
          metaTitle: response.content.headline,
          metaDescription: response.content.description
        }))
        toast.success('Conteúdo gerado com sucesso!')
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
      
      const { error } = await supabase
        .from('showcases')
        .insert({
          organization_id: 'temp', // Will be set by RLS
          property_id: showcaseData.propertyId,
          title: showcaseData.title,
          slug: showcaseData.slug,
          description: showcaseData.description,
          template_type: showcaseData.templateType,
          content: aiContent || {},
          meta_title: showcaseData.metaTitle,
          meta_description: showcaseData.metaDescription,
          meta_pixel_id: showcaseData.metaPixelId,
          google_tracking_id: showcaseData.googleTrackingId,
          google_tag_manager_id: showcaseData.googleTagManagerId,
          is_active: true,
          is_public: true
        })

      if (error) throw error

      toast.success('Showcase criado com sucesso!')
      router.push('/dashboard/corretor/showcase')
    } catch (error) {
      console.error('Error saving showcase:', error)
      toast.error('Erro ao salvar showcase')
    } finally {
      setLoading(false)
    }
  }

  const steps = [
    { id: 1, name: 'Propriedade', icon: Home, description: 'Selecione a propriedade' },
    { id: 2, name: 'Conteúdo', icon: Wand2, description: 'Gere o conteúdo com IA' },
    { id: 3, name: 'Configuração', icon: Settings, description: 'Configure SEO e tracking' }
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
            Criar Nova Página Imersiva
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Crie uma landing page personalizada para sua propriedade
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className={`flex items-center space-x-2 ${
              currentStep >= step.id ? 'text-green-600' : 'text-gray-400'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep >= step.id 
                  ? 'bg-green-100 text-green-600' 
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
                currentStep > step.id ? 'bg-green-200' : 'bg-gray-200'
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
                  Escolha a propriedade para criar a landing page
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
                          ? 'ring-2 ring-green-500 bg-green-50' 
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
                            <p className="text-lg font-bold text-green-600 mt-1">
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
                <div className="mt-6 p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Check className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-800">Propriedade Selecionada</span>
                  </div>
                  <p className="text-green-700">{selectedProperty.title}</p>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Content Generation */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Gere o Conteúdo com IA</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Escolha um template e gere conteúdo personalizado
                </p>
              </div>

              {selectedProperty && (
                <div className="p-4 bg-blue-50 rounded-lg mb-6">
                  <h4 className="font-medium text-blue-800 mb-2">Propriedade Selecionada</h4>
                  <p className="text-blue-700">{selectedProperty.title}</p>
                </div>
              )}

              {/* Template Selection */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Escolha o Template</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {TEMPLATE_OPTIONS.map((template) => (
                    <Card 
                      key={template.id}
                      className={`cursor-pointer transition-all ${
                        showcaseData.templateType === template.id 
                          ? 'ring-2 ring-green-500 bg-green-50' 
                          : 'hover:shadow-md'
                      }`}
                      onClick={() => setShowcaseData(prev => ({ ...prev, templateType: template.id as any }))}
                    >
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-3xl mb-2">{template.icon}</div>
                          <h4 className="font-semibold mb-1">{template.name}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            {template.description}
                          </p>
                          <div className="space-y-1">
                            {template.features.map((feature, index) => (
                              <div key={index} className="text-xs text-gray-500 flex items-center">
                                <Check className="h-3 w-3 mr-1" />
                                {feature}
                              </div>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <div className="flex justify-center">
                <Button
                  onClick={handleGenerateContent}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700"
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
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-3">Conteúdo Gerado:</h4>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Título Principal</Label>
                      <p className="text-lg font-semibold">{aiContent.headline}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Subtítulo</Label>
                      <p className="text-gray-700">{aiContent.subheadline}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Descrição</Label>
                      <p className="text-gray-700">{aiContent.description}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Características</Label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {aiContent.features.map((feature: string, index: number) => (
                          <Badge key={index} variant="secondary">{feature}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Configuration */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Configuração Final</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Configure SEO e tracking para sua landing page
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Título da Página</Label>
                    <Input
                      id="title"
                      value={showcaseData.title}
                      onChange={(e) => setShowcaseData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Título da sua landing page"
                    />
                  </div>

                  <div>
                    <Label htmlFor="slug">URL Personalizada</Label>
                    <Input
                      id="slug"
                      value={showcaseData.slug}
                      onChange={(e) => setShowcaseData(prev => ({ ...prev, slug: e.target.value }))}
                      placeholder="url-personalizada"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Sua página estará disponível em: /lp/{showcaseData.slug}
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="metaTitle">Meta Título (SEO)</Label>
                    <Input
                      id="metaTitle"
                      value={showcaseData.metaTitle}
                      onChange={(e) => setShowcaseData(prev => ({ ...prev, metaTitle: e.target.value }))}
                      placeholder="Título para SEO"
                    />
                  </div>

                  <div>
                    <Label htmlFor="metaDescription">Meta Descrição (SEO)</Label>
                    <Textarea
                      id="metaDescription"
                      value={showcaseData.metaDescription}
                      onChange={(e) => setShowcaseData(prev => ({ ...prev, metaDescription: e.target.value }))}
                      placeholder="Descrição para SEO"
                      rows={3}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="metaPixelId">Meta Pixel ID</Label>
                    <Input
                      id="metaPixelId"
                      value={showcaseData.metaPixelId}
                      onChange={(e) => setShowcaseData(prev => ({ ...prev, metaPixelId: e.target.value }))}
                      placeholder="123456789012345"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Para rastrear conversões no Facebook
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="googleTrackingId">Google Analytics ID</Label>
                    <Input
                      id="googleTrackingId"
                      value={showcaseData.googleTrackingId}
                      onChange={(e) => setShowcaseData(prev => ({ ...prev, googleTrackingId: e.target.value }))}
                      placeholder="G-XXXXXXXXXX"
                    />
                  </div>

                  <div>
                    <Label htmlFor="googleTagManagerId">Google Tag Manager ID</Label>
                    <Input
                      id="googleTagManagerId"
                      value={showcaseData.googleTagManagerId}
                      onChange={(e) => setShowcaseData(prev => ({ ...prev, googleTagManagerId: e.target.value }))}
                      placeholder="GTM-XXXXXXX"
                    />
                  </div>
                </div>
              </div>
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
          {currentStep < 3 ? (
            <Button
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={currentStep === 1 && !selectedProperty}
              className="bg-green-600 hover:bg-green-700"
            >
              Próximo
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSave}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Check className="h-4 w-4 mr-2" />
              )}
              Criar Showcase
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { 
  Wand2, 
  Copy, 
  Check, 
  RefreshCw, 
  Globe, 
  Search, 
  ExternalLink,
  Loader2,
  Sparkles,
  FileText,
  Target
} from 'lucide-react'
import { usePropertyDescription, GeneratedDescription } from '@/hooks/use-property-description'
import { cn } from '@/lib/utils'

interface PropertyDescriptionGeneratorProps {
  propertyId: string
  propertyTitle?: string
  currentDescription?: string
  onDescriptionUpdate?: (description: string) => void
}

export function PropertyDescriptionGenerator({ 
  propertyId, 
  propertyTitle,
  currentDescription,
  onDescriptionUpdate 
}: PropertyDescriptionGeneratorProps) {
  const [selectedType, setSelectedType] = useState<'full' | 'seo' | 'portal'>('full')
  const [selectedPortal, setSelectedPortal] = useState('')
  const [generatedDescription, setGeneratedDescription] = useState<GeneratedDescription | string | null>(null)
  const [copied, setCopied] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  const {
    generateDescription,
    generateSEODescription,
    generatePortalDescription,
    isLoading,
    error
  } = usePropertyDescription()

  const portals = [
    { id: 'zap', name: 'ZAP Imóveis', icon: '🏠' },
    { id: 'vivareal', name: 'VivaReal', icon: '🏘️' },
    { id: 'olx', name: 'OLX', icon: '🛒' },
    { id: 'idealista', name: 'Idealista', icon: '🇵🇹' },
    { id: 'casa_sapo', name: 'Casa Sapo', icon: '🐸' },
    { id: 'imovirtual', name: 'Imovirtual', icon: '🏡' }
  ]

  const handleGenerate = async () => {
    setIsGenerating(true)
    setCopied(false)
    
    try {
      let description

      if (selectedType === 'seo') {
        description = await generateSEODescription(propertyId)
      } else if (selectedType === 'portal' && selectedPortal) {
        description = await generatePortalDescription(propertyId, selectedPortal)
      } else {
        description = await generateDescription(propertyId, { 
          type: selectedType,
          portal: selectedPortal || undefined
        })
      }

      setGeneratedDescription(description)
      
      // Se for descrição completa, extrair apenas o texto principal
      if (typeof description === 'object' && 'description' in description) {
        onDescriptionUpdate?.(description.description)
      } else if (typeof description === 'string') {
        onDescriptionUpdate?.(description)
      }

    } catch (error) {
      console.error('Erro ao gerar descrição:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = async () => {
    if (!generatedDescription) return

    let textToCopy = ''
    
    if (typeof generatedDescription === 'string') {
      textToCopy = generatedDescription
    } else if (typeof generatedDescription === 'object') {
      textToCopy = generatedDescription.description
    }

    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Erro ao copiar:', error)
    }
  }

  const getDescriptionText = () => {
    if (!generatedDescription) return ''
    
    if (typeof generatedDescription === 'string') {
      return generatedDescription
    }
    
    if (typeof generatedDescription === 'object' && 'description' in generatedDescription) {
      return generatedDescription.description
    }
    
    return ''
  }

  const getDescriptionTitle = () => {
    if (!generatedDescription || typeof generatedDescription !== 'object') return ''
    
    return generatedDescription.title || ''
  }

  const getHighlights = () => {
    if (!generatedDescription || typeof generatedDescription !== 'object') return []
    
    return generatedDescription.highlights || []
  }

  const getFeatures = () => {
    if (!generatedDescription || typeof generatedDescription !== 'object') return []
    
    return generatedDescription.features || []
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Gerador de Descrição IA
          </h3>
          {propertyTitle && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Para: {propertyTitle}
            </p>
          )}
        </div>
        <Button
          onClick={handleGenerate}
          disabled={isLoading || isGenerating}
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
        >
          {isLoading || isGenerating ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Wand2 className="h-4 w-4 mr-2" />
          )}
          Gerar com IA
        </Button>
      </div>

      {/* Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tipo de Descrição</CardTitle>
          <CardDescription>
            Escolha o tipo de descrição que melhor se adequa ao seu uso
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              className={cn(
                "p-4 border rounded-lg cursor-pointer transition-all",
                selectedType === 'full' 
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" 
                  : "border-gray-200 hover:border-gray-300"
              )}
              onClick={() => setSelectedType('full')}
            >
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <span className="font-medium">Completa</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Descrição detalhada com destaques e features
              </p>
            </div>

            <div
              className={cn(
                "p-4 border rounded-lg cursor-pointer transition-all",
                selectedType === 'seo' 
                  ? "border-green-500 bg-green-50 dark:bg-green-900/20" 
                  : "border-gray-200 hover:border-gray-300"
              )}
              onClick={() => setSelectedType('seo')}
            >
              <div className="flex items-center space-x-2">
                <Search className="h-5 w-5 text-green-600" />
                <span className="font-medium">SEO</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Otimizada para mecanismos de busca
              </p>
            </div>

            <div
              className={cn(
                "p-4 border rounded-lg cursor-pointer transition-all",
                selectedType === 'portal' 
                  ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20" 
                  : "border-gray-200 hover:border-gray-300"
              )}
              onClick={() => setSelectedType('portal')}
            >
              <div className="flex items-center space-x-2">
                <ExternalLink className="h-5 w-5 text-purple-600" />
                <span className="font-medium">Portal</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                Específica para portais imobiliários
              </p>
            </div>
          </div>

          {/* Portal Selection */}
          {selectedType === 'portal' && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selecione o Portal
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {portals.map(portal => (
                  <div
                    key={portal.id}
                    className={cn(
                      "p-3 border rounded-lg cursor-pointer transition-all text-center",
                      selectedPortal === portal.id 
                        ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20" 
                        : "border-gray-200 hover:border-gray-300"
                    )}
                    onClick={() => setSelectedPortal(portal.id)}
                  >
                    <div className="text-lg mb-1">{portal.icon}</div>
                    <div className="text-sm font-medium">{portal.name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-800 dark:text-red-200">
            Erro ao gerar descrição: {error}
          </p>
        </div>
      )}

      {/* Generated Description */}
      {generatedDescription && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center">
                <Sparkles className="h-5 w-5 mr-2 text-purple-600" />
                Descrição Gerada
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                disabled={copied}
              >
                {copied ? (
                  <Check className="h-4 w-4 mr-2 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4 mr-2" />
                )}
                {copied ? 'Copiado!' : 'Copiar'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Title */}
            {getDescriptionTitle() && (
              <div>
                <h4 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">
                  {getDescriptionTitle()}
                </h4>
              </div>
            )}

            {/* Main Description */}
            <div>
              <Textarea
                value={getDescriptionText()}
                readOnly
                className="min-h-[120px] resize-none"
                placeholder="Descrição será gerada aqui..."
              />
            </div>

            {/* Highlights */}
            {getHighlights().length > 0 && (
              <div>
                <h5 className="font-medium text-gray-900 dark:text-white mb-2">Destaques:</h5>
                <div className="flex flex-wrap gap-2">
                  {getHighlights().map((highlight, index) => (
                    <Badge key={index} variant="secondary" className="text-sm">
                      {highlight}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Features */}
            {getFeatures().length > 0 && (
              <div>
                <h5 className="font-medium text-gray-900 dark:text-white mb-2">Características:</h5>
                <div className="flex flex-wrap gap-2">
                  {getFeatures().map((feature, index) => (
                    <Badge key={index} variant="outline" className="text-sm">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Info */}
            {typeof generatedDescription === 'object' && generatedDescription && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <h6 className="font-medium text-gray-700 dark:text-gray-300 mb-1">Localização:</h6>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {generatedDescription.location}
                  </p>
                </div>
                <div>
                  <h6 className="font-medium text-gray-700 dark:text-gray-300 mb-1">Preço:</h6>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {generatedDescription.price}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <h6 className="font-medium text-gray-700 dark:text-gray-300 mb-1">Call to Action:</h6>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {generatedDescription.callToAction}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Current Description */}
      {currentDescription && !generatedDescription && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Descrição Atual</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={currentDescription}
              readOnly
              className="min-h-[100px] resize-none"
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

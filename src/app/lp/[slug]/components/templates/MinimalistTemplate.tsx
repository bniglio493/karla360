'use client'

import { ShowcaseWithProperty } from '@/types/db'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Home, 
  MapPin, 
  Bed, 
  Bath, 
  Square, 
  Car, 
  Phone, 
  Mail,
  Share2,
  Heart,
  Target
} from 'lucide-react'

interface MinimalistTemplateProps {
  showcase: ShowcaseWithProperty
}

export function MinimalistTemplate({ showcase }: MinimalistTemplateProps) {
  const property = showcase.property
  const content = showcase.content

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Propriedade não encontrada</h1>
          <p className="text-gray-600 mt-2">Esta propriedade não está mais disponível.</p>
        </div>
      </div>
    )
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  const handleContact = () => {
    if (typeof window !== 'undefined' && (window as any).fbq) {
      (window as any).fbq('track', 'Contact')
    }
    
    const phone = '5511999999999'
    const message = `Olá! Tenho interesse na propriedade: ${property.title}`
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-gray-900" />
              <span className="ml-2 text-xl font-medium text-gray-900">KARLA360</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <Share2 className="h-4 w-4 mr-2" />
                Compartilhar
              </Button>
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <Heart className="h-4 w-4 mr-2" />
                Favoritar
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-6">
                <h1 className="text-4xl lg:text-5xl font-light text-gray-900 leading-tight">
                  {content?.headline || property.title}
                </h1>
                <p className="text-lg text-gray-600 leading-relaxed">
                  {content?.subheadline || property.description}
                </p>
                <div className="flex items-center space-x-2 text-gray-500">
                  <MapPin className="h-4 w-4" />
                  <span>{property.address}</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="text-2xl font-light text-gray-900">
                    {formatPrice(property.price)}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Preço</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-light text-gray-900">
                    {property.bedrooms}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Quartos</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-light text-gray-900">
                    {property.bathrooms}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Banheiros</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-light text-gray-900">
                    {property.area}m²
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Área</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {content?.features?.map((feature: string, index: number) => (
                  <Badge key={index} variant="outline" className="border-gray-300 text-gray-700">
                    {feature}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleContact}
                  size="lg"
                  className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-3 font-medium"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  {content?.cta || 'Agendar Visita'}
                </Button>
                <Button variant="outline" size="lg" className="px-8 py-3 font-medium">
                  <Mail className="h-4 w-4 mr-2" />
                  Enviar Mensagem
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-w-4 aspect-h-3 rounded-lg overflow-hidden bg-gray-100">
                {property.images && property.images.length > 0 ? (
                  <img
                    src={property.images[0]}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Home className="h-16 w-16 text-gray-400" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-light text-gray-900 mb-4">
              Características
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {content?.description || 'Foco no essencial para uma vida funcional'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <Bed className="h-8 w-8 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {property.bedrooms} Quarto{property.bedrooms > 1 ? 's' : ''}
              </h3>
              <p className="text-gray-600">Funcionais e bem iluminados</p>
            </div>

            <div className="text-center p-6">
              <Bath className="h-8 w-8 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {property.bathrooms} Banheiro{property.bathrooms > 1 ? 's' : ''}
              </h3>
              <p className="text-gray-600">Práticos e eficientes</p>
            </div>

            <div className="text-center p-6">
              <Square className="h-8 w-8 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {property.area}m²
              </h3>
              <p className="text-gray-600">Área otimizada</p>
            </div>

            <div className="text-center p-6">
              <Car className="h-8 w-8 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Garagem
              </h3>
              <p className="text-gray-600">Vagas disponíveis</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-light text-white mb-6">
            Interessado nesta propriedade?
          </h2>
          <p className="text-lg text-gray-300 mb-12 max-w-2xl mx-auto">
            Entre em contato conosco para agendar uma visita
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={handleContact}
              size="lg"
              className="bg-white text-gray-900 hover:bg-gray-100 px-8 py-3 font-medium"
            >
              <Phone className="h-4 w-4 mr-2" />
              Agendar Visita
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-white text-white hover:bg-white hover:text-gray-900 px-8 py-3 font-medium"
            >
              <Mail className="h-4 w-4 mr-2" />
              Enviar Mensagem
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <Target className="h-6 w-6 text-gray-900" />
                <span className="ml-2 text-lg font-medium text-gray-900">KARLA360</span>
              </div>
              <p className="text-gray-600">
                Sua parceira em soluções imobiliárias inteligentes.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Contato</h3>
              <div className="space-y-2 text-gray-600">
                <p>📞 (11) 99999-9999</p>
                <p>✉️ contato@karla360.com</p>
                <p>📍 São Paulo, SP</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Sobre</h3>
              <p className="text-gray-600">
                Plataforma completa para corretores e imobiliárias, 
                com IA integrada para maximizar conversões.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-8 pt-8 text-center text-gray-500">
            <p>&copy; 2025 KARLA360. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

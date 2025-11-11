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
  Eye
} from 'lucide-react'

interface ModernTemplateProps {
  showcase: ShowcaseWithProperty
}

export function ModernTemplate({ showcase }: ModernTemplateProps) {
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
    // Track conversion
    if (typeof window !== 'undefined' && (window as any).fbq) {
      (window as any).fbq('track', 'Contact')
    }
    
    // Open WhatsApp or contact form
    const phone = '5511999999999' // This should come from user settings
    const message = `Olá! Tenho interesse na propriedade: ${property.title}`
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Home className="h-8 w-8 text-green-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">KARLA360</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Compartilhar
              </Button>
              <Button variant="outline" size="sm">
                <Heart className="h-4 w-4 mr-2" />
                Favoritar
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-green-50 to-blue-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                  {content?.headline || property.title}
                </h1>
                <p className="text-xl text-gray-600">
                  {content?.subheadline || property.description}
                </p>
                <div className="flex items-center space-x-2 text-green-600">
                  <MapPin className="h-5 w-5" />
                  <span className="font-medium">{property.address}</span>
                </div>
              </div>

              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    {formatPrice(property.price)}
                  </div>
                  <div className="text-sm text-gray-500">Preço</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {property.bedrooms}
                  </div>
                  <div className="text-sm text-gray-500">Quartos</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {property.bathrooms}
                  </div>
                  <div className="text-sm text-gray-500">Banheiros</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {property.area}m²
                  </div>
                  <div className="text-sm text-gray-500">Área</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {content?.features?.map((feature: string, index: number) => (
                  <Badge key={index} variant="secondary" className="bg-green-100 text-green-800">
                    {feature}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleContact}
                  size="lg"
                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
                >
                  <Phone className="h-5 w-5 mr-2" />
                  {content?.cta || 'Agendar Visita'}
                </Button>
                <Button variant="outline" size="lg" className="px-8 py-3">
                  <Mail className="h-5 w-5 mr-2" />
                  Enviar Mensagem
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-w-16 aspect-h-12 rounded-2xl overflow-hidden shadow-2xl">
                {property.images && property.images.length > 0 ? (
                  <img
                    src={property.images[0]}
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <Home className="h-24 w-24 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-lg">
                <Eye className="h-5 w-5 text-gray-600" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Características da Propriedade
            </h2>
            <p className="text-lg text-gray-600">
              {content?.description || 'Descubra todos os detalhes desta propriedade única'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <Bed className="h-8 w-8 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {property.bedrooms} Quarto{property.bedrooms > 1 ? 's' : ''}
              </h3>
              <p className="text-gray-600">Amplos e bem iluminados</p>
            </div>

            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <Bath className="h-8 w-8 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {property.bathrooms} Banheiro{property.bathrooms > 1 ? 's' : ''}
              </h3>
              <p className="text-gray-600">Modernos e funcionais</p>
            </div>

            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <Square className="h-8 w-8 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {property.area}m²
              </h3>
              <p className="text-gray-600">Área total construída</p>
            </div>

            <div className="text-center p-6 bg-gray-50 rounded-xl">
              <Car className="h-8 w-8 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Garagem
              </h3>
              <p className="text-gray-600">Vagas disponíveis</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-green-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Interessado nesta propriedade?
          </h2>
          <p className="text-xl text-green-100 mb-8">
            Entre em contato conosco para agendar uma visita
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={handleContact}
              size="lg"
              className="bg-white text-green-600 hover:bg-gray-100 px-8 py-3"
            >
              <Phone className="h-5 w-5 mr-2" />
              Agendar Visita
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-white text-white hover:bg-white hover:text-green-600 px-8 py-3"
            >
              <Mail className="h-5 w-5 mr-2" />
              Enviar Mensagem
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <Home className="h-8 w-8 text-green-600" />
                <span className="ml-2 text-xl font-bold">KARLA360</span>
              </div>
              <p className="text-gray-400">
                Sua parceira em soluções imobiliárias inteligentes.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Contato</h3>
              <div className="space-y-2 text-gray-400">
                <p>📞 (11) 99999-9999</p>
                <p>✉️ contato@karla360.com</p>
                <p>📍 São Paulo, SP</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Sobre</h3>
              <p className="text-gray-400">
                Plataforma completa para corretores e imobiliárias, 
                com IA integrada para maximizar conversões.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 KARLA360. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

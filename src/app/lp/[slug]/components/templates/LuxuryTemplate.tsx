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
  Star,
  Crown
} from 'lucide-react'

interface LuxuryTemplateProps {
  showcase: ShowcaseWithProperty
}

export function LuxuryTemplate({ showcase }: LuxuryTemplateProps) {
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center">
              <Crown className="h-10 w-10 text-yellow-500" />
              <span className="ml-3 text-2xl font-bold text-white">KARLA360</span>
              <Badge className="ml-4 bg-yellow-500 text-black">LUXURY</Badge>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" className="border-gray-600 text-white hover:bg-gray-700">
                <Share2 className="h-4 w-4 mr-2" />
                Compartilhar
              </Button>
              <Button variant="outline" size="sm" className="border-gray-600 text-white hover:bg-gray-700">
                <Heart className="h-4 w-4 mr-2" />
                Favoritar
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center">
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent z-10"></div>
        <div className="absolute inset-0">
          {property.images && property.images.length > 0 ? (
            <img
              src={property.images[0]}
              alt={property.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
              <Home className="h-32 w-32 text-gray-400" />
            </div>
          )}
        </div>
        
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-2 mb-6">
              <Star className="h-6 w-6 text-yellow-500" />
              <span className="text-yellow-500 font-semibold">PROPRIEDADE EXCLUSIVA</span>
            </div>
            
            <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {content?.headline || property.title}
            </h1>
            
            <p className="text-xl text-gray-200 mb-8 leading-relaxed">
              {content?.subheadline || property.description}
            </p>

            <div className="flex items-center space-x-2 text-yellow-400 mb-8">
              <MapPin className="h-6 w-6" />
              <span className="text-lg font-medium">{property.address}</span>
            </div>

            <div className="grid grid-cols-4 gap-6 mb-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-500">
                  {formatPrice(property.price)}
                </div>
                <div className="text-sm text-gray-300">Valor</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">
                  {property.bedrooms}
                </div>
                <div className="text-sm text-gray-300">Quartos</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">
                  {property.bathrooms}
                </div>
                <div className="text-sm text-gray-300">Banheiros</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">
                  {property.area}m²
                </div>
                <div className="text-sm text-gray-300">Área</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mb-8">
              {content?.features?.map((feature: string, index: number) => (
                <Badge key={index} className="bg-yellow-500 text-black font-semibold px-4 py-2">
                  {feature}
                </Badge>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={handleContact}
                size="lg"
                className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-8 py-4 text-lg"
              >
                <Phone className="h-6 w-6 mr-3" />
                {content?.cta || 'Agendar Visita Exclusiva'}
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black px-8 py-4 text-lg"
              >
                <Mail className="h-6 w-6 mr-3" />
                Solicitar Informações
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-6">
              Exclusividade e Sofisticação
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              {content?.description || 'Descubra todos os detalhes desta propriedade única'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-8 bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-2xl backdrop-blur-sm border border-yellow-500/30">
              <Bed className="h-12 w-12 text-yellow-500 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-3">
                {property.bedrooms} Quarto{property.bedrooms > 1 ? 's' : ''}
              </h3>
              <p className="text-gray-300">Suítes master com acabamentos nobres</p>
            </div>

            <div className="text-center p-8 bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-2xl backdrop-blur-sm border border-yellow-500/30">
              <Bath className="h-12 w-12 text-yellow-500 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-3">
                {property.bathrooms} Banheiro{property.bathrooms > 1 ? 's' : ''}
              </h3>
              <p className="text-gray-300">Acabamentos em mármore e granito</p>
            </div>

            <div className="text-center p-8 bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-2xl backdrop-blur-sm border border-yellow-500/30">
              <Square className="h-12 w-12 text-yellow-500 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-3">
                {property.area}m²
              </h3>
              <p className="text-gray-300">Área generosa e bem distribuída</p>
            </div>

            <div className="text-center p-8 bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-2xl backdrop-blur-sm border border-yellow-500/30">
              <Car className="h-12 w-12 text-yellow-500 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-3">
                Garagem
              </h3>
              <p className="text-gray-300">Vagas cobertas e seguras</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-yellow-500 to-yellow-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-black mb-6">
            Interessado nesta propriedade exclusiva?
          </h2>
          <p className="text-xl text-black/80 mb-12 max-w-3xl mx-auto">
            Entre em contato conosco para agendar uma visita privada e exclusiva
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button 
              onClick={handleContact}
              size="lg"
              className="bg-black text-yellow-500 hover:bg-gray-900 px-12 py-4 text-xl font-bold"
            >
              <Phone className="h-6 w-6 mr-3" />
              Agendar Visita Exclusiva
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-black text-black hover:bg-black hover:text-yellow-500 px-12 py-4 text-xl font-bold"
            >
              <Mail className="h-6 w-6 mr-3" />
              Solicitar Informações
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="flex items-center mb-6">
                <Crown className="h-10 w-10 text-yellow-500" />
                <span className="ml-3 text-2xl font-bold">KARLA360</span>
                <Badge className="ml-4 bg-yellow-500 text-black">LUXURY</Badge>
              </div>
              <p className="text-gray-400 text-lg">
                Sua parceira em soluções imobiliárias de luxo.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-6 text-yellow-500">Contato Exclusivo</h3>
              <div className="space-y-3 text-gray-400">
                <p className="text-lg">📞 (11) 99999-9999</p>
                <p className="text-lg">✉️ luxury@karla360.com</p>
                <p className="text-lg">📍 São Paulo, SP</p>
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-6 text-yellow-500">Sobre</h3>
              <p className="text-gray-400 text-lg">
                Plataforma premium para corretores e imobiliárias, 
                com IA integrada para maximizar conversões de alto valor.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p className="text-lg">&copy; 2025 KARLA360. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  ArrowLeft,
  Edit,
  Upload,
  Image as ImageIcon,
  Video,
  Trash2,
  Loader2
} from 'lucide-react'
import { PropertyImagesManager } from '@/components/properties/property-images-manager'
import toast from 'react-hot-toast'

export default function PropertyDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const propertyId = params.id as string

  const [property, setProperty] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchProperty()
  }, [propertyId])

  const fetchProperty = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/properties/${propertyId}`)
      if (!response.ok) throw new Error('Erro ao carregar propriedade')
      const data = await response.json()
      setProperty(data)
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao carregar propriedade')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!property) {
    return (
      <div className="p-6">
        <p className="text-center text-gray-500">Propriedade não encontrada</p>
      </div>
    )
  }

  return (
    <div className="px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => router.push('/dashboard/corretor/properties')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{property.title}</h1>
            <p className="text-gray-600">{property.property_code || property.id}</p>
          </div>
        </div>
        <Button onClick={() => router.push(`/dashboard/corretor/properties?edit=${propertyId}`)}>
          <Edit className="h-4 w-4 mr-2" />
          Editar Propriedade
        </Button>
      </div>

      {/* Mídia - Imagens */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            Fotos da Propriedade
          </CardTitle>
          <CardDescription>
            Gerencie as fotos desta propriedade. Máximo de 20 fotos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PropertyImagesManager propertyId={propertyId} />
        </CardContent>
      </Card>

      {/* Mídia - Vídeos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            Vídeos da Propriedade
          </CardTitle>
          <CardDescription>
            Gerencie os vídeos desta propriedade. Máximo de 5 vídeos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-8 border-2 border-dashed rounded-lg text-center">
            <Video className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-lg font-medium mb-2">Upload de Vídeos</p>
            <p className="text-sm text-gray-500 mb-4">
              Em breve você poderá fazer upload de vídeos aqui
            </p>
            <Button variant="outline" disabled>
              <Upload className="h-4 w-4 mr-2" />
              Escolher Vídeo (Em breve)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Informações */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <strong>Status:</strong> {property.status}
            </div>
            <div>
              <strong>Tipo:</strong> {property.type}
            </div>
            <div>
              <strong>Área:</strong> {property.area}m²
            </div>
            <div>
              <strong>Quartos:</strong> {property.bedrooms}
            </div>
            <div>
              <strong>Banheiros:</strong> {property.bathrooms}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Localização</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <strong>Cidade:</strong> {property.city}
            </div>
            <div>
              <strong>Estado:</strong> {property.state}
            </div>
            <div>
              <strong>Bairro:</strong> {property.neighborhood || '-'}
            </div>
            <div>
              <strong>CEP:</strong> {property.zip_code || '-'}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


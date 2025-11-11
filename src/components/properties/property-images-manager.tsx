'use client'

import { useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { usePropertyImages } from '@/hooks/use-property-images'
import { PropertyImageUpload } from './property-image-upload'
import { PropertyImageGallery } from './property-image-gallery'
import { Image, Upload } from 'lucide-react'

interface PropertyImagesManagerProps {
  propertyId: string
}

export function PropertyImagesManager({ propertyId }: PropertyImagesManagerProps) {
  const {
    images,
    isLoading,
    error,
    fetchImages,
    deleteImage,
    setCoverImage,
    reorderImages
  } = usePropertyImages()

  // Buscar imagens ao montar
  useEffect(() => {
    if (propertyId) {
      fetchImages(propertyId)
    }
  }, [propertyId])

  const handleUploadComplete = () => {
    fetchImages(propertyId)
  }

  const handleDelete = async (imageId: string) => {
    await deleteImage(propertyId, imageId)
  }

  const handleSetCover = async (imageId: string) => {
    await setCoverImage(propertyId, imageId)
  }

  const handleReorder = async (imageOrders: { id: string; order_index: number }[]) => {
    await reorderImages(propertyId, imageOrders)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Image className="h-5 w-5" />
          Fotos da Propriedade
        </CardTitle>
        <CardDescription>
          Gerencie as fotos desta propriedade. Máximo de 20 fotos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="gallery" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="gallery" className="gap-2">
              <Image className="h-4 w-4" />
              Galeria ({images.length}/20)
            </TabsTrigger>
            <TabsTrigger value="upload" className="gap-2">
              <Upload className="h-4 w-4" />
              Upload
            </TabsTrigger>
          </TabsList>

          <TabsContent value="gallery" className="mt-6">
            <PropertyImageGallery
              images={images}
              isLoading={isLoading}
              onDelete={handleDelete}
              onSetCover={handleSetCover}
              onReorder={handleReorder}
            />
          </TabsContent>

          <TabsContent value="upload" className="mt-6">
            <PropertyImageUpload
              propertyId={propertyId}
              onUploadComplete={handleUploadComplete}
              currentImageCount={images.length}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}


'use client'

import { useState, useEffect } from 'react'
import { Trash2, Star, GripVertical, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PropertyImage } from '@/hooks/use-property-images'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { cn } from '@/lib/utils'

interface PropertyImageGalleryProps {
  images: PropertyImage[]
  isLoading?: boolean
  onDelete?: (imageId: string) => Promise<void>
  onSetCover?: (imageId: string) => Promise<void>
  onReorder?: (imageOrders: { id: string; order_index: number }[]) => Promise<void>
}

export function PropertyImageGallery({
  images,
  isLoading = false,
  onDelete,
  onSetCover,
  onReorder
}: PropertyImageGalleryProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [imageToDelete, setImageToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Debug: log das imagens recebidas
  useEffect(() => {
    // Removido log excessivo
    const coverImage = images.find(img => img.is_cover)
    console.log('📸 [PropertyImageGallery] Imagem de capa:', coverImage ? coverImage.filename : 'Nenhuma')
  }, [images])

  const handleDeleteClick = (imageId: string) => {
    setImageToDelete(imageId)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!imageToDelete || !onDelete) return

    setIsDeleting(true)
    setError(null)

    try {
      await onDelete(imageToDelete)
      setDeleteDialogOpen(false)
      setImageToDelete(null)
    } catch (err) {
      console.error('Erro ao deletar:', err)
      setError(err instanceof Error ? err.message : 'Erro ao deletar imagem')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSetCover = async (imageId: string) => {
    if (!onSetCover) return

    setError(null)

    try {
      await onSetCover(imageId)
    } catch (err) {
      console.error('Erro ao definir capa:', err)
      setError(err instanceof Error ? err.message : 'Erro ao definir capa')
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (images.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
        <p className="text-gray-500 dark:text-gray-400">
          Nenhuma foto enviada ainda
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
          Use o formulário acima para adicionar fotos
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      {/* Gallery Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <div
            key={image.id}
            className={cn(
              "group relative aspect-square rounded-lg overflow-hidden border-2 transition-all",
              image.is_cover 
                ? "border-primary ring-4 ring-primary ring-offset-2 shadow-lg" 
                : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
            )}
          >
            {/* Image */}
            <img
              src={image.url}
              alt={image.filename}
              className="w-full h-full object-cover"
            />

            {/* Cover Badge - sempre visível quando é capa */}
            {image.is_cover && (
              <Badge className="absolute top-2 left-2 bg-primary text-white shadow-lg z-20">
                <Star className="h-3 w-3 mr-1 fill-current" />
                Capa
              </Badge>
            )}

            {/* Overlay on Hover */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 z-10">

              {/* Order Badge */}
              <Badge variant="secondary" className="absolute top-2 right-2">
                #{index + 1}
              </Badge>

              {/* Actions */}
              <div className="flex gap-2">
                {!image.is_cover && onSetCover && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleSetCover(image.id)}
                    title="Definir como capa"
                  >
                    <Star className="h-4 w-4" />
                  </Button>
                )}

                {onDelete && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteClick(image.id)}
                    title="Deletar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* File Info */}
              <div className="absolute bottom-2 left-2 right-2 text-white text-xs">
                <p className="truncate font-medium">{image.filename}</p>
                <p className="text-gray-300">
                  {formatFileSize(image.size)}
                  {image.format && ` • ${image.format.toUpperCase()}`}
                </p>
              </div>
            </div>

            {/* Drag Handle (for future reorder feature) */}
            {onReorder && (
              <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 cursor-move">
                <GripVertical className="h-5 w-5 text-white drop-shadow-lg" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Image Count */}
      <div className="text-sm text-gray-500 dark:text-gray-400 text-center">
        {images.length} foto(s) • {images.filter(img => img.is_cover).length > 0 ? '1 capa definida' : 'Nenhuma capa definida'}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar foto?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. A foto será permanentemente removida do sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deletando...
                </>
              ) : (
                'Deletar'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}


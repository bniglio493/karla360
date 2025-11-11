'use client'

import { useState, useRef, useCallback } from 'react'
import { Upload, X, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface PropertyImageUploadProps {
  propertyId: string
  onUploadComplete?: () => void
  maxFiles?: number
  currentImageCount?: number
}

export function PropertyImageUpload({
  propertyId,
  onUploadComplete,
  maxFiles = 20,
  currentImageCount = 0
}: PropertyImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const remainingSlots = maxFiles - currentImageCount
  const canUploadMore = remainingSlots > 0

  const validateFile = (file: File): string | null => {
    // Validar tipo
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic']
    if (!allowedTypes.includes(file.type)) {
      return `${file.name}: Tipo não suportado. Use JPG, PNG, WEBP ou HEIC.`
    }

    // Validar tamanho (10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return `${file.name}: Arquivo muito grande. Máximo: 10MB.`
    }

    return null
  }

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return

    const fileArray = Array.from(files)
    const validFiles: File[] = []
    const errors: string[] = []

    // Validar cada arquivo
    for (const file of fileArray) {
      const error = validateFile(file)
      if (error) {
        errors.push(error)
      } else {
        validFiles.push(file)
      }
    }

    // Verificar limite
    const totalFiles = selectedFiles.length + validFiles.length
    if (totalFiles > remainingSlots) {
      errors.push(`Você pode adicionar no máximo ${remainingSlots} imagens.`)
      return
    }

    // Mostrar erros
    if (errors.length > 0) {
      setError(errors.join('\n'))
      setTimeout(() => setError(null), 5000)
    }

    // Adicionar arquivos válidos
    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles])
      setError(null)
    }
  }, [selectedFiles, remainingSlots])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }, [handleFiles])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files)
  }, [handleFiles])

  const removeFile = useCallback((index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }, [])

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return

    setIsUploading(true)
    setUploadProgress(0)
    setError(null)
    setSuccess(false)

    try {
      const formData = new FormData()
      selectedFiles.forEach(file => {
        formData.append('images', file)
      })

      // Simular progresso
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90))
      }, 200)

      const response = await fetch(`/api/properties/${propertyId}/images`, {
        method: 'POST',
        body: formData
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao fazer upload')
      }

      const data = await response.json()

      // Sucesso
      setSuccess(true)
      setSelectedFiles([])
      
      // Mostrar warning se houver falhas
      if (data.failed > 0) {
        setError(`${data.uploaded} enviadas, ${data.failed} falharam`)
      }

      // Callback - aguardar um pouco para garantir que o arquivo está disponível
      if (onUploadComplete) {
        // Aguardar 1 segundo para garantir que o arquivo está disponível no storage
        setTimeout(() => {
          onUploadComplete()
        }, 1000)
      }

      // Limpar mensagens
      setTimeout(() => {
        setSuccess(false)
        setError(null)
      }, 3000)

    } catch (err) {
      console.error('Erro ao fazer upload:', err)
      setError(err instanceof Error ? err.message : 'Erro ao fazer upload')
      setUploadProgress(0)
    } finally {
      setIsUploading(false)
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
          isDragging 
            ? "border-primary bg-primary/5" 
            : "border-gray-300 dark:border-gray-700",
          !canUploadMore && "opacity-50 cursor-not-allowed"
        )}
      >
        <Upload className={cn(
          "mx-auto h-12 w-12 mb-4",
          isDragging ? "text-primary" : "text-gray-400"
        )} />
        
        {canUploadMore ? (
          <>
            <p className="text-lg font-medium mb-2">
              Arraste suas fotos aqui
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              ou clique para selecionar
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              Selecionar Arquivos
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/jpg,image/png,image/webp,image/heic"
              onChange={handleFileSelect}
              className="hidden"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
              JPG, PNG, WEBP ou HEIC • Máximo 10MB por arquivo • {remainingSlots} vagas restantes
            </p>
          </>
        ) : (
          <>
            <p className="text-lg font-medium mb-2 text-gray-500">
              Limite de {maxFiles} fotos atingido
            </p>
            <p className="text-sm text-gray-400">
              Delete algumas fotos para adicionar novas
            </p>
          </>
        )}
      </div>

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">
              {selectedFiles.length} arquivo(s) selecionado(s)
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedFiles([])}
              disabled={isUploading}
            >
              Limpar todos
            </Button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {selectedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(index)}
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Button */}
      {selectedFiles.length > 0 && (
        <Button
          type="button"
          onClick={handleUpload}
          disabled={isUploading}
          className="w-full"
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Enviando... {uploadProgress}%
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              Enviar {selectedFiles.length} foto(s)
            </>
          )}
        </Button>
      )}

      {/* Messages */}
      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800 dark:text-red-200 whitespace-pre-line">{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
          <p className="text-sm text-green-800 dark:text-green-200">
            Fotos enviadas com sucesso!
          </p>
        </div>
      )}
    </div>
  )
}


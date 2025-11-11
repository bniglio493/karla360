'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { 
  X, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Play, 
  Pause, 
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2
} from 'lucide-react'
import { MediaInfo } from '@/lib/unified-types'

interface MediaViewerProps {
  isOpen: boolean
  onClose: () => void
  mediaInfo: MediaInfo
  messageType: string
  messageContent: string
}

export function MediaViewer({ 
  isOpen, 
  onClose, 
  mediaInfo, 
  messageType, 
  messageContent 
}: MediaViewerProps) {
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Reset states when opening
  useEffect(() => {
    if (isOpen) {
      setZoom(1)
      setRotation(0)
      setIsPlaying(false)
      setIsMuted(false)
      setIsFullscreen(false)
    }
  }, [isOpen])

  if (!isOpen || !mediaInfo) return null

  const handleDownload = () => {
    if (mediaInfo.url) {
      const link = document.createElement('a')
      link.href = mediaInfo.url
      link.download = mediaInfo.fileName || `media-${Date.now()}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3))
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.25))
  const handleRotate = () => setRotation(prev => (prev + 90) % 360)
  const handleTogglePlay = () => setIsPlaying(prev => !prev)
  const handleToggleMute = () => setIsMuted(prev => !prev)
  const handleToggleFullscreen = () => setIsFullscreen(prev => !prev)

  const formatFileSize = (bytes: number) => {
    if (!bytes) return ''
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`
  }

  const formatDuration = (seconds: number) => {
    if (!seconds) return ''
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
      {/* Header */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
        <div className="text-white">
          <h3 className="text-lg font-semibold">
            {messageType === 'image' ? '📷 Imagem' : 
             messageType === 'video' ? '🎥 Vídeo' : 
             messageType === 'audio' ? '🎵 Áudio' : 
             messageType === 'document' ? '📄 Documento' : '📎 Mídia'}
          </h3>
          <p className="text-sm text-gray-300">
            {mediaInfo.fileName || 'Arquivo sem nome'}
            {mediaInfo.fileLength && ` • ${formatFileSize(mediaInfo.fileLength)}`}
            {mediaInfo.seconds && ` • ${formatDuration(mediaInfo.seconds)}`}
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownload}
            className="text-white hover:bg-white/20"
          >
            <Download className="h-4 w-4 mr-2" />
            Baixar
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleToggleFullscreen}
            className="text-white hover:bg-white/20"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Media Content */}
      <div className="flex-1 flex items-center justify-center w-full h-full">
        {messageType === 'image' && (mediaInfo.url || (mediaInfo as any).thumbnail) && (
          <div className="relative w-full h-full flex items-center justify-center">
            <img
              src={(() => {
                // 1. Priorizar storage_path do Supabase (melhor qualidade)
                if ((mediaInfo as any).storage_path) {
                  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
                  return `${supabaseUrl}/storage/v1/object/public/messages/${(mediaInfo as any).storage_path}`;
                }
                
                // 2. Se não tem storage_path, tentar URL direta (não WhatsApp)
                const url = mediaInfo.url || (mediaInfo as any).thumbnail;
                if (url && !url.includes('mmg.whatsapp.net')) {
                  return url;
                }
                
                // 3. Tentar proxy para WhatsApp
                if (url?.includes('mmg.whatsapp.net')) {
                  return `/api/proxy-media?url=${encodeURIComponent(url)}`;
                }
                
                // 4. Por último, tentar thumbnail base64
                if ((mediaInfo as any).thumbnail?.startsWith('data:image/')) {
                  return (mediaInfo as any).thumbnail;
                }
                
                return url;
              })()}
              alt="Imagem"
              className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg shadow-2xl"
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transition: 'transform 0.3s ease'
              }}
              onError={(e) => {
                const img = e.currentTarget as HTMLImageElement;
                const retryCount = parseInt(img.dataset.retryCount || '0');
                
                // Limita a 2 tentativas para evitar loops infinitos
                if (retryCount < 2) {
                  img.dataset.retryCount = (retryCount + 1).toString();
                  
                  // Se URL falhar, tenta thumbnail
                  const fallbackUrl = (mediaInfo as any).thumbnail || mediaInfo.url
                  if (fallbackUrl && img.src !== fallbackUrl) {
                    const proxyUrl = fallbackUrl?.includes('mmg.whatsapp.net') 
                      ? `/api/proxy-media?url=${encodeURIComponent(fallbackUrl)}`
                      : fallbackUrl
                    img.src = proxyUrl
                  } else {
                    img.style.display = 'none'
                  }
                } else {
                  // Após 2 tentativas, esconde a imagem
                  img.style.display = 'none'
                }
              }}
            />
            
            {/* Image Controls */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-2 bg-black/50 rounded-lg px-4 py-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleZoomOut}
                className="text-white hover:bg-white/20"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-white text-sm px-2">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleZoomIn}
                className="text-white hover:bg-white/20"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <div className="w-px h-6 bg-white/30 mx-2" />
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRotate}
                className="text-white hover:bg-white/20"
              >
                <RotateCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {messageType === 'video' && mediaInfo.url && (
          <div className="relative max-w-full max-h-full">
            <video
              src={mediaInfo.url}
              controls
              autoPlay={isPlaying}
              muted={isMuted}
              className="max-w-full max-h-full rounded-lg shadow-2xl"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={(e) => {
                console.error('Erro ao carregar vídeo:', mediaInfo.url)
                e.currentTarget.style.display = 'none'
              }}
            >
              Seu navegador não suporta vídeos.
            </video>
            
            {/* Video Controls */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center space-x-2 bg-black/50 rounded-lg px-4 py-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleTogglePlay}
                className="text-white hover:bg-white/20"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleToggleMute}
                className="text-white hover:bg-white/20"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        )}

        {messageType === 'audio' && mediaInfo.url && (
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <div className="text-center">
              <div className="h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Volume2 className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {messageContent.includes('[Mensagem de voz]') ? 'Mensagem de voz' : 'Áudio'}
              </h3>
              {mediaInfo.fileLength && (
                <p className="text-sm text-gray-500 mb-4">
                  {formatFileSize(mediaInfo.fileLength)}
                  {mediaInfo.seconds && ` • ${formatDuration(mediaInfo.seconds)}`}
                </p>
              )}
              <audio
                src={mediaInfo.url}
                controls
                className="w-full"
                onError={(e) => {
                  console.error('Erro ao carregar áudio:', mediaInfo.url)
                  e.currentTarget.style.display = 'none'
                }}
              >
                Seu navegador não suporta áudio.
              </audio>
            </div>
          </div>
        )}

        {messageType === 'document' && (
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <div className="text-center">
              <div className="h-20 w-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📄</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {mediaInfo.fileName || 'Documento'}
              </h3>
              {mediaInfo.fileLength && (
                <p className="text-sm text-gray-500 mb-4">
                  {formatFileSize(mediaInfo.fileLength)}
                </p>
              )}
              <p className="text-sm text-gray-600 mb-6">
                {messageContent.split('] ')[1] || 'Documento recebido'}
              </p>
              <div className="space-y-2">
                {mediaInfo.url && (
                  <Button
                    onClick={() => window.open(mediaInfo.url, '_blank')}
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Abrir Documento
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={handleDownload}
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Baixar
                </Button>
              </div>
            </div>
          </div>
        )}

        {!mediaInfo.url && (
          <div className="bg-white rounded-lg p-8 max-w-md w-full text-center">
            <div className="h-20 w-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📎</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Mídia não disponível
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              A URL da mídia não está disponível para visualização
            </p>
            <p className="text-xs text-gray-400">
              {messageContent}
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="absolute bottom-4 left-4 right-4 text-center">
        <p className="text-sm text-gray-300">
          {messageContent.split('] ')[1] || ''}
        </p>
      </div>
    </div>
  )
}

'use client'

import { cn } from '@/lib/utils'
import { Check, CheckCheck, Clock, Image, Video, FileText, Mic, MapPin, User, List, MessageSquare, Heart } from 'lucide-react'
import { Database } from '@/lib/database.types'

type Message = Database['public']['Tables']['messages']['Row']

interface MessageBubbleProps {
  message: Message
  isOwn: boolean
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SENT':
        return <Check className="h-3 w-3 text-gray-400" />
      case 'DELIVERED':
        return <CheckCheck className="h-3 w-3 text-gray-400" />
      case 'READ':
        return <CheckCheck className="h-3 w-3 text-blue-500" />
      default:
        return <Clock className="h-3 w-3 text-gray-400" />
    }
  }

  const formatTime = (timestamp: string) => {
    if (!timestamp) return 'agora'
    
    const date = new Date(timestamp)
    
    // Verificar se a data é válida
    if (isNaN(date.getTime())) {
      console.warn('Data inválida:', timestamp)
      return 'agora'
    }
    
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getMediaIcon = (content: string) => {
    if (content.includes('[Imagem]')) return <Image className="h-4 w-4" />
    if (content.includes('[Vídeo]')) return <Video className="h-4 w-4" />
    if (content.includes('[Documento]')) return <FileText className="h-4 w-4" />
    if (content.includes('[Áudio]') || content.includes('[Mensagem de voz]')) return <Mic className="h-4 w-4" />
    if (content.includes('[Localização]')) return <MapPin className="h-4 w-4" />
    if (content.includes('[Contato]')) return <User className="h-4 w-4" />
    if (content.includes('[Lista]')) return <List className="h-4 w-4" />
    if (content.includes('[Botões]')) return <MessageSquare className="h-4 w-4" />
    if (content.includes('[Reação]')) return <Heart className="h-4 w-4" />
    if (content.includes('[Sticker]')) return <Image className="h-4 w-4" />
    return null
  }

  const getMediaColor = (content: string) => {
    if (content.includes('[Imagem]')) return 'text-green-500'
    if (content.includes('[Vídeo]')) return 'text-purple-500'
    if (content.includes('[Documento]')) return 'text-blue-500'
    if (content.includes('[Áudio]') || content.includes('[Mensagem de voz]')) return 'text-orange-500'
    if (content.includes('[Localização]')) return 'text-red-500'
    if (content.includes('[Contato]')) return 'text-cyan-500'
    if (content.includes('[Lista]')) return 'text-indigo-500'
    if (content.includes('[Botões]')) return 'text-pink-500'
    if (content.includes('[Reação]')) return 'text-red-500'
    if (content.includes('[Sticker]')) return 'text-yellow-500'
    return 'text-gray-500'
  }

  const renderMediaContent = (content: string, mediaInfo?: any) => {
    const formatFileSize = (bytes: number) => {
      if (!bytes) return ''
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(1024))
      return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`
    }

    if (content.includes('[Imagem]')) {
      return (
        <div className="space-y-2">
          <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg border border-green-200 dark:border-green-700">
            <div className="flex-shrink-0">
              <Image className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">📷 Imagem</p>
              {mediaInfo?.fileLength && (
                <p className="text-xs text-green-600 dark:text-green-400">
                  {formatFileSize(mediaInfo.fileLength)}
                </p>
              )}
            </div>
          </div>
          {mediaInfo?.url && (
            <div className="relative">
              <img 
                src={mediaInfo.url} 
                alt="Imagem" 
                className="w-full max-w-sm rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => {
                  if (mediaInfo.url) {
                    window.open(mediaInfo.url, '_blank')
                  }
                }}
                onError={(e) => {
                  console.warn('Erro ao carregar imagem:', mediaInfo.url)
                  e.currentTarget.style.display = 'none'
                }}
              />
              <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                Clique para ampliar
              </div>
            </div>
          )}
          {!mediaInfo?.url && (
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                📷 Imagem recebida (URL não disponível)
              </p>
            </div>
          )}
        </div>
      )
    }
    if (content.includes('[Vídeo]')) {
      return (
        <div className="space-y-2">
          <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg border border-purple-200 dark:border-purple-700">
            <div className="flex-shrink-0">
              <Video className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-purple-800 dark:text-purple-200">🎥 Vídeo</p>
              {mediaInfo?.fileLength && (
                <p className="text-xs text-purple-600 dark:text-purple-400">
                  {formatFileSize(mediaInfo.fileLength)}
                  {mediaInfo?.seconds && ` • ${Math.floor(mediaInfo.seconds)}s`}
                </p>
              )}
            </div>
          </div>
          {mediaInfo?.url && (
            <div className="relative group">
              <video 
                src={mediaInfo.url} 
                className="w-full max-w-sm rounded-lg shadow-md hover:shadow-lg transition-shadow"
                controls
                preload="metadata"
                poster={mediaInfo.thumbnail || undefined}
                onError={(e) => {
                  console.warn('Erro ao carregar vídeo:', mediaInfo.url)
                  e.currentTarget.style.display = 'none'
                }}
              >
                Seu navegador não suporta vídeos.
              </video>
              <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                Clique para reproduzir
              </div>
            </div>
          )}
          {!mediaInfo?.url && (
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                🎥 Vídeo recebido (URL não disponível)
              </p>
              {mediaInfo?.fileLength && (
                <p className="text-xs text-gray-400 mt-1">
                  Tamanho: {formatFileSize(mediaInfo.fileLength)}
                </p>
              )}
            </div>
          )}
        </div>
      )
    }
    if (content.includes('[Documento]')) {
      return (
        <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border border-blue-200 dark:border-blue-700">
          <div className="flex-shrink-0">
            <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-200">📄 Documento</p>
            {mediaInfo?.fileName && (
              <p className="text-xs text-blue-600 dark:text-blue-400 truncate">
                {mediaInfo.fileName}
              </p>
            )}
            {mediaInfo?.fileLength && (
              <p className="text-xs text-blue-600 dark:text-blue-400">
                {formatFileSize(mediaInfo.fileLength)}
              </p>
            )}
          </div>
        </div>
      )
    }
    if (content.includes('[Áudio]') || content.includes('[Mensagem de voz]')) {
      return (
        <div className="space-y-2">
          <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-lg border border-orange-200 dark:border-orange-700">
            <div className="flex-shrink-0">
              <Mic className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                {content.includes('[Mensagem de voz]') ? '🎤 Mensagem de voz' : '🎵 Áudio'}
              </p>
              {mediaInfo?.fileLength && (
                <p className="text-xs text-orange-600 dark:text-orange-400">
                  {formatFileSize(mediaInfo.fileLength)}
                  {mediaInfo?.seconds && ` • ${Math.floor(mediaInfo.seconds)}s`}
                </p>
              )}
            </div>
          </div>
          {mediaInfo?.url && (
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
              <audio 
                src={mediaInfo.url} 
                controls
                className="w-full"
                preload="metadata"
                onError={(e) => {
                  console.warn('Erro ao carregar áudio:', mediaInfo.url)
                  e.currentTarget.style.display = 'none'
                }}
              >
                Seu navegador não suporta áudio.
              </audio>
            </div>
          )}
          {!mediaInfo?.url && (
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                🎵 Áudio recebido (URL não disponível)
              </p>
              {mediaInfo?.fileLength && (
                <p className="text-xs text-gray-400 mt-1">
                  Tamanho: {formatFileSize(mediaInfo.fileLength)}
                  {mediaInfo?.seconds && ` • ${Math.floor(mediaInfo.seconds)}s`}
                </p>
              )}
            </div>
          )}
        </div>
      )
    }
    if (content.includes('[Localização]')) {
      return (
        <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-lg border border-red-200 dark:border-red-700">
          <div className="flex-shrink-0">
            <MapPin className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">📍 Localização</p>
            {mediaInfo?.name && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {mediaInfo.name}
              </p>
            )}
          </div>
        </div>
      )
    }
    if (content.includes('[Contato]')) {
      return (
        <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-cyan-50 to-cyan-100 dark:from-cyan-900/20 dark:to-cyan-800/20 rounded-lg border border-cyan-200 dark:border-cyan-700">
          <div className="flex-shrink-0">
            <User className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-cyan-800 dark:text-cyan-200">👤 Contato</p>
            {mediaInfo?.displayName && (
              <p className="text-xs text-cyan-600 dark:text-cyan-400">
                {mediaInfo.displayName}
              </p>
            )}
          </div>
        </div>
      )
    }
    if (content.includes('[Sticker]')) {
      return (
        <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 rounded-lg border border-yellow-200 dark:border-yellow-700">
          <div className="flex-shrink-0">
            <Image className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">😀 Sticker</p>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <div className={cn(
      'flex',
      isOwn ? 'justify-end' : 'justify-start'
    )}>
      <div className={cn(
        'max-w-xs lg:max-w-md px-4 py-2 rounded-lg',
        isOwn 
          ? 'bg-primary text-primary-foreground' 
          : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
      )}>
        {/* Conteúdo da mensagem */}
        {message.content.startsWith('[') && message.content.includes(']') ? (
          <div className="space-y-2">
            {renderMediaContent(message.content, (message as any).media_info)}
            {/* Mostrar texto após o tipo de mídia */}
            {message.content.includes(']') && (
              <p className="text-sm whitespace-pre-wrap">
                {message.content.split('] ')[1] || ''}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        )}
        
        {/* Mídia tradicional (para compatibilidade) */}
        {message.media_url && (
          <div className="mt-2">
            {message.media_type?.startsWith('image/') ? (
              <img 
                src={message.media_url} 
                alt="Mídia" 
                className="rounded max-w-full h-auto"
              />
            ) : (
              <a 
                href={message.media_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline"
              >
                📎 Anexo
              </a>
            )}
          </div>
        )}
        
        <div className={cn(
          'flex items-center justify-end mt-1 space-x-1',
          isOwn ? 'text-primary-foreground/70' : 'text-gray-500'
        )}>
          <span className="text-xs">
            {formatTime(message.created_at)}
          </span>
          {isOwn && getStatusIcon(message.status)}
        </div>
      </div>
    </div>
  )
}

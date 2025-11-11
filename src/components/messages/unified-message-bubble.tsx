'use client'

import { cn } from '@/lib/utils'
import { Check, CheckCheck, Clock, Image, Video, FileText, Mic, MapPin, User, List, MessageSquare, Heart, Star, Pin, Archive, BellOff } from 'lucide-react'
import { Database } from '@/lib/database.types'
import { ChannelIndicator } from './channel-indicator'
import { MessageActions } from './message-actions'
import dynamic from 'next/dynamic'

// Lazy load MediaViewer (componente pesado com preview de mídia)
const MediaViewer = dynamic(() => import('./media-viewer').then(mod => ({ default: mod.MediaViewer })), {
  ssr: false
})
import { ChannelType, MediaInfo } from '@/lib/unified-types'
import { useState } from 'react'

type Message = Database['public']['Tables']['messages']['Row']

interface UnifiedMessageBubbleProps {
  message: Message & { 
    message_type?: string
    media_info?: MediaInfo
    channel?: ChannelType
  }
  isOwn: boolean
  showChannel?: boolean
  onReply?: (messageId: string, content: string) => void
  onForward?: (messageId: string, content: string) => void
  onCopy?: (content: string) => void
  onStar?: (messageId: string) => void
  onDelete?: (messageId: string) => void
  onDownload?: (messageId: string, mediaInfo: any) => void
  onView?: (messageId: string, mediaInfo: any) => void
  onReact?: (messageId: string, emoji: string) => void
  onPin?: (messageId: string) => void
  isStarred?: boolean
  isPinned?: boolean
  reaction?: string
}

export function UnifiedMessageBubble({ 
  message, 
  isOwn, 
  showChannel = false,
  onReply,
  onForward,
  onCopy,
  onStar,
  onDelete,
  onDownload,
  onView,
  onReact,
  onPin,
  isStarred = false,
  isPinned = false,
  reaction
}: UnifiedMessageBubbleProps) {
  const [showMediaViewer, setShowMediaViewer] = useState(false)
  const quoted = (message as any)?.quoted_external_id || (message as any)?.media_info?.quoted_external_id
  const quotedText = (message as any)?.media_info?.quoted_text || ''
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

  const renderMediaContent = (content: string, mediaInfo?: MediaInfo, messageType?: string, isOwnMessage: boolean = false) => {
    const formatFileSize = (bytes: number) => {
      if (!bytes) return ''
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(1024))
      return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`
    }

    // Usar messageType se disponível, senão usar content
    const type = messageType || (content.includes('[Imagem]') ? 'image' : content.includes('[Vídeo]') ? 'video' : content.includes('[Documento]') ? 'document' : content.includes('[Áudio]') || content.includes('[Mensagem de voz]') ? 'audio' : '')

    if (type === 'image' || content.includes('[Imagem]')) {
      // Priorizar: storage_path > URL direta > proxy WhatsApp > thumbnail base64 (fallback)
      const getImageUrl = () => {
        // 1. PRIMEIRO: Se tem storage_path, usar (mais confiável e alta qualidade)
        if (mediaInfo?.storage_path) {
          const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
          const storagePath = mediaInfo.storage_path;
          return `${supabaseUrl}/storage/v1/object/public/messages/${storagePath}`;
        }
        
        // 2. Se não tem storage_path, usar URL completa do Supabase Storage (já inclui /messages/)
        if (mediaInfo?.url && !mediaInfo.url.includes('mmg.whatsapp.net')) {
          return mediaInfo.url;
        }
        
        // 3. Tentar proxy para WhatsApp (URL do servidor WhatsApp)
        if (mediaInfo?.url?.includes('mmg.whatsapp.net')) {
          return `/api/proxy-media?url=${encodeURIComponent(mediaInfo.url)}`;
        }
        
        // 4. Por último, usar base64 como fallback (thumbnail de baixa qualidade)
        if (mediaInfo?.thumbnail?.startsWith('data:image/')) {
          return mediaInfo.thumbnail;
        }
        
        return '';
      }
      
      const imageUrl = getImageUrl();
      const hasValidMedia = !!imageUrl;
      
      return (
        <div className="space-y-2">
          {hasValidMedia ? (
            <div className="relative group">
              <img 
                src={imageUrl}
                alt="Imagem WhatsApp" 
                className="w-[300px] h-[300px] object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setShowMediaViewer(true)}
                onError={(e) => {
                  const img = e.currentTarget as HTMLImageElement;
                  img.style.display = 'none';
                  const placeholder = img.parentElement?.querySelector('.image-placeholder');
                  if (placeholder) {
                    (placeholder as HTMLElement).style.display = 'flex';
                  }
                }}
              />
              <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                Clique para ampliar
              </div>
              {/* Placeholder quando imagem falha */}
              <div className="image-placeholder hidden absolute inset-0 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">📷</div>
                  <p className="text-sm text-gray-500">Imagem não disponível</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-[300px] h-[300px] bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-2">📷</div>
                <p className="text-sm text-gray-500">Imagem recebida</p>
                <p className="text-xs text-gray-400 mt-1">Preview indisponível</p>
              </div>
            </div>
          )}
        </div>
      )
    }
    if (type === 'video' || content.includes('[Vídeo]')) {
      // Priorizar: storage_path > URL direta > proxy WhatsApp
      const getVideoUrl = () => {
        // 1. PRIMEIRO: Se tem storage_path, usar (mais confiável e alta qualidade)
        if (mediaInfo?.storage_path) {
          const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
          const storagePath = mediaInfo.storage_path;
          return `${supabaseUrl}/storage/v1/object/public/messages/${storagePath}`;
        }
        
        // 2. Se não tem storage_path, usar URL completa do Supabase Storage (já inclui /messages/)
        if (mediaInfo?.url && !mediaInfo.url.includes('mmg.whatsapp.net')) {
          return mediaInfo.url;
        }
        
        // 3. Por último, tentar proxy para WhatsApp
        if (mediaInfo?.url?.includes('mmg.whatsapp.net')) {
          return `/api/proxy-media?url=${encodeURIComponent(mediaInfo.url)}`;
        }
        
        return '';
      }
      
      const videoUrl = getVideoUrl();
      const hasValidMedia = !!videoUrl;
      
      return (
        <div className="space-y-2">
          {hasValidMedia ? (
            <div className="relative group">
              <video 
                src={videoUrl} 
                className="w-full min-w-[300px] rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                controls
                preload={isOwnMessage ? "none" : "metadata"}
                poster={mediaInfo?.thumbnail || undefined}
                onClick={() => setShowMediaViewer(true)}
                onError={(e) => {
                  const video = e.currentTarget as HTMLVideoElement
                  video.style.display = 'none'
                  const placeholder = video.parentElement?.querySelector('.video-placeholder')
                  if (placeholder) {
                    (placeholder as HTMLElement).style.display = 'flex'
                  }
                }}
              >
                Seu navegador não suporta vídeos.
              </video>
              <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">Clique para ampliar</div>
              {/* Placeholder quando vídeo falha */}
              <div className="video-placeholder hidden absolute inset-0 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">🎥</div>
                  <p className="text-sm text-gray-500">Vídeo não disponível</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center">
              <div className="text-4xl mb-2">🎥</div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Vídeo recebido</p>
              <p className="text-xs text-gray-400 mt-1">Preview indisponível</p>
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
    if (type === 'document' || content.includes('[Documento]')) {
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
    if (type === 'audio' || type === 'voice' || content.includes('[Áudio]') || content.includes('[Mensagem de voz]')) {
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
                src={(() => {
                  // 1. Priorizar Supabase Storage
                  if (mediaInfo?.storage_path) {
                    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
                    return `${supabaseUrl}/storage/v1/object/public/messages/${mediaInfo.storage_path}`;
                  }
                  // 2. URL direta
                  return mediaInfo.url;
                })()} 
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
    <div className={cn('flex group/message', isOwn ? 'justify-end' : 'justify-start')}>
      <div className={cn(
        'px-4 py-2 rounded-lg relative group overflow-visible',
        isOwn 
          ? 'bg-primary text-primary-foreground max-w-sm lg:max-w-lg' 
          : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-w-md lg:max-w-xl'
      )}>
        
        {/* Indicador de canal */}
        {showChannel && message.channel && (
          <div className="mb-2">
            <ChannelIndicator channel={message.channel} size="sm" showLabel={true} />
          </div>
        )}

        {/* Quoted preview */}
        {quoted && (
          <div className={cn(
            'mb-2 rounded border-l-4 text-xs p-2 cursor-pointer hover:opacity-80 transition-opacity',
            isOwn 
              ? 'border-white/50 text-primary-foreground/80 bg-white/10' 
              : 'border-gray-300 text-gray-600 bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:bg-gray-800/60'
          )}>
            <div className="flex items-start space-x-2">
              <span className="text-gray-400 dark:text-gray-500">↩️</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-700 dark:text-gray-200 mb-0.5">
                  Em resposta a:
                </div>
                <div className="truncate text-gray-600 dark:text-gray-400">
                  {quotedText || 'mensagem anterior'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Conteúdo da mensagem */}
        {message.content.startsWith('[') && message.content.includes(']') ? (
          <div className="space-y-2">
            {renderMediaContent(message.content, message.media_info, message.message_type, isOwn)}
            {/* Mostrar texto após o tipo de mídia */}
            {(() => {
              const parts = message.content.split(']');
              const after = (parts[1] || '').trim().replace(/^\s+/, '').replace(/^\:/, '').trim();
              const sanitized = after.startsWith(' ') ? after.slice(1) : after;
              const text = sanitized === 'Imagem enviada' || sanitized === 'Vídeo sem legenda' ? '' : sanitized;
              return text ? (
                <p className="text-sm whitespace-pre-wrap">{text}</p>
              ) : null;
            })()}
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
        
        {/* Timestamp, status e ações em linha - melhorado para não sobrepor */}
        <div className={cn(
          'flex items-center justify-between mt-2 gap-2 min-h-[24px]',
          isOwn ? 'text-primary-foreground/70' : 'text-gray-500'
        )}>
          {/* Timestamp e status à esquerda */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="text-xs whitespace-nowrap">
              {formatTime(message.created_at)}
            </span>
            {isOwn && getStatusIcon(message.status)}
          </div>

          {/* Ações de mensagem à direita */}
          <div className="flex-shrink-0 opacity-30 hover:opacity-100 group-hover:opacity-100 transition-opacity z-20 relative">
            <MessageActions
              messageId={message.id}
              messageContent={message.content}
              messageType={message.message_type || 'text'}
              mediaInfo={message.media_info}
              onReply={onReply}
              onForward={onForward}
              onCopy={onCopy}
              onStar={onStar}
              onPin={onPin}
              onDelete={onDelete}
              onDownload={onDownload}
              onView={onView}
              onReact={onReact}
              isStarred={isStarred}
              isPinned={isPinned}
              reaction={reaction}
            />
          </div>
        </div>
        
        {/* Reação visível apenas quando existir */}
        {reaction && (
          <div className={cn(
            'absolute -top-2 flex items-center justify-center z-10',
            isOwn ? '-right-2' : '-left-2'
          )}>
            <span 
              className="text-lg bg-white dark:bg-gray-800 rounded-full px-2 py-1 shadow-md border-2 border-gray-300 dark:border-gray-600" 
              title={`Reação: ${reaction}`}
            >
              {reaction}
            </span>
          </div>
        )}
        
        {/* Estrela de favorito visível apenas quando favoritada */}
        {isStarred && (
          <div className={cn(
            'absolute -top-2 z-10',
            isOwn ? '-right-2' : '-left-2',
            reaction && (isOwn ? '-right-10' : '-left-10')
          )}>
            <Star 
              className="h-5 w-5 fill-yellow-500 text-yellow-500 bg-white dark:bg-gray-800 rounded-full p-0.5 shadow-md border-2 border-yellow-400 dark:border-yellow-600" 
              title="Mensagem favoritada"
            />
          </div>
        )}
        
      </div>

      {/* Media Viewer Modal */}
      <MediaViewer
        isOpen={showMediaViewer}
        onClose={() => setShowMediaViewer(false)}
        mediaInfo={message.media_info}
        messageType={message.message_type || 'text'}
        messageContent={message.content}
      />
    </div>
  )
}

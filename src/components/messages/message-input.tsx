'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Send, 
  Paperclip, 
  Video,
  Image,
  X,
  Loader2,
  Mic
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { cn } from '@/lib/utils'
import { EmojiPicker } from './emoji-picker'

interface MessageInputProps {
  onSendMessage: (content: string) => void
  onSendMedia?: (file: File, caption?: string) => Promise<void>
  onSendMediaWithProgress?: (file: File, caption: string | undefined, onProgress: (progress: number) => void) => Promise<void>
  disabled?: boolean
  placeholder?: string
}

export function MessageInput({ 
  onSendMessage, 
  onSendMedia,
  onSendMediaWithProgress,
  disabled = false, 
  placeholder = "Digite sua mensagem..." 
}: MessageInputProps) {
  const [message, setMessage] = useState('')
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [previewMedia, setPreviewMedia] = useState<{ file: File; preview?: string } | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [recordingMimeType, setRecordingMimeType] = useState<string>('audio/webm')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim())
      setMessage('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validar tamanho do arquivo (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      toast.error('Arquivo muito grande. Máximo permitido: 50MB')
      return
    }

    // Criar preview para imagens
    let preview: string | undefined
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewMedia({ file, preview: reader.result as string })
      }
      reader.readAsDataURL(file)
    } else {
      setPreviewMedia({ file })
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleRemovePreview = () => {
    setPreviewMedia(null)
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      
      // Testando: WebM funciona melhor para PTT no WhatsApp
      // OGG estava falhando, então voltamos para WebM
      let mimeType = 'audio/webm'
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus'
      } else if (MediaRecorder.isTypeSupported('audio/webm')) {
        mimeType = 'audio/webm'
      } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
        mimeType = 'audio/ogg;codecs=opus'
      }
      setRecordingMimeType(mimeType)
      
      const mediaRecorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const mimeType = recordingMimeType
        const extension = mimeType.includes('ogg') ? 'ogg' : 'webm'
        const blob = new Blob(audioChunksRef.current, { type: mimeType })
        setAudioBlob(blob)
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        
        // Criar arquivo para preview com extensão correta
        const audioFile = new File([blob], `audio-message.${extension}`, { type: mimeType })
        setPreviewMedia({ file: audioFile })
        
        // Parar todas as tracks de áudio
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
          streamRef.current = null
        }
        
        // Limpar mediaRecorderRef
        mediaRecorderRef.current = null
      }

      mediaRecorder.onerror = (event) => {
        console.error('❌ Erro no MediaRecorder:', event)
      }

      // Passar intervalos em ms para start() - a cada 100ms captura dados
      mediaRecorder.start(100)
      setIsRecording(true)
      toast.success('Gravação iniciada')
    } catch (error) {
      console.error('❌ Erro ao iniciar gravação:', error)
      toast.error('Não foi possível acessar o microfone')
      setIsRecording(false)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      try {
        mediaRecorderRef.current.stop()
        setIsRecording(false)
        toast.success('Gravação finalizada')
      } catch (error) {
        console.error('Erro ao parar gravação:', error)
      }
    }
  }

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
    setAudioBlob(null)
    setAudioUrl(null)
    setPreviewMedia(null)
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
    }
  }

  const handleSendMedia = async () => {
    if (!previewMedia || (!onSendMedia && !onSendMediaWithProgress) || uploadingMedia) return

    try {
      setUploadingMedia(true)
      setUploadProgress(0)
      setUploadError(null)
      
      // Se tem callback com progresso, usar ele
      if (onSendMediaWithProgress) {
        await onSendMediaWithProgress(
          previewMedia.file,
          message.trim() || undefined,
          (progress) => {
            setUploadProgress(Math.min(progress, 99)) // Máximo 99% até finalizar
          }
        )
      } else if (onSendMedia) {
        // Fallback: simular progresso se não tiver callback com progresso
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 90) return prev
            return prev + 10
          })
        }, 200)

        await onSendMedia(previewMedia.file, message.trim() || undefined)
        
        clearInterval(progressInterval)
      }
      
      setUploadProgress(100)
      
      // Pequeno delay para mostrar 100% antes de limpar
      setTimeout(() => {
        setPreviewMedia(null)
        setMessage('')
        setAudioBlob(null)
        setAudioUrl(null)
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl)
        }
        setUploadProgress(0)
        setUploadError(null)
        toast.success('Mídia enviada com sucesso!')
      }, 300)
    } catch (error: any) {
      console.error('Erro ao enviar mídia:', error)
      const errorMessage = error.message || 'Erro desconhecido'
      setUploadError(errorMessage)
      setUploadProgress(0)
      toast.error('Erro ao enviar mídia: ' + errorMessage)
    } finally {
      setUploadingMedia(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (!bytes) return ''
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`
  }

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <Image className="h-5 w-5" />
    if (mimeType.startsWith('video/')) return <Video className="h-5 w-5" />
    if (mimeType.startsWith('audio/')) return <Mic className="h-5 w-5" />
    return <Paperclip className="h-5 w-5" />
  }

  return (
    <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 relative overflow-visible">
      {/* Indicador de Gravação */}
      {isRecording && !previewMedia && (
        <div className="max-w-4xl mx-auto mb-4 p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-700 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Mic className="h-5 w-5 text-red-600 animate-pulse" />
              <div className="absolute -inset-1 bg-red-600 opacity-20 rounded-full animate-ping"></div>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800 dark:text-red-200">Gravando áudio...</p>
              <p className="text-xs text-red-600 dark:text-red-400">Clique no microfone novamente para parar</p>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        </div>
      )}
      
      {/* Preview da mídia */}
      {previewMedia && (
        <div className="max-w-4xl mx-auto mb-4">
          <div className="relative inline-block rounded-lg overflow-hidden border-2 border-primary">
            {/* Barra de progresso e status */}
            {(uploadingMedia || uploadError) && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-lg">
                {uploadError ? (
                  <div className="text-center p-4">
                    <div className="text-red-400 text-lg font-semibold mb-2">❌ Erro ao enviar</div>
                    <div className="text-white text-sm mb-3 max-w-xs">{uploadError}</div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setUploadError(null)
                        setUploadProgress(0)
                        setUploadingMedia(false)
                      }}
                      className="bg-white text-gray-900 hover:bg-gray-100"
                    >
                      Tentar novamente
                    </Button>
                  </div>
                ) : (
                  <div className="text-center p-4 w-full max-w-xs">
                    <Loader2 className="h-8 w-8 animate-spin text-white mx-auto mb-3" />
                    <div className="text-white text-sm font-medium mb-2">Enviando...</div>
                    <div className="w-full bg-gray-700 rounded-full h-2.5 mb-2">
                      <div
                        className="bg-blue-500 h-2.5 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <div className="text-white text-xs">{uploadProgress}%</div>
                  </div>
                )}
              </div>
            )}
            {previewMedia.preview ? (
              <img 
                src={previewMedia.preview} 
                alt="Preview" 
                className="max-h-64 max-w-md object-contain"
              />
            ) : previewMedia.file.type.startsWith('audio/') ? (
              <div className="p-6 bg-gray-100 dark:bg-gray-700">
                <div className="flex items-center space-x-4">
                  {getFileIcon(previewMedia.file.type)}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{previewMedia.file.name}</p>
                    <p className="text-xs text-gray-500 mb-2">{formatFileSize(previewMedia.file.size)}</p>
                    {audioUrl && (
                      <audio controls className="w-full">
                        <source src={audioUrl} type="audio/webm" />
                        Seu navegador não suporta o player de áudio.
                      </audio>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 bg-gray-100 dark:bg-gray-700 flex items-center space-x-3">
                {getFileIcon(previewMedia.file.type)}
                <div>
                  <p className="text-sm font-medium">{previewMedia.file.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(previewMedia.file.size)}</p>
                </div>
              </div>
            )}
            {!uploadingMedia && !uploadError && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemovePreview}
                className="absolute top-2 right-2 h-8 w-8 p-0 bg-black/50 hover:bg-black/70 text-white z-20"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="flex items-end space-x-3 max-w-4xl mx-auto">
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            disabled={disabled}
            onClick={mediaRecorderRef.current && isRecording ? stopRecording : startRecording}
            className={cn("h-9 w-9 p-0", isRecording && "bg-red-100 border-red-300 hover:bg-red-200")}
          >
            <Mic className={cn("h-4 w-4", isRecording && "text-red-600")} />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="h-9 w-9 p-0 relative"
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileSelect}
            accept="image/*,video/*,audio/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt,.zip,.rar"
          />
        </div>
        
        <div className="flex-1 relative overflow-visible">
          <Input
            placeholder={placeholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={disabled || uploadingMedia}
            className="pr-12 h-12 resize-none"
            style={{ pointerEvents: 'auto' }}
          />
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 z-[100]" style={{ pointerEvents: 'auto' }}>
            <EmojiPicker
              onEmojiSelect={(emoji) => {
                console.log('📝 onEmojiSelect called with:', emoji)
                setMessage((prev) => {
                  const newMessage = prev + emoji
                  console.log('📝 New message:', newMessage)
                  return newMessage
                })
              }}
              disabled={disabled || uploadingMedia}
            />
          </div>
        </div>
        
        <Button 
          size="sm" 
          onClick={previewMedia ? handleSendMedia : handleSend}
          disabled={disabled || uploadingMedia || (!message.trim() && !previewMedia)}
          className="h-12 w-12 p-0"
        >
          {uploadingMedia ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  )
}

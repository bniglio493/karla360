import { createClient } from '@supabase/supabase-js'
import { Buffer } from 'buffer'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client com service role para operações de admin (upload, delete)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export interface MessageMediaUploadResult {
  success: boolean
  storage_path?: string
  public_url?: string
  error?: string
}

export interface MessageMediaDownloadResult {
  success: boolean
  url?: string
  error?: string
}

/**
 * Upload de mídia recebida do WhatsApp para o Supabase Storage
 * @param organizationId ID da organização
 * @param messageExternalId ID externo da mensagem
 * @param mediaType Tipo de mídia (image, video, document, audio)
 * @param buffer Buffer do arquivo
 * @param mimeType MIME type do arquivo
 * @param originalFileName Nome original do arquivo (opcional)
 */
export async function uploadReceivedMedia(
  organizationId: string,
  messageExternalId: string,
  mediaType: 'image' | 'video' | 'document' | 'audio',
  buffer: Buffer,
  mimeType: string,
  originalFileName?: string
): Promise<MessageMediaUploadResult> {
  try {
    // Determinar extensão do arquivo baseado no MIME type
    const extension = getFileExtension(mimeType)
    
    // Construir caminho no storage
    const storagePath = `${mediaType}s/${organizationId}/${messageExternalId}${extension}`
    
    console.log('📤 Uploading media to Supabase Storage:', {
      storagePath,
      size: buffer.length,
      mimeType,
      mediaType
    })

    // Upload para o Supabase Storage
    const { data, error } = await supabaseAdmin.storage
      .from('messages')
      .upload(storagePath, buffer, {
        contentType: mimeType,
        upsert: true, // Sobrescrever se já existir
        cacheControl: '3600' // Cache de 1 hora
      })

    if (error) {
      console.error('❌ Erro ao fazer upload da mídia:', error)
      return {
        success: false,
        error: error.message
      }
    }

    // Obter URL pública
    const { data: publicUrlData } = supabaseAdmin.storage
      .from('messages')
      .getPublicUrl(storagePath)

    console.log('✅ Media uploaded successfully:', {
      storagePath: data.path,
      publicUrl: publicUrlData.publicUrl
    })

    return {
      success: true,
      storage_path: storagePath,
      public_url: publicUrlData.publicUrl
    }
  } catch (error: any) {
    console.error('❌ Erro ao fazer upload da mídia:', error)
    return {
      success: false,
      error: error.message || 'Erro desconhecido'
    }
  }
}

/**
 * Upload de mídia enviada pelo usuário para o Supabase Storage
 * @param organizationId ID da organização
 * @param contactPhone Telefone do contato
 * @param file File object do input
 */
export async function uploadSentMedia(
  organizationId: string,
  contactPhone: string,
  file: File
): Promise<MessageMediaUploadResult> {
  try {
    // Determinar tipo de mídia baseado no MIME type
    const mediaType = getMediaType(file.type)
    
    // Gerar ID único para a mensagem
    const messageId = `sent-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    // Construir caminho no storage
    const storagePath = `${mediaType}s/${organizationId}/${contactPhone}/${messageId}${getFileExtension(file.type)}`
    
    console.log('📤 Uploading sent media to Supabase Storage:', {
      storagePath,
      size: file.size,
      mimeType: file.type,
      mediaType,
      fileName: file.name
    })

    // Converter File para ArrayBuffer e depois para Buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Upload para o Supabase Storage
    const { data, error } = await supabaseAdmin.storage
      .from('messages')
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: true,
        cacheControl: '3600'
      })

    if (error) {
      console.error('❌ Erro ao fazer upload da mídia:', error)
      return {
        success: false,
        error: error.message
      }
    }

    // Obter URL pública
    const { data: publicUrlData } = supabaseAdmin.storage
      .from('messages')
      .getPublicUrl(storagePath)

    console.log('✅ Sent media uploaded successfully:', {
      storagePath: data.path,
      publicUrl: publicUrlData.publicUrl
    })

    return {
      success: true,
      storage_path: storagePath,
      public_url: publicUrlData.publicUrl
    }
  } catch (error: any) {
    console.error('❌ Erro ao fazer upload da mídia:', error)
    return {
      success: false,
      error: error.message || 'Erro desconhecido'
    }
  }
}

/**
 * Download de mídia do Supabase Storage
 * @param storagePath Caminho da mídia no storage
 */
export async function downloadMedia(storagePath: string): Promise<MessageMediaDownloadResult> {
  try {
    // Obter URL pública
    const { data: publicUrlData } = supabaseAdmin.storage
      .from('messages')
      .getPublicUrl(storagePath)

    return {
      success: true,
      url: publicUrlData.publicUrl
    }
  } catch (error: any) {
    console.error('❌ Erro ao fazer download da mídia:', error)
    return {
      success: false,
      error: error.message || 'Erro desconhecido'
    }
  }
}

/**
 * Deletar mídia do Supabase Storage
 * @param storagePath Caminho da mídia no storage
 */
export async function deleteMedia(storagePath: string): Promise<boolean> {
  try {
    const { error } = await supabaseAdmin.storage
      .from('messages')
      .remove([storagePath])

    if (error) {
      console.error('❌ Erro ao deletar mídia:', error)
      return false
    }

    console.log('✅ Media deleted successfully:', storagePath)
    return true
  } catch (error: any) {
    console.error('❌ Erro ao deletar mídia:', error)
    return false
  }
}

// Utilitários

function getMediaType(mimeType: string): 'image' | 'video' | 'document' | 'audio' {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  if (mimeType.startsWith('audio/')) return 'audio'
  return 'document'
}

function getFileExtension(mimeType: string): string {
  const mimeToExt: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'video/mp4': '.mp4',
    'video/mpeg': '.mpeg',
    'video/quicktime': '.mov',
    'video/avi': '.avi',
    'video/webm': '.webm',
    'audio/ogg': '.ogg',
    'audio/mp3': '.mp3',
    'audio/mpeg': '.mp3',
    'audio/wav': '.wav',
    'audio/m4a': '.m4a',
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/vnd.ms-excel': '.xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
    'text/plain': '.txt',
    'application/zip': '.zip',
    'application/x-rar-compressed': '.rar'
  }

  return mimeToExt[mimeType] || ''
}


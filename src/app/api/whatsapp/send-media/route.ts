import { NextRequest, NextResponse } from 'next/server'
import { uploadSentMedia } from '@/lib/storage/messages-media'
import { Buffer } from 'buffer'

export const runtime = "nodejs"

const WS_URL = process.env.WS_URL || 'http://localhost:8080'

/**
 * Endpoint para enviar mídias via WhatsApp
 * 
 * POST /api/whatsapp/send-media
 * 
 * Body: FormData com
 * - to: telefone do destinatário
 * - file: arquivo a ser enviado
 * - caption: legenda (opcional)
 */
export async function POST(request: NextRequest) {
  console.log('🔥 API send-media called')
  try {
    // Parse FormData
    console.log('📝 Parsing FormData...')
    const formData = await request.formData()
    const to = formData.get('to') as string
    const file = formData.get('file') as File
    const caption = formData.get('caption') as string

    console.log('📝 FormData parsed:', { to, fileName: file?.name, fileSize: file?.size })

    if (!to || !file) {
      console.error('❌ Missing required params')
      return NextResponse.json(
        { error: 'Parâmetros obrigatórios: to, file' },
        { status: 400 }
      )
    }

    console.log('📤 Sending media via WS-Bot:', {
      to,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      caption
    })

    // 1. PRIMEIRO: Upload para Supabase Storage
    console.log('📤 Starting upload to Supabase...')
    console.log('📤 File info:', { name: file.name, size: file.size, type: file.type })
    console.log('📤 Buffer available:', typeof Buffer !== 'undefined')
    const organizationId = '00000000-0000-0000-0000-000000000001' // TODO: Buscar do contexto
    const uploadResult = await uploadSentMedia(organizationId, to, file)
    
    console.log('📤 Upload result:', JSON.stringify(uploadResult, null, 2))
    
    if (!uploadResult.success) {
      console.error('❌ Erro ao fazer upload para Supabase:', uploadResult.error)
      console.error('❌ Detalhes completos do upload:', {
        success: uploadResult.success,
        error: uploadResult.error,
        storage_path: uploadResult.storage_path,
        public_url: uploadResult.public_url,
        to,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size
      })
      return NextResponse.json(
        { error: 'Erro ao fazer upload da mídia', details: uploadResult.error },
        { status: 500 }
      )
    }
    
    console.log('✅ Mídia salva no Supabase Storage:', uploadResult.storage_path)

    // 2. Converter arquivo para buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Determinar tipo de mídia e body correspondente
    let mediaType: 'image' | 'video' | 'document' | 'audio' = 'image'
    let mediaBody = '[Imagem]'
    if (file.type.startsWith('image/')) {
      mediaType = 'image'
      mediaBody = '[Imagem]'
    } else if (file.type.startsWith('video/')) {
      mediaType = 'video'
      mediaBody = '[Vídeo]'
    } else if (file.type.startsWith('audio/')) {
      mediaType = 'audio'
      mediaBody = '[Áudio]'
    } else {
      mediaType = 'document'
      mediaBody = '[Documento]'
    }

    // Preparar payload para ws-bot
    const wsPayload: any = {
      to,
      type: mediaType,
      buffer: buffer.toString('base64'), // Enviar como base64
      mimetype: file.type,
      caption: caption || undefined
    }

    // Adicionar fileName para documentos
    if (mediaType === 'document') {
      wsPayload.fileName = file.name
    }
    
    // Áudios gravados devem ser enviados como voice (PTT)
    if (mediaType === 'audio') {
      wsPayload.ptt = true
      console.log('🎤 Áudio será enviado como mensagem de voz (PTT)')
    }

    console.log('📤 Enviando para ws-bot:', { to, type: mediaType, size: buffer.length, ptt: wsPayload.ptt })

    // Enviar para ws-bot
    const response = await fetch(`${WS_URL}/send-media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(wsPayload)
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('❌ Erro WS-Bot:', response.status, error)
      return NextResponse.json(
        { error: `Erro WS-Bot: ${response.status} ${error}` },
        { status: response.status }
      )
    }

    const result = await response.json()
    console.log('✅ Media sent successfully:', result)

    // Salvar mensagem no store em memória
    try {
      const externalId = result.response?.key?.id || `media-${Date.now()}`
      
      const { addMessageToStore } = await import('@/lib/messageStore')
      addMessageToStore({
        external_id: externalId,
        contact_phone: to,
        direction: 'out',
        body: caption || mediaBody,
        channel: 'whatsapp',
        created_at: new Date().toISOString(),
        message_type: mediaType,
        media_info: {
          url: uploadResult.public_url, // URL pública do Supabase
          storage_path: uploadResult.storage_path, // Caminho no storage
          mimetype: file.type,
          fileName: file.name,
          fileLength: file.size
        }
      })

      // Disparar evento para atualizar o inbox em tempo real
      const { eventBus } = await import('@/lib/eventBus')
      eventBus.emit('inbox:newMessage', {
        external_id: externalId,
        contact_phone: to,
        direction: 'out',
        body: caption || mediaBody,
        channel: 'whatsapp',
        created_at: new Date().toISOString(),
        message_type: mediaType,
        media_info: {
          url: uploadResult.public_url, // URL pública do Supabase
          storage_path: uploadResult.storage_path, // Caminho no storage
          mimetype: file.type,
          fileName: file.name,
          fileLength: file.size
        }
      })
    } catch (dbError) {
      console.error('❌ Erro ao salvar no store (não crítico):', dbError)
    }

    return NextResponse.json({ success: true, result })
  } catch (error: any) {
    console.error('❌ Erro ao enviar mídia:', error)
    if (error instanceof Error && (error as any).stack) {
      console.error('❌ Stack do erro ao enviar mídia:', (error as any).stack)
    }
    return NextResponse.json(
      { error: error.message || 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}


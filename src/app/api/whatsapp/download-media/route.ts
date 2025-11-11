import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import axios from 'axios'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

/**
 * Endpoint para download de mídia do WhatsApp e upload para Supabase Storage
 * 
 * POST /api/whatsapp/download-media
 * 
 * Body:
 * {
 *   "organizationId": "org-id",
 *   "messageExternalId": "msg-id",
 *   "mediaUrl": "https://mmg.whatsapp.net/...",
 *   "mediaType": "image" | "video" | "document" | "audio",
 *   "mimeType": "image/jpeg",
 *   "mediaKey": "base64-encoded-key",
 *   "fileName": "arquivo.jpg"
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      organizationId, 
      messageExternalId, 
      mediaUrl, 
      mediaType, 
      mimeType, 
      mediaKey,
      fileName 
    } = body

    // Validar parâmetros obrigatórios
    if (!organizationId || !messageExternalId || !mediaUrl || !mediaType || !mimeType) {
      return NextResponse.json(
        { 
          error: 'Parâmetros obrigatórios: organizationId, messageExternalId, mediaUrl, mediaType, mimeType' 
        },
        { status: 400 }
      )
    }

    console.log('📥 Downloading media from WhatsApp:', {
      organizationId,
      messageExternalId,
      mediaUrl,
      mediaType,
      mimeType
    })

    // TODO: Implementar download da mídia do WhatsApp usando Baileys
    // Por enquanto, vamos criar um placeholder
    // O ws-bot deve baixar a mídia e fazer o upload para o Supabase Storage
    
    // Retornar sucesso (o ws-bot vai fazer o trabalho pesado)
    return NextResponse.json({
      success: true,
      message: 'Media download queued'
    })
  } catch (error: any) {
    console.error('❌ Erro ao baixar mídia:', error)
    return NextResponse.json(
      { error: error.message || 'Erro interno' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/whatsapp/download-media?path={storage_path}
 * Retorna URL pública da mídia armazenada
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const storagePath = searchParams.get('path')

    if (!storagePath) {
      return NextResponse.json(
        { error: 'Parâmetro path é obrigatório' },
        { status: 400 }
      )
    }

    // Obter URL pública
    const { data: publicUrlData } = supabaseAdmin.storage
      .from('messages')
      .getPublicUrl(storagePath)

    return NextResponse.json({
      success: true,
      url: publicUrlData.publicUrl
    })
  } catch (error: any) {
    console.error('❌ Erro ao obter URL da mídia:', error)
    return NextResponse.json(
      { error: error.message || 'Erro interno' },
      { status: 500 }
    )
  }
}


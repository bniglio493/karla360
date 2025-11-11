/**
 * Google Drive Integration
 * 
 * Integração com Google Drive API para salvar arquivos
 */

import { google, drive_v3 } from 'googleapis'
import { OAuth2Client } from 'google-auth-library'
import { createServiceClient } from '@/lib/supabase/server'

export interface GoogleDriveCredentials {
  access_token: string
  refresh_token: string
  expiry_date?: number
}

/**
 * Cria um cliente OAuth2 do Google para Drive
 */
function createOAuth2Client(): OAuth2Client {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const redirectUri = process.env.GOOGLE_DRIVE_REDIRECT_URI || 
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/integrations/google-drive/callback`

  if (!clientId || !clientSecret) {
    throw new Error('Google OAuth credentials not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local')
  }

  return new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri
  )
}

/**
 * Gera URL de autorização do Google Drive
 */
export function getAuthorizationUrl(userId: string, organizationId: string): string {
  const oauth2Client = createOAuth2Client()
  
  const scopes = [
    'https://www.googleapis.com/auth/drive.file', // Permissão para criar/editar apenas arquivos criados pela app
  ]
  
  const state = JSON.stringify({ userId, organizationId })
  
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent', // Forçar consent para obter refresh_token
    state: state,
  })
}

/**
 * Troca código OAuth por tokens
 */
export async function exchangeCodeForTokens(code: string): Promise<GoogleDriveCredentials> {
  const oauth2Client = createOAuth2Client()
  
  const { tokens } = await oauth2Client.getToken(code)
  
  if (!tokens.access_token || !tokens.refresh_token) {
    throw new Error('Failed to get tokens from Google')
  }
  
  return {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expiry_date: tokens.expiry_date ? Number(tokens.expiry_date) : undefined,
  }
}

/**
 * Obtém credenciais do Google Drive para um usuário
 */
export async function getGoogleDriveCredentials(userId: string, organizationId: string): Promise<GoogleDriveCredentials | null> {
  try {
    const supabase = createServiceClient()

    // Buscar na tabela memberships (metadata.google_drive_credentials)
    const { data: membership, error } = await supabase
      .from('memberships')
      .select('metadata')
      .eq('user_id', userId)
      .eq('organization_id', organizationId)
      .maybeSingle()

    if (error) {
      console.warn('⚠️ [Google Drive] Erro ao buscar membership:', error.message)
      return null
    }

    if (!membership || !membership.metadata) {
      return null
    }

    const metadata = membership.metadata as any
    const driveCredentials = metadata?.google_drive_credentials

    if (!driveCredentials || !driveCredentials.refresh_token) {
      return null
    }

    // Verificar se token expirou e renovar se necessário
    if (driveCredentials.expiry_date && Date.now() > driveCredentials.expiry_date) {
      try {
        // Token expirado, renovar usando refresh_token
        const oauth2Client = createOAuth2Client()
        oauth2Client.setCredentials({
          refresh_token: driveCredentials.refresh_token,
        })

        const { credentials } = await oauth2Client.refreshAccessToken()
        
        if (!credentials.access_token) {
          console.warn('⚠️ [Google Drive] Falha ao renovar token - access_token ausente')
          return null
        }
        
        // Atualizar no banco
        await saveGoogleDriveCredentials(userId, organizationId, {
          access_token: credentials.access_token,
          refresh_token: driveCredentials.refresh_token, // Manter o refresh_token
          expiry_date: credentials.expiry_date ? Number(credentials.expiry_date) : undefined,
        })

        return {
          access_token: credentials.access_token,
          refresh_token: driveCredentials.refresh_token,
          expiry_date: credentials.expiry_date ? Number(credentials.expiry_date) : undefined,
        }
      } catch (refreshError: any) {
        console.error('❌ [Google Drive] Erro ao renovar token:', refreshError.message)
        // Se falhar ao renovar, retornar null (usuário precisa reconectar)
        return null
      }
    }

    return driveCredentials
  } catch (error: any) {
    console.error('❌ [Google Drive] Erro ao buscar credenciais:', error.message)
    return null
  }
}

/**
 * Salva credenciais do Google Drive no banco
 */
export async function saveGoogleDriveCredentials(
  userId: string,
  organizationId: string,
  credentials: GoogleDriveCredentials
): Promise<void> {
  const supabase = createServiceClient()

  try {
    // Buscar membership existente
    const { data: membership } = await supabase
      .from('memberships')
      .select('id, metadata')
      .eq('user_id', userId)
      .eq('organization_id', organizationId)
      .maybeSingle()

    const currentMetadata = (membership?.metadata as any) || {}
    const updatedMetadata = {
      ...currentMetadata,
      google_drive_credentials: credentials,
    }

    // Atualizar metadata na membership
    const { error } = await supabase
      .from('memberships')
      .update({ metadata: updatedMetadata })
      .eq('user_id', userId)
      .eq('organization_id', organizationId)

    if (error) {
      throw error
    }

    console.log('✅ [Google Drive] Credenciais salvas com sucesso')
  } catch (error: any) {
    console.error('❌ [Google Drive] Erro ao salvar credenciais:', error)
    throw error
  }
}

/**
 * Faz upload de arquivo para o Google Drive
 */
export async function uploadFileToDrive(
  userId: string,
  organizationId: string,
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<{ fileId: string; webViewLink: string }> {
  const credentials = await getGoogleDriveCredentials(userId, organizationId)
  
  if (!credentials) {
    throw new Error('Google Drive não conectado. Por favor, conecte sua conta primeiro.')
  }

  const oauth2Client = createOAuth2Client()
  oauth2Client.setCredentials({
    access_token: credentials.access_token,
    refresh_token: credentials.refresh_token,
  })

  const drive = google.drive({ version: 'v3', auth: oauth2Client })

  // Upload do arquivo
  const response = await drive.files.create({
    requestBody: {
      name: fileName,
      mimeType: mimeType,
    },
    media: {
      mimeType: mimeType,
      body: fileBuffer,
    },
    fields: 'id, webViewLink',
  })

  if (!response.data.id || !response.data.webViewLink) {
    throw new Error('Erro ao fazer upload para o Google Drive')
  }

  return {
    fileId: response.data.id,
    webViewLink: response.data.webViewLink,
  }
}


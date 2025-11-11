import { createClient } from '@/lib/supabase/server'

const BUCKET_NAME = 'property-images'
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic']

export interface UploadImageResult {
  id: string
  url: string
  storage_path: string
  filename: string
  size: number
}

/**
 * Upload de uma imagem para o Supabase Storage
 */
export async function uploadPropertyImage(
  propertyId: string,
  file: File
): Promise<UploadImageResult> {
  const supabase = await createClient()

  // Validar tipo de arquivo
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`Tipo de arquivo não suportado: ${file.type}`)
  }

  // Validar tamanho
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`Arquivo muito grande. Máximo: ${MAX_FILE_SIZE / 1024 / 1024}MB`)
  }

  // Gerar nome único do arquivo
  const timestamp = Date.now()
  const randomId = crypto.randomUUID()
  const ext = file.name.split('.').pop()
  const filename = `${randomId}_${timestamp}.${ext}`
  const storage_path = `${propertyId}/${filename}`

  // Upload para Supabase Storage
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storage_path, file, {
      cacheControl: '3600',
      upsert: false
    })

  if (error) {
    console.error('Erro ao fazer upload:', error)
    throw new Error(`Erro ao fazer upload: ${error.message}`)
  }

  // Obter URL pública
  const { data: urlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(storage_path)

  return {
    id: randomId,
    url: urlData.publicUrl,
    storage_path: data.path,
    filename: file.name,
    size: file.size
  }
}

/**
 * Deletar uma imagem do Supabase Storage
 */
export async function deletePropertyImage(
  storage_path: string
): Promise<boolean> {
  const supabase = await createClient()

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([storage_path])

  if (error) {
    console.error('Erro ao deletar imagem:', error)
    throw new Error(`Erro ao deletar imagem: ${error.message}`)
  }

  return true
}

/**
 * Listar todas as imagens de uma propriedade
 */
export async function listPropertyImages(
  propertyId: string
): Promise<string[]> {
  const supabase = await createClient()

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .list(propertyId, {
      limit: 100,
      offset: 0,
      sortBy: { column: 'name', order: 'asc' }
    })

  if (error) {
    console.error('Erro ao listar imagens:', error)
    throw new Error(`Erro ao listar imagens: ${error.message}`)
  }

  return data.map(file => `${propertyId}/${file.name}`)
}

/**
 * Deletar todas as imagens de uma propriedade (cleanup ao deletar propriedade)
 */
export async function deleteAllPropertyImages(
  propertyId: string
): Promise<boolean> {
  try {
    const paths = await listPropertyImages(propertyId)
    
    if (paths.length === 0) {
      return true
    }

    const supabase = await createClient()
    
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove(paths)

    if (error) {
      console.error('Erro ao deletar todas as imagens:', error)
      throw new Error(`Erro ao deletar todas as imagens: ${error.message}`)
    }

    return true
  } catch (error) {
    console.error('Erro ao deletar todas as imagens:', error)
    return false
  }
}


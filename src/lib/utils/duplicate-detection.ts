import { LeadWithDetails } from '@/hooks/use-leads'

/**
 * Calcula a distância de Levenshtein entre duas strings
 * Quanto menor o valor, mais similar são as strings
 */
function levenshteinDistance(str1: string, str2: string): number {
  const len1 = str1.length
  const len2 = str2.length
  
  if (len1 === 0) return len2
  if (len2 === 0) return len1
  
  const matrix: number[][] = []
  
  // Inicializar primeira linha e coluna
  for (let i = 0; i <= len2; i++) {
    matrix[i] = [i]
  }
  for (let j = 0; j <= len1; j++) {
    matrix[0][j] = j
  }
  
  // Preencher matriz
  for (let i = 1; i <= len2; i++) {
    for (let j = 1; j <= len1; j++) {
      if (str2[i - 1] === str1[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,     // Deletar
          matrix[i][j - 1] + 1,     // Inserir
          matrix[i - 1][j - 1] + 1  // Substituir
        )
      }
    }
  }
  
  return matrix[len2][len1]
}

/**
 * Normaliza uma string para comparação (remove acentos, espaços extras, lowercase)
 */
function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .trim()
    .replace(/\s+/g, ' ') // Remove espaços múltiplos
}

/**
 * Calcula similaridade entre duas strings (0-1, onde 1 é idêntico)
 */
function calculateSimilarity(str1: string, str2: string): number {
  const normalized1 = normalizeString(str1 || '')
  const normalized2 = normalizeString(str2 || '')
  
  if (normalized1 === normalized2) return 1
  
  const maxLen = Math.max(normalized1.length, normalized2.length)
  if (maxLen === 0) return 0
  
  const distance = levenshteinDistance(normalized1, normalized2)
  return 1 - (distance / maxLen)
}

/**
 * Extrai e normaliza campos de um lead para comparação
 */
function extractLeadFields(lead: LeadWithDetails): {
  name: string
  email: string
  phone: string
} {
  return {
    name: lead.contact?.name || lead.full_name || '',
    email: lead.contact?.email || lead.email || '',
    phone: lead.contact?.phone || lead.phone_whatsapp || ''
  }
}

/**
 * Verifica se dois leads são potenciais duplicatas
 */
function arePotentialDuplicates(
  lead1: LeadWithDetails,
  lead2: LeadWithDetails,
  threshold: number = 0.8
): boolean {
  const fields1 = extractLeadFields(lead1)
  const fields2 = extractLeadFields(lead2)
  
  // Verificar email exato (mais confiável)
  if (fields1.email && fields2.email && normalizeString(fields1.email) === normalizeString(fields2.email)) {
    return true
  }
  
  // Verificar telefone exato (sem formatação)
  const phone1 = fields1.phone.replace(/\D/g, '')
  const phone2 = fields2.phone.replace(/\D/g, '')
  if (phone1 && phone2 && phone1.length >= 8 && phone1 === phone2) {
    return true
  }
  
  // Verificar similaridade do nome
  if (fields1.name && fields2.name) {
    const nameSimilarity = calculateSimilarity(fields1.name, fields2.name)
    if (nameSimilarity >= threshold) {
      // Se o nome é muito similar E (email ou telefone também é similar)
      const emailSimilarity = calculateSimilarity(fields1.email, fields2.email)
      const phoneSimilarity = phone1 && phone2 && phone1.length >= 8 
        ? calculateSimilarity(phone1.slice(-8), phone2.slice(-8)) // Últimos 8 dígitos
        : 0
      
      if (emailSimilarity >= 0.7 || phoneSimilarity >= 0.9) {
        return true
      }
    }
  }
  
  return false
}

export interface DuplicateGroup {
  leads: LeadWithDetails[]
  confidence: number // 0-1, quão confiante estamos que são duplicatas
  matchingFields: string[] // Campos que fizeram match ('email', 'phone', 'name')
}

/**
 * Detecta grupos de leads duplicados
 */
export function detectDuplicates(leads: LeadWithDetails[]): DuplicateGroup[] {
  const groups: DuplicateGroup[] = []
  const processed = new Set<string>()
  
  for (let i = 0; i < leads.length; i++) {
    if (processed.has(leads[i].id)) continue
    
    const group: LeadWithDetails[] = [leads[i]]
    const matchingFields: Set<string> = new Set()
    let maxConfidence = 0
    
    for (let j = i + 1; j < leads.length; j++) {
      if (processed.has(leads[j].id)) continue
      
      const fields1 = extractLeadFields(leads[i])
      const fields2 = extractLeadFields(leads[j])
      
      // Verificar email exato
      if (fields1.email && fields2.email && 
          normalizeString(fields1.email) === normalizeString(fields2.email)) {
        group.push(leads[j])
        matchingFields.add('email')
        maxConfidence = Math.max(maxConfidence, 1.0)
        processed.add(leads[j].id)
      }
      // Verificar telefone exato
      else {
        const phone1 = fields1.phone.replace(/\D/g, '')
        const phone2 = fields2.phone.replace(/\D/g, '')
        if (phone1 && phone2 && phone1.length >= 8 && phone1 === phone2) {
          group.push(leads[j])
          matchingFields.add('phone')
          maxConfidence = Math.max(maxConfidence, 0.95)
          processed.add(leads[j].id)
        }
        // Verificar nome similar
        else if (fields1.name && fields2.name) {
          const nameSimilarity = calculateSimilarity(fields1.name, fields2.name)
          if (nameSimilarity >= 0.85) {
            group.push(leads[j])
            matchingFields.add('name')
            maxConfidence = Math.max(maxConfidence, nameSimilarity)
            processed.add(leads[j].id)
          }
        }
      }
    }
    
    // Adicionar grupo se encontrou duplicatas
    if (group.length > 1) {
      groups.push({
        leads: group,
        confidence: maxConfidence,
        matchingFields: Array.from(matchingFields)
      })
      processed.add(leads[i].id)
    }
  }
  
  return groups.sort((a, b) => b.confidence - a.confidence) // Ordenar por confiança
}

/**
 * Seleciona o lead "principal" (mais completo) de um grupo de duplicatas
 */
export function selectPrimaryLead(group: LeadWithDetails[]): LeadWithDetails {
  return group.reduce((best, current) => {
    const bestScore = calculateCompleteness(best)
    const currentScore = calculateCompleteness(current)
    return currentScore > bestScore ? current : best
  })
}

/**
 * Calcula um score de completude do lead (0-1)
 */
function calculateCompleteness(lead: LeadWithDetails): number {
  let score = 0
  let maxScore = 0
  
  // Nome (20%)
  maxScore += 20
  if (lead.contact?.name || lead.full_name) score += 20
  
  // Email (20%)
  maxScore += 20
  if (lead.contact?.email || lead.email) score += 20
  
  // Telefone (20%)
  maxScore += 20
  if (lead.contact?.phone || lead.phone_whatsapp) score += 20
  
  // Score do lead (15%)
  maxScore += 15
  if (lead.lead_score || lead.score) score += 15
  
  // Propriedade vinculada (10%)
  maxScore += 10
  if (lead.property) score += 10
  
  // Histórico de ações IA (5%)
  maxScore += 5
  if (lead.ai_summary || lead.ai_insights) score += 5
  
  // Tags e outras informações (10%)
  maxScore += 10
  if (lead.tags && lead.tags.length > 0) score += 5
  if (lead.location_interest && lead.location_interest.length > 0) score += 5
  
  return maxScore > 0 ? score / maxScore : 0
}

/**
 * Mescla dados de múltiplos leads em um único lead principal
 */
export function mergeLeads(primary: LeadWithDetails, duplicates: LeadWithDetails[]): Partial<LeadWithDetails> {
  const merged: any = { ...primary }
  
  duplicates.forEach(duplicate => {
    // Mesclar campos que não existem no principal
    if (!merged.email && (duplicate.contact?.email || duplicate.email)) {
      merged.email = duplicate.contact?.email || duplicate.email
    }
    if (!merged.phone_whatsapp && (duplicate.contact?.phone || duplicate.phone_whatsapp)) {
      merged.phone_whatsapp = duplicate.contact?.phone || duplicate.phone_whatsapp
    }
    if (!merged.full_name && (duplicate.contact?.name || duplicate.full_name)) {
      merged.full_name = duplicate.contact?.name || duplicate.full_name
    }
    
    // Usar o maior score
    const primaryScore = merged.lead_score || merged.score || 0
    const duplicateScore = duplicate.lead_score || duplicate.score || 0
    if (duplicateScore > primaryScore) {
      merged.lead_score = duplicateScore
    }
    
    // Mesclar tags
    if (duplicate.tags && duplicate.tags.length > 0) {
      const existingTags = merged.tags || []
      merged.tags = Array.from(new Set([...existingTags, ...duplicate.tags]))
    }
    
    // Mesclar location_interest
    if (duplicate.location_interest && duplicate.location_interest.length > 0) {
      const existingLocations = merged.location_interest || []
      merged.location_interest = Array.from(new Set([...existingLocations, ...duplicate.location_interest]))
    }
  })
  
  return merged
}


'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  Merge, 
  Mail, 
  Phone, 
  User,
  Trash2
} from 'lucide-react'
import { LeadWithDetails } from '@/hooks/use-leads'
import { 
  detectDuplicates, 
  selectPrimaryLead, 
  mergeLeads,
  DuplicateGroup 
} from '@/lib/utils/duplicate-detection'
import { createClient } from '@/lib/supabase/client'
import { useToast } from '@/components/ui/toast-notification'

interface DuplicatesPanelProps {
  leads: LeadWithDetails[]
  isOpen: boolean
  onClose: () => void
  onLeadsUpdated?: () => void
}

export function DuplicatesPanel({ 
  leads, 
  isOpen, 
  onClose,
  onLeadsUpdated 
}: DuplicatesPanelProps) {
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([])
  const [loading, setLoading] = useState(false)
  const [merging, setMerging] = useState<string | null>(null)
  const { showSuccess, showError } = useToast()
  const supabase = createClient()

  useEffect(() => {
    if (isOpen && leads.length > 0) {
      setLoading(true)
      // Detectar duplicatas
      const groups = detectDuplicates(leads)
      setDuplicateGroups(groups)
      setLoading(false)
    } else {
      setDuplicateGroups([])
    }
  }, [isOpen, leads])

  const handleMerge = async (group: DuplicateGroup) => {
    try {
      setMerging(group.leads[0].id)
      
      // Selecionar lead principal
      const primary = selectPrimaryLead(group.leads)
      const duplicates = group.leads.filter(l => l.id !== primary.id)
      
      // Mesclar dados (remover campos que não existem na tabela leads)
      const mergedData = mergeLeads(primary, duplicates)
      
      // Preparar dados para update (apenas campos válidos da tabela leads)
      const updateData: any = {}
      if (mergedData.full_name) updateData.full_name = mergedData.full_name
      if (mergedData.email) updateData.email = mergedData.email
      if (mergedData.phone_whatsapp) updateData.phone_whatsapp = mergedData.phone_whatsapp
      if (mergedData.lead_score !== undefined) updateData.lead_score = mergedData.lead_score
      if (mergedData.score !== undefined) updateData.score = mergedData.score
      if (mergedData.tags) updateData.tags = mergedData.tags
      if (mergedData.location_interest) updateData.location_interest = mergedData.location_interest
      
      // Atualizar lead principal com dados mesclados
      const { error: updateError } = await supabase
        .from('leads')
        .update(updateData)
        .eq('id', primary.id)
      
      if (updateError) throw updateError
      
      // Deletar leads duplicados
      const duplicateIds = duplicates.map(d => d.id)
      const { error: deleteError } = await supabase
        .from('leads')
        .delete()
        .in('id', duplicateIds)
      
      if (deleteError) throw deleteError
      
      showSuccess('Duplicatas mescladas com sucesso!', `${duplicates.length} lead(s) mesclado(s) em ${primary.contact?.name || primary.full_name || 'lead principal'}`)
      
      // Atualizar lista de duplicatas
      setDuplicateGroups(prev => prev.filter(g => g !== group))
      
      // Notificar atualização
      if (onLeadsUpdated) {
        onLeadsUpdated()
      }
    } catch (error) {
      console.error('Erro ao mesclar duplicatas:', error)
      showError('Erro ao mesclar duplicatas', error instanceof Error ? error.message : 'Tente novamente')
    } finally {
      setMerging(null)
    }
  }

  const handleIgnore = (group: DuplicateGroup) => {
    setDuplicateGroups(prev => prev.filter(g => g !== group))
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'bg-green-100 text-green-800'
    if (confidence >= 0.7) return 'bg-yellow-100 text-yellow-800'
    return 'bg-orange-100 text-orange-800'
  }

  const getFieldIcon = (field: string) => {
    switch (field) {
      case 'email':
        return <Mail className="h-3 w-3" />
      case 'phone':
        return <Phone className="h-3 w-3" />
      case 'name':
        return <User className="h-3 w-3" />
      default:
        return null
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                Detecção de Duplicatas
              </CardTitle>
              <CardDescription>
                {duplicateGroups.length > 0
                  ? `${duplicateGroups.length} grupo(s) de duplicatas encontrado(s)`
                  : 'Nenhuma duplicata encontrada'}
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Analisando leads...</p>
            </div>
          ) : duplicateGroups.length === 0 ? (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Nenhuma duplicata encontrada nos leads atuais. Isso é bom! 🎉
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              {duplicateGroups.map((group, index) => {
                const primary = selectPrimaryLead(group.leads)
                const duplicates = group.leads.filter(l => l.id !== primary.id)
                const isMerging = merging === group.leads[0].id
                
                return (
                  <Card key={index} className="border-orange-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge className={getConfidenceColor(group.confidence)}>
                            {Math.round(group.confidence * 100)}% confiança
                          </Badge>
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            {group.matchingFields.map(field => (
                              <span key={field} className="flex items-center gap-1">
                                {getFieldIcon(field)}
                                {field}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleIgnore(group)}
                            disabled={isMerging}
                          >
                            Ignorar
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleMerge(group)}
                            disabled={isMerging}
                          >
                            {isMerging ? (
                              'Mesclando...'
                            ) : (
                              <>
                                <Merge className="h-4 w-4 mr-2" />
                                Mesclar ({group.leads.length} leads)
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-3">
                      {/* Lead Principal */}
                      <div className="bg-green-50 p-3 rounded-md border border-green-200">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                          <span className="font-semibold text-green-800">Lead Principal (será mantido)</span>
                        </div>
                        <div className="text-sm space-y-1">
                          <p><strong>Nome:</strong> {primary.contact?.name || primary.full_name || 'N/A'}</p>
                          <p><strong>Email:</strong> {primary.contact?.email || primary.email || 'N/A'}</p>
                          <p><strong>Telefone:</strong> {primary.contact?.phone || primary.phone_whatsapp || 'N/A'}</p>
                          <p><strong>Score:</strong> {primary.lead_score || primary.score || 0}</p>
                          <p className="text-xs text-gray-500">ID: {primary.id}</p>
                        </div>
                      </div>
                      
                      {/* Leads Duplicados */}
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-gray-700">
                          Leads duplicados (serão mesclados e deletados):
                        </p>
                        {duplicates.map(duplicate => (
                          <div key={duplicate.id} className="bg-red-50 p-3 rounded-md border border-red-200">
                            <div className="flex items-center justify-between">
                              <div className="text-sm space-y-1 flex-1">
                                <p><strong>Nome:</strong> {duplicate.contact?.name || duplicate.full_name || 'N/A'}</p>
                                <p><strong>Email:</strong> {duplicate.contact?.email || duplicate.email || 'N/A'}</p>
                                <p><strong>Telefone:</strong> {duplicate.contact?.phone || duplicate.phone_whatsapp || 'N/A'}</p>
                                <p><strong>Score:</strong> {duplicate.lead_score || duplicate.score || 0}</p>
                                <p className="text-xs text-gray-500">ID: {duplicate.id}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}


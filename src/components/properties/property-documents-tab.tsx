'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  FileText,
  Upload,
  Download,
  Eye,
  Trash2,
  Plus,
  Loader2,
  X,
  File,
  Image as ImageIcon,
  FileSpreadsheet,
  FileVideo
} from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'

interface Document {
  id: string
  name: string
  filename: string
  file_size: number
  format: string
  file_url: string
  uploaded_at: string
  category: string
  type: string
  description?: string
}

interface PropertyDocumentsTabProps {
  propertyId: string
  organizationId: string
}

export function PropertyDocumentsTab({ propertyId, organizationId: propOrganizationId }: PropertyDocumentsTabProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [organizationId, setOrganizationId] = useState<string>(propOrganizationId)
  
  // Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadName, setUploadName] = useState('')
  const [uploadCategory, setUploadCategory] = useState('Outros')
  const [uploadType, setUploadType] = useState('other')
  const [uploadDescription, setUploadDescription] = useState('')
  const [uploadTags, setUploadTags] = useState('')

  // Buscar organization_id se não foi fornecido
  useEffect(() => {
    const fetchOrganizationId = async () => {
      if (!organizationId) {
        try {
          const supabase = createClient()
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            const { data: membership } = await supabase
              .from('memberships')
              .select('organization_id')
              .eq('user_id', user.id)
              .eq('is_active', true)
              .limit(1)
              .single()
            
            if (membership?.organization_id) {
              setOrganizationId(membership.organization_id)
            }
          }
        } catch (error) {
          console.error('Error fetching organization_id:', error)
        }
      }
    }
    fetchOrganizationId()
  }, [organizationId])

  const categories = [
    { value: 'Outros', label: 'Outros' },
    { value: 'Contratos', label: 'Contratos' },
    { value: 'Documentos', label: 'Documentos' },
    { value: 'Imagens', label: 'Imagens' },
    { value: 'Vídeos', label: 'Vídeos' },
    { value: 'Relatórios', label: 'Relatórios' },
    { value: 'Plantas', label: 'Plantas' }
  ]

  const documentTypes = [
    { value: 'contract', label: 'Contrato' },
    { value: 'images', label: 'Imagens' },
    { value: 'video', label: 'Vídeo' },
    { value: 'report', label: 'Relatório' },
    { value: 'blueprint', label: 'Planta' },
    { value: 'other', label: 'Outro' }
  ]

  // Fetch documents
  useEffect(() => {
    if (propertyId && organizationId) {
      fetchDocuments()
    }
  }, [propertyId, organizationId])

  const fetchDocuments = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        organization_id: organizationId,
        property_id: propertyId
      })

      const response = await fetch(`/api/documents?${params}`)
      const data = await response.json()

      if (data.success) {
        setDocuments(data.documents || [])
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
      toast.error('Erro ao carregar documentos')
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      if (!uploadName) {
        setUploadName(file.name)
      }
    }
  }

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      toast.error('Por favor, selecione um arquivo')
      return
    }

    if (!organizationId) {
      toast.error('Erro: Organização não encontrada')
      return
    }

    if (!propertyId) {
      toast.error('Erro: ID da propriedade não encontrado. Salve a propriedade primeiro.')
      return
    }

    console.log('📤 [PropertyDocumentsTab] Iniciando upload:', {
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      fileType: selectedFile.type,
      organizationId,
      propertyId,
      category: uploadCategory,
      type: uploadType
    })

    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('organization_id', organizationId)
    formData.append('property_id', propertyId)
    formData.append('category', uploadCategory)
    formData.append('type', uploadType)
    formData.append('description', uploadDescription)
    
    if (uploadName.trim()) {
      formData.append('custom_name', uploadName.trim())
    }
    
    if (uploadTags.trim()) {
      formData.append('tags', uploadTags)
    }

    try {
      setUploading(true)
      
      const response = await fetch('/api/documents', {
        method: 'POST',
        body: formData
      })

      // Verificar se a resposta é ok antes de tentar ler JSON
      if (!response.ok) {
        // Tentar ler JSON do erro
        let errorData: any = {}
        const contentType = response.headers.get('content-type')
        
        if (contentType && contentType.includes('application/json')) {
          try {
            errorData = await response.json()
          } catch (jsonError) {
            console.error('❌ [PropertyDocumentsTab] Erro ao ler JSON da resposta:', jsonError)
            errorData = { 
              error: `Erro ${response.status}: ${response.statusText}`,
              details: 'Resposta não contém JSON válido'
            }
          }
        } else {
          // Resposta não tem JSON
          const text = await response.text()
          errorData = { 
            error: `Erro ${response.status}: ${response.statusText}`,
            details: text || 'Erro desconhecido do servidor'
          }
        }
        
        console.error('❌ [PropertyDocumentsTab] Erro na resposta:', {
          status: response.status,
          statusText: response.statusText,
          errorData
        })
        
        // Montar mensagem de erro completa
        let errorMessage = errorData.error || 'Erro ao enviar documento'
        if (errorData.details) {
          errorMessage += `: ${errorData.details}`
        }
        if (errorData.hint) {
          errorMessage += `\n\n💡 ${errorData.hint}`
        }
        
        toast.error(errorMessage, {
          duration: 8000, // Mostrar por mais tempo se tiver hint
        })
        return
      }

      // Resposta ok, ler JSON
      const data = await response.json()

      if (data.success) {
        console.log('✅ [PropertyDocumentsTab] Documento enviado com sucesso:', data.document?.id)
        toast.success('Documento enviado com sucesso!')
        
        // Reset form
        setSelectedFile(null)
        setUploadName('')
        setUploadCategory('Outros')
        setUploadType('other')
        setUploadDescription('')
        setUploadTags('')
        setShowUploadModal(false)
        
        // Refresh documents
        await fetchDocuments()
      } else {
        console.error('❌ [PropertyDocumentsTab] Resposta sem sucesso:', data)
        toast.error(data.error || 'Erro ao enviar documento')
      }
    } catch (error: any) {
      console.error('❌ [PropertyDocumentsTab] Erro ao fazer upload:', error)
      toast.error(error.message || 'Erro ao enviar documento. Verifique o console para mais detalhes.')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (documentId: string) => {
    if (!confirm('Tem certeza que deseja excluir este documento?')) {
      return
    }

    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Documento excluído com sucesso')
        await fetchDocuments()
      } else {
        toast.error('Erro ao excluir documento')
      }
    } catch (error) {
      console.error('Error deleting document:', error)
      toast.error('Erro ao excluir documento')
    }
  }

  const getFileIcon = (type: string, format: string) => {
    if (format === 'pdf') return <FileText className="h-5 w-5 text-red-500" />
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(format)) return <ImageIcon className="h-5 w-5 text-blue-500" />
    if (['xls', 'xlsx', 'csv'].includes(format)) return <FileSpreadsheet className="h-5 w-5 text-green-500" />
    if (['mp4', 'webm', 'avi'].includes(format)) return <FileVideo className="h-5 w-5 text-purple-500" />
    return <File className="h-5 w-5 text-gray-500" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  return (
    <div className="space-y-4 mt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">Documentos da Propriedade</h3>
          <p className="text-sm text-muted-foreground">Gerencie os documentos vinculados a esta propriedade</p>
        </div>
        <Button 
          type="button"
          onClick={() => setShowUploadModal(true)} 
          size="sm"
        >
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Documento
        </Button>
      </div>

      {/* Documents List */}
      {loading ? (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          Carregando documentos...
        </div>
      ) : documents.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500">Nenhum documento vinculado a esta propriedade</p>
            <Button 
              type="button"
              onClick={() => setShowUploadModal(true)} 
              className="mt-4" 
              variant="outline"
            >
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Primeiro Documento
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {documents.map((doc) => (
            <Card key={doc.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {getFileIcon(doc.type, doc.format)}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{doc.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {doc.category}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {formatFileSize(doc.file_size)}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(doc.uploaded_at).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(doc.file_url, '_blank')}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(doc.file_url, '_blank')}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(doc.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload de Documento</DialogTitle>
            <DialogDescription>
              Adicione um documento vinculado a esta propriedade
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">

              {/* File Input */}
              <div>
                <Label>Arquivo *</Label>
                <input
                  type="file"
                  onChange={handleFileSelect}
                  className="w-full border border-gray-300 rounded-md p-2 mt-2"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.webp,.mp4,.webm,.zip,.rar,.txt,.ppt,.pptx"
                />
                {selectedFile && (
                  <p className="mt-2 text-sm text-green-600">
                    ✅ {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>

              {/* Custom Name */}
              <div>
                <Label>Nome do Documento</Label>
                <Input
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  placeholder="Deixe vazio para usar o nome do arquivo"
                />
              </div>

              {/* Category */}
              <div>
                <Label>Categoria</Label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-gray-300"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.label}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Type */}
              <div>
                <Label>Tipo</Label>
                <select
                  value={uploadType}
                  onChange={(e) => setUploadType(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-gray-300"
                >
                  {documentTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <Label>Descrição</Label>
                <textarea
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-md border border-gray-300"
                  placeholder="Descrição do documento (opcional)"
                />
              </div>

              {/* Tags */}
              <div>
                <Label>Tags</Label>
                <Input
                  value={uploadTags}
                  onChange={(e) => setUploadTags(e.target.value)}
                  placeholder="tag1, tag2, tag3 (opcional)"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowUploadModal(false)
                    setSelectedFile(null)
                    setUploadName('')
                    setUploadCategory('Outros')
                    setUploadType('other')
                    setUploadDescription('')
                    setUploadTags('')
                  }}
                  disabled={uploading}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  onClick={handleUploadSubmit}
                  disabled={!selectedFile || uploading}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Enviar Documento
                    </>
                  )}
                </Button>
              </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}


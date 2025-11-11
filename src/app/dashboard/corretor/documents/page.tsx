'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  FileText, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Folder,
  FolderOpen,
  File,
  Image,
  FileSpreadsheet,
  FileImage,
  FileVideo,
  FileAudio,
  Archive,
  Share2,
  MoreHorizontal,
  Grid,
  List,
  SortAsc,
  SortDesc,
  Plus,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'

// Document type definitions
interface Document {
  id: string
  name: string
  filename: string
  file_size: number
  format: string
  uploaded_by_user?: {
    full_name: string
    email: string
  }
  uploaded_at: string
  last_modified: string
  status: 'approved' | 'pending' | 'rejected'
  tags: string[] | null
  description: string | null
  property_id?: string
  lead_id?: string
  category: string
  type: 'contract' | 'images' | 'video' | 'report' | 'blueprint' | 'other'
  is_public: boolean
  download_count: number
  version: string
}

// Mock data - fallback for empty state
const mockDocuments: Document[] = [
  {
    id: '1',
    name: 'Contrato de Venda - Apartamento Vila Madalena.pdf',
    type: 'contract',
    category: 'Contratos',
    size: 2048576, // 2MB
    format: 'pdf',
    uploadedBy: 'Ana Silva',
    uploadedAt: '2024-01-20T10:30:00Z',
    lastModified: '2024-01-20T10:30:00Z',
    status: 'approved',
    tags: ['venda', 'apartamento', 'contrato'],
    description: 'Contrato de compra e venda do apartamento na Vila Madalena',
    propertyId: '1',
    leadId: '1',
    isPublic: false,
    downloadCount: 3,
    version: '1.0'
  },
  {
    id: '2',
    name: 'Fotos do Imóvel - Casa Jardins.zip',
    type: 'images',
    category: 'Imagens',
    size: 15728640, // 15MB
    format: 'zip',
    uploadedBy: 'Carlos Santos',
    uploadedAt: '2024-01-19T14:15:00Z',
    lastModified: '2024-01-19T14:15:00Z',
    status: 'pending',
    tags: ['fotos', 'casa', 'jardins'],
    description: 'Pacote com fotos profissionais da casa nos Jardins',
    propertyId: '2',
    leadId: null,
    isPublic: true,
    downloadCount: 12,
    version: '2.1'
  },
  {
    id: '3',
    name: 'Relatório de Avaliação - Studio Centro.xlsx',
    type: 'report',
    category: 'Relatórios',
    size: 512000, // 512KB
    format: 'xlsx',
    uploadedBy: 'Maria Costa',
    uploadedAt: '2024-01-18T09:45:00Z',
    lastModified: '2024-01-18T09:45:00Z',
    status: 'approved',
    tags: ['avaliação', 'studio', 'relatório'],
    description: 'Relatório detalhado de avaliação do studio no centro',
    propertyId: '3',
    leadId: '2',
    isPublic: false,
    downloadCount: 1,
    version: '1.0'
  },
  {
    id: '4',
    name: 'Vídeo Tour - Cobertura Itaim.mp4',
    type: 'video',
    category: 'Vídeos',
    size: 52428800, // 50MB
    format: 'mp4',
    uploadedBy: 'João Lima',
    uploadedAt: '2024-01-17T16:20:00Z',
    lastModified: '2024-01-17T16:20:00Z',
    status: 'approved',
    tags: ['vídeo', 'tour', 'cobertura'],
    description: 'Tour virtual da cobertura no Itaim Bibi',
    propertyId: '4',
    leadId: '3',
    isPublic: true,
    downloadCount: 8,
    version: '1.0'
  },
  {
    id: '5',
    name: 'Planta Baixa - Apartamento 3 Quartos.dwg',
    type: 'blueprint',
    category: 'Plantas',
    size: 3145728, // 3MB
    format: 'dwg',
    uploadedBy: 'Pedro Alves',
    uploadedAt: '2024-01-16T11:30:00Z',
    lastModified: '2024-01-16T11:30:00Z',
    status: 'pending',
    tags: ['planta', 'apartamento', 'arquitetura'],
    description: 'Planta baixa técnica do apartamento de 3 quartos',
    propertyId: '1',
    leadId: null,
    isPublic: false,
    downloadCount: 0,
    version: '1.0'
  }
]

const categories = [
  { value: 'all', label: 'Todas', icon: Folder },
  { value: 'Contratos', label: 'Contratos', icon: FileText },
  { value: 'Imagens', label: 'Imagens', icon: Image },
  { value: 'Relatórios', label: 'Relatórios', icon: FileSpreadsheet },
  { value: 'Vídeos', label: 'Vídeos', icon: FileVideo },
  { value: 'Plantas', label: 'Plantas', icon: File },
  { value: 'Outros', label: 'Outros', icon: Archive }
]

const documentTypes = [
  { value: 'all', label: 'Todos' },
  { value: 'contract', label: 'Contratos' },
  { value: 'images', label: 'Imagens' },
  { value: 'video', label: 'Vídeos' },
  { value: 'report', label: 'Relatórios' },
  { value: 'blueprint', label: 'Plantas' },
  { value: 'other', label: 'Outros' }
]

const statusOptions = [
  { value: 'all', label: 'Todos' },
  { value: 'approved', label: 'Aprovado' },
  { value: 'pending', label: 'Pendente' },
  { value: 'rejected', label: 'Rejeitado' }
]

const getFileIcon = (format: string) => {
  switch (format) {
    case 'pdf':
      return <FileText className="h-4 w-4 text-red-600" />
    case 'doc':
    case 'docx':
      return <FileText className="h-4 w-4 text-blue-600" />
    case 'xls':
    case 'xlsx':
      return <FileSpreadsheet className="h-4 w-4 text-green-600" />
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
      return <FileImage className="h-4 w-4 text-purple-600" />
    case 'mp4':
    case 'avi':
    case 'mov':
      return <FileVideo className="h-4 w-4 text-orange-600" />
    case 'mp3':
    case 'wav':
      return <FileAudio className="h-4 w-4 text-pink-600" />
    case 'zip':
    case 'rar':
      return <Archive className="h-4 w-4 text-gray-600" />
    default:
      return <File className="h-4 w-4 text-gray-600" />
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'approved':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    case 'rejected':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'approved':
      return <CheckCircle className="h-4 w-4 text-green-600" />
    case 'pending':
      return <Clock className="h-4 w-4 text-yellow-600" />
    case 'rejected':
      return <AlertCircle className="h-4 w-4 text-red-600" />
    default:
      return <File className="h-4 w-4 text-gray-600" />
  }
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function DocumentsPage() {
  const router = useRouter()
  const supabase = createClient()
  
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedType, setSelectedType] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [sortBy, setSortBy] = useState('uploaded_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])
  
  // State for real data
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [organizationId, setOrganizationId] = useState<string | null>(null)

  // Upload state
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadName, setUploadName] = useState('')
  const [uploadCategory, setUploadCategory] = useState('Outros')
  const [uploadType, setUploadType] = useState('other')
  const [uploadDescription, setUploadDescription] = useState('')
  const [uploadTags, setUploadTags] = useState('')
  const [uploadLinkType, setUploadLinkType] = useState<'none' | 'property' | 'lead' | 'contact'>('none')
  const [uploadLinkId, setUploadLinkId] = useState('')
  const [uploading, setUploading] = useState(false)

  // Fetch organization ID and documents
  useEffect(() => {
    async function fetchData() {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          router.push('/login')
          return
        }

        // Try to get organization from memberships
        let orgId = null
        
        const { data: membership, error: membershipError } = await supabase
          .from('memberships')
          .select('organization_id')
          .eq('user_id', user.id)
          .maybeSingle() // Use maybeSingle instead of single to avoid 406 error

        if (membership && !membershipError) {
          orgId = membership.organization_id
        } else {
          console.warn('Membership error or not found:', membershipError)
        }

        setOrganizationId(orgId)

        if (!orgId) {
          console.warn('No organization found for user')
          // Não retornar, deixar a página carregar sem documentos
          setDocuments([])
          setLoading(false)
          return
        }

        // Fetch documents
        await fetchDocuments(orgId)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  async function fetchDocuments(orgId: string) {
    try {
      const params = new URLSearchParams({
        organization_id: orgId
      })

      if (selectedCategory !== 'all') params.append('category', selectedCategory)
      if (selectedType !== 'all') params.append('type', selectedType)
      if (selectedStatus !== 'all') params.append('status', selectedStatus)
      if (searchTerm) params.append('search', searchTerm)

      const response = await fetch(`/api/documents?${params}`)
      
      // Check if response is actually JSON
      const contentType = response.headers.get('content-type')
      if (!contentType?.includes('application/json')) {
        console.error('❌ Expected JSON but got:', contentType)
        console.error('Response status:', response.status)
        const text = await response.text()
        console.error('Response body:', text.substring(0, 200))
        return
      }
      
      const data = await response.json()

      if (data.success) {
        // Normalizar documentos: garantir que tags seja array ou null
        const normalizedDocuments = (data.documents || []).map((doc: any) => ({
          ...doc,
          tags: doc.tags && Array.isArray(doc.tags) ? doc.tags : null,
          description: doc.description || '',
          download_count: doc.download_count || 0,
          uploaded_by_user: doc.uploaded_by_user || null
        }))
        setDocuments(normalizedDocuments)
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
    }
  }

  // Refetch when filters change
  useEffect(() => {
    if (organizationId) {
      fetchDocuments(organizationId)
    }
  }, [selectedCategory, selectedType, selectedStatus, searchTerm, organizationId])

  const filteredDocuments = documents
    .filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (doc.tags && doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
      const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory
      const matchesType = selectedType === 'all' || doc.type === selectedType
      const matchesStatus = selectedStatus === 'all' || doc.status === selectedStatus
      
      return matchesSearch && matchesCategory && matchesType && matchesStatus
    })
    .sort((a, b) => {
      let aValue, bValue
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase()
          bValue = b.name.toLowerCase()
          break
        case 'size':
        case 'file_size':
          aValue = a.file_size
          bValue = b.file_size
          break
        case 'uploadedAt':
        case 'uploaded_at':
          aValue = new Date(a.uploaded_at).getTime()
          bValue = new Date(b.uploaded_at).getTime()
          break
        case 'downloadCount':
        case 'download_count':
          aValue = a.download_count
          bValue = b.download_count
          break
        default:
          aValue = new Date(a.uploaded_at).getTime()
          bValue = new Date(b.uploaded_at).getTime()
      }
      
      return sortOrder === 'asc' ? (aValue > bValue ? 1 : -1) : (aValue < bValue ? 1 : -1)
    })

  const handleSelectDocument = (docId: string) => {
    setSelectedDocuments(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    )
  }

  const handleSelectAll = () => {
    if (selectedDocuments.length === filteredDocuments.length) {
      setSelectedDocuments([])
    } else {
      setSelectedDocuments(filteredDocuments.map(doc => doc.id))
    }
  }

  const handleNewDocument = () => {
    setShowUploadModal(true)
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      console.log('✅ Arquivo selecionado:', file.name, 'Tamanho:', file.size)
    } else {
      console.log('❌ Nenhum arquivo selecionado')
    }
  }

  const handleUploadSubmit = async () => {
    console.log('📤 Tentando enviar:', { selectedFile, organizationId })
    
    if (!selectedFile) {
      console.error('❌ Nenhum arquivo selecionado')
      alert('Por favor, selecione um arquivo')
      return
    }
    
    if (!organizationId) {
      console.error('❌ Sem organização')
      alert('Erro: Você não tem uma organização associada')
      return
    }

    // Create form data
    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('organization_id', organizationId)
    formData.append('category', uploadCategory)
    formData.append('type', uploadType)
    formData.append('description', uploadDescription)
    
    // Add custom name if provided
    if (uploadName.trim()) {
      formData.append('custom_name', uploadName.trim())
    }
    
    if (uploadTags.trim()) {
      formData.append('tags', uploadTags)
    }

    // Add link to property, lead, or contact
    if (uploadLinkType === 'property' && uploadLinkId.trim()) {
      formData.append('property_id', uploadLinkId.trim())
    } else if (uploadLinkType === 'lead' && uploadLinkId.trim()) {
      formData.append('lead_id', uploadLinkId.trim())
    } else if (uploadLinkType === 'contact' && uploadLinkId.trim()) {
      formData.append('contact_id', uploadLinkId.trim())
    }

    try {
      setUploading(true)
      
      console.log('📤 [DocumentsPage] Iniciando upload:', {
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type,
        organizationId,
        propertyId: uploadLinkType === 'property' ? uploadLinkId : null,
        leadId: uploadLinkType === 'lead' ? uploadLinkId : null,
        contactId: uploadLinkType === 'contact' ? uploadLinkId : null
      })
      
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
            console.error('❌ [DocumentsPage] Erro ao ler JSON da resposta:', jsonError)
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
        
        console.error('❌ [DocumentsPage] Erro na resposta:', {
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
        
        alert(errorMessage)
        return
      }

      // Resposta ok, ler JSON
      const data = await response.json()

      if (data.success) {
        console.log('✅ [DocumentsPage] Documento enviado com sucesso:', data.document?.id)
        
        // Reset form
        setSelectedFile(null)
        setUploadName('')
        setUploadCategory('Outros')
        setUploadType('other')
        setUploadDescription('')
        setUploadTags('')
        setUploadLinkType('none')
        setUploadLinkId('')
        setShowUploadModal(false)
        
        // Refresh documents list
        await fetchDocuments(organizationId)
        
        alert('Documento enviado com sucesso!')
      } else {
        console.error('❌ [DocumentsPage] Resposta sem sucesso:', data)
        alert(data.error || 'Erro ao enviar documento')
      }
    } catch (error: any) {
      console.error('❌ [DocumentsPage] Erro ao fazer upload:', error)
      alert(error.message || 'Erro ao enviar documento. Verifique o console para mais detalhes.')
    } finally {
      setUploading(false)
    }
  }

  const handleDownload = async (document: Document) => {
    try {
      // Abrir o arquivo em nova aba
      window.open(document.file_url, '_blank')
    } catch (error) {
      console.error('Error downloading document:', error)
      alert('Erro ao fazer download do documento')
    }
  }

  const handleView = (document: Document) => {
    // Visualizar documento
    window.open(document.file_url, '_blank')
  }

  const handleEdit = (document: Document) => {
    // TODO: Implementar modal de edição
    alert(`Editar documento: ${document.name}`)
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
        // Recarregar documentos
        if (organizationId) {
          await fetchDocuments(organizationId)
        }
        alert('Documento excluído com sucesso')
      } else {
        alert('Erro ao excluir documento')
      }
    } catch (error) {
      console.error('Error deleting document:', error)
      alert('Erro ao excluir documento')
    }
  }

  const handleBulkDownload = () => {
    // Download em massa dos documentos selecionados
    selectedDocuments.forEach(id => {
      const doc = documents.find(d => d.id === id)
      if (doc) {
        window.open(doc.file_url, '_blank')
      }
    })
  }

  const handleBulkDelete = async () => {
    if (!confirm(`Tem certeza que deseja excluir ${selectedDocuments.length} documento(s)?`)) {
      return
    }

    try {
      const promises = selectedDocuments.map(id => 
        fetch(`/api/documents/${id}`, { method: 'DELETE' })
      )
      
      await Promise.all(promises)
      
      // Limpar seleção e recarregar
      setSelectedDocuments([])
      if (organizationId) {
        await fetchDocuments(organizationId)
      }
      alert('Documentos excluídos com sucesso')
    } catch (error) {
      console.error('Error bulk deleting:', error)
      alert('Erro ao excluir documentos')
    }
  }

  const totalSize = documents.reduce((acc, doc) => acc + doc.file_size, 0)
  const approvedCount = documents.filter(doc => doc.status === 'approved').length
  const pendingCount = documents.filter(doc => doc.status === 'pending').length

  if (loading) {
    return (
      <div className="px-6 pt-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    )
  }

  return (
    <div className="px-6 pt-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Documentos
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie todos os documentos da organização
          </p>
        </div>
        <div className="flex space-x-3">
          <Button onClick={handleNewDocument}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Documento
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Documentos</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{documents.length}</div>
            <p className="text-xs text-muted-foreground">
              +3 este mês
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aprovados</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedCount}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((approvedCount / documents.length) * 100)}% do total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">
              Aguardando aprovação
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Espaço Usado</CardTitle>
            <Archive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatFileSize(totalSize)}</div>
            <p className="text-xs text-muted-foreground">
              De 10GB disponíveis
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Categories */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={selectedCategory === category.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category.value)}
                className="flex items-center space-x-2"
              >
                <category.icon className="h-4 w-4" />
                <span>{category.label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar documentos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                {documentTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                {statusOptions.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="uploadedAt">Data de Upload</option>
                <option value="name">Nome</option>
                <option value="size">Tamanho</option>
                <option value="downloadCount">Downloads</option>
              </select>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              >
                {sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
              </Button>
              
              <div className="flex border border-gray-300 rounded-md">
                <Button
                  variant={view === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setView('grid')}
                  className="rounded-r-none"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={view === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setView('list')}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedDocuments.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium">
                  {selectedDocuments.length} documento(s) selecionado(s)
                </span>
                <Button variant="outline" size="sm" onClick={handleBulkDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Compartilhar
                </Button>
                <Button variant="outline" size="sm" onClick={handleBulkDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir
                </Button>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedDocuments([])}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Documents Grid/List */}
      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((document) => (
            <Card 
              key={document.id} 
              className={cn(
                "overflow-hidden hover:shadow-lg transition-shadow cursor-pointer",
                selectedDocuments.includes(document.id) && "ring-2 ring-primary"
              )}
              onClick={() => handleSelectDocument(document.id)}
            >
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      {getFileIcon(document.format)}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm line-clamp-2">{document.name}</h3>
                        <p className="text-xs text-gray-500">{document.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Badge className={getStatusColor(document.status)}>
                        {document.status === 'approved' ? 'Aprovado' :
                         document.status === 'pending' ? 'Pendente' : 'Rejeitado'}
                      </Badge>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {document.description && (
                    <p className="text-xs text-gray-600 line-clamp-2">{document.description}</p>
                  )}
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{formatFileSize(document.file_size)}</span>
                    <span>{document.download_count} downloads</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Por: {document.uploaded_by_user?.full_name || 'Usuário'}</span>
                    <span>{formatDate(document.uploaded_at)}</span>
                  </div>
                  
                  {document.tags && document.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {document.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {document.tags.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{document.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div className="flex space-x-1">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 w-6 p-0" 
                        onClick={(e) => { e.stopPropagation(); handleView(document); }}
                        title="Visualizar"
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 w-6 p-0"
                        onClick={(e) => { e.stopPropagation(); handleDownload(document); }}
                        title="Download"
                      >
                        <Download className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 w-6 p-0"
                        onClick={(e) => { e.stopPropagation(); handleEdit(document); }}
                        title="Editar"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 w-6 p-0"
                        onClick={(e) => { e.stopPropagation(); handleDelete(document.id); }}
                        title="Excluir"
                      >
                        <Trash2 className="h-3 w-3 text-red-500" />
                      </Button>
                    </div>
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(document.status)}
                      {document.isPublic && (
                        <Badge variant="outline" className="text-xs">
                          Público
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {/* Header */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-4">
                <input
                  type="checkbox"
                  checked={selectedDocuments.length === filteredDocuments.length && filteredDocuments.length > 0}
                  onChange={handleSelectAll}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <div className="flex-1 grid grid-cols-12 gap-4 text-sm font-medium text-gray-500">
                  <div className="col-span-4">Nome</div>
                  <div className="col-span-2">Categoria</div>
                  <div className="col-span-1">Tamanho</div>
                  <div className="col-span-1">Downloads</div>
                  <div className="col-span-2">Uploadado por</div>
                  <div className="col-span-1">Status</div>
                  <div className="col-span-1">Ações</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents List */}
          {filteredDocuments.map((document) => (
            <Card key={document.id}>
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <input
                    type="checkbox"
                    checked={selectedDocuments.includes(document.id)}
                    onChange={() => handleSelectDocument(document.id)}
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                  
                  <div className="flex-1 grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-4 flex items-center space-x-3">
                      {getFileIcon(document.format)}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {document.name}
                        </h3>
                        {document.description && (
                          <p className="text-xs text-gray-500 truncate">{document.description}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="col-span-2">
                      <Badge variant="secondary">{document.category}</Badge>
                    </div>
                    
                    <div className="col-span-1 text-sm text-gray-500">
                      {formatFileSize(document.file_size)}
                    </div>
                    
                    <div className="col-span-1 text-sm text-gray-500">
                      {document.download_count}
                    </div>
                    
                    <div className="col-span-2 text-sm text-gray-500">
                      {document.uploaded_by_user?.full_name || 'Usuário'}
                    </div>
                    
                    <div className="col-span-1">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(document.status)}
                        <Badge className={getStatusColor(document.status)}>
                          {document.status === 'approved' ? 'Aprovado' :
                           document.status === 'pending' ? 'Pendente' : 'Rejeitado'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="col-span-1">
                      <div className="flex items-center space-x-1">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0"
                          onClick={() => handleView(document)}
                          title="Visualizar"
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0"
                          onClick={() => handleDownload(document)}
                          title="Download"
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0"
                          onClick={() => handleEdit(document)}
                          title="Editar"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0"
                          onClick={() => handleDelete(document.id)}
                          title="Excluir"
                        >
                          <Trash2 className="h-3 w-3 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {filteredDocuments.length === 0 && !loading && (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            {!organizationId ? (
              <>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Você não tem uma organização associada
                </h3>
                <p className="text-gray-500 mb-4">
                  Entre em contato com o administrador para ter acesso aos documentos.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Nenhum documento encontrado
                </h3>
                <p className="text-gray-500 mb-4">
                  Tente ajustar os filtros ou adicionar um novo documento.
                </p>
                <Button onClick={handleNewDocument}>
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Documento
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Upload de Documento</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowUploadModal(false)
                    setSelectedFile(null)
                    setUploadCategory('Outros')
                    setUploadType('other')
                    setUploadDescription('')
                    setUploadTags('')
                  }}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* File Input */}
              <div>
                <label className="block text-sm font-medium mb-2">Arquivo *</label>
                <input
                  id="file-input"
                  key={showUploadModal.toString()}
                  type="file"
                  onChange={handleFileSelect}
                  className="w-full border border-gray-300 rounded-md p-2"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.webp,.mp4,.webm,.zip,.rar,.txt,.ppt,.pptx"
                />
                {selectedFile && (
                  <div className="mt-2">
                    <p className="text-sm text-green-600 font-medium">
                      ✅ Arquivo selecionado: {selectedFile.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Tamanho: {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                )}
                {!selectedFile && (
                  <p className="mt-2 text-sm text-amber-600">
                    ⚠️ Nenhum arquivo selecionado
                  </p>
                )}
              </div>

              {/* Custom Name */}
              <div>
                <label className="block text-sm font-medium mb-2">Nome do Documento</label>
                <input
                  type="text"
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2"
                  placeholder="Deixe vazio para usar o nome do arquivo"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Opcional: Personalize o nome do documento
                </p>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium mb-2">Categoria</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2"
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
                <label className="block text-sm font-medium mb-2">Tipo</label>
                <select
                  value={uploadType}
                  onChange={(e) => setUploadType(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2"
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
                <label className="block text-sm font-medium mb-2">Descrição</label>
                <textarea
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md p-2"
                  placeholder="Descrição do documento (opcional)"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium mb-2">Tags</label>
                <input
                  type="text"
                  value={uploadTags}
                  onChange={(e) => setUploadTags(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2"
                  placeholder="tag1, tag2, tag3 (opcional)"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Separe as tags por vírgula
                </p>
              </div>

              {/* Link Type */}
              <div>
                <label className="block text-sm font-medium mb-2">Vincular a</label>
                <select
                  value={uploadLinkType}
                  onChange={(e) => {
                    setUploadLinkType(e.target.value as 'none' | 'property' | 'lead' | 'contact')
                    setUploadLinkId('')
                  }}
                  className="w-full border border-gray-300 rounded-md p-2"
                >
                  <option value="none">Nenhum</option>
                  <option value="property">Propriedade</option>
                  <option value="lead">Lead</option>
                  <option value="contact">Contato</option>
                </select>
              </div>

              {/* Link ID */}
              {uploadLinkType !== 'none' && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    ID da {uploadLinkType === 'property' ? 'Propriedade' : uploadLinkType === 'lead' ? 'Lead' : 'Contato'}
                  </label>
                  <input
                    type="text"
                    value={uploadLinkId}
                    onChange={(e) => setUploadLinkId(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2"
                    placeholder={`Digite o ID da ${uploadLinkType === 'property' ? 'propriedade' : uploadLinkType === 'lead' ? 'lead' : 'contato'}`}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    UUID ou nome/email do {uploadLinkType === 'property' ? 'imóvel' : uploadLinkType === 'lead' ? 'lead' : 'contato'}
                  </p>
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end space-x-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowUploadModal(false)
                    setSelectedFile(null)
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
                      <Plus className="h-4 w-4 mr-2" />
                      Enviar Documento
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}


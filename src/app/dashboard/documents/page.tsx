'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  FileText, 
  Upload, 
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
  AlertCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - em produção viria do banco de dados
const documents = [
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
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedType, setSelectedType] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [sortBy, setSortBy] = useState('uploadedAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])

  const filteredDocuments = documents
    .filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           doc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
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
          aValue = a.size
          bValue = b.size
          break
        case 'uploadedAt':
          aValue = new Date(a.uploadedAt).getTime()
          bValue = new Date(b.uploadedAt).getTime()
          break
        case 'downloadCount':
          aValue = a.downloadCount
          bValue = b.downloadCount
          break
        default:
          aValue = new Date(a.uploadedAt).getTime()
          bValue = new Date(b.uploadedAt).getTime()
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

  const totalSize = documents.reduce((acc, doc) => acc + doc.size, 0)
  const approvedCount = documents.filter(doc => doc.status === 'approved').length
  const pendingCount = documents.filter(doc => doc.status === 'pending').length

  return (
    <div className="space-y-6">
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
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </Button>
          <Button>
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
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Compartilhar
                </Button>
                <Button variant="outline" size="sm">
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
                  
                  <p className="text-xs text-gray-600 line-clamp-2">{document.description}</p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{formatFileSize(document.size)}</span>
                    <span>{document.downloadCount} downloads</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Por: {document.uploadedBy}</span>
                    <span>{formatDate(document.uploadedAt)}</span>
                  </div>
                  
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
                  
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div className="flex space-x-1">
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Download className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Edit className="h-3 w-3" />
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
                        <p className="text-xs text-gray-500 truncate">{document.description}</p>
                      </div>
                    </div>
                    
                    <div className="col-span-2">
                      <Badge variant="secondary">{document.category}</Badge>
                    </div>
                    
                    <div className="col-span-1 text-sm text-gray-500">
                      {formatFileSize(document.size)}
                    </div>
                    
                    <div className="col-span-1 text-sm text-gray-500">
                      {document.downloadCount}
                    </div>
                    
                    <div className="col-span-2 text-sm text-gray-500">
                      {document.uploadedBy}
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
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <Download className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <MoreHorizontal className="h-3 w-3" />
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
      {filteredDocuments.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Nenhum documento encontrado
            </h3>
            <p className="text-gray-500 mb-4">
              Tente ajustar os filtros ou fazer upload de um novo documento.
            </p>
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              Fazer Upload
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}


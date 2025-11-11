'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit,
  Trash2,
  Phone,
  Mail,
  User,
  Loader2,
  AlertCircle,
  CheckCircle,
  UserPlus
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useContatos, Contato, CreateContatoData, UpdateContatoData } from '@/hooks/use-contatos'
import { ContatoModal } from '@/components/contatos/contato-modal'
import toast from 'react-hot-toast'

export default function ContatosPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedContato, setSelectedContato] = useState<Contato | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Hook para gerenciar contatos
  const {
    contatos,
    loading: isLoading,
    error,
    pagination,
    fetchContatos,
    createContato,
    updateContato,
    deleteContato
  } = useContatos()

  // Ref para evitar loop infinito no useEffect
  const fetchContatosRef = useRef(fetchContatos)
  useEffect(() => {
    fetchContatosRef.current = fetchContatos
  }, [fetchContatos])

  // Filtrar contatos por busca
  const filteredContatos = contatos.filter(contato =>
    searchQuery === '' || 
    contato.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contato.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contato.phone.includes(searchQuery)
  )

  // Estatísticas
  const totalContatos = contatos.length
  const contatosAtivos = contatos.filter(c => c.is_active).length

  // Handlers
  const handleCreateContato = () => {
    setSelectedContato(null)
    setIsModalOpen(true)
  }

  const handleEditContato = (contato: Contato) => {
    // Verificar se é um lead (não pode editar leads diretamente)
    const isLead = contato.id.startsWith('lead_')
    if (isLead) {
      toast.error('Leads não podem ser editados aqui. Use o CRM para gerenciar leads.')
      return
    }
    setSelectedContato(contato)
    setIsModalOpen(true)
  }

  const handleDeleteContato = async (id: string) => {
    // Verificar se é um lead (não pode deletar leads diretamente)
    const isLead = id.startsWith('lead_')
    if (isLead) {
      toast.error('Leads não podem ser deletados aqui. Use o CRM para gerenciar leads.')
      return
    }

    if (confirm('Tem certeza que deseja excluir este contato?')) {
      try {
        const success = await deleteContato(id)
        if (success) {
          toast.success('Contato excluído com sucesso')
          // Recarregar lista para garantir sincronização
          await fetchContatos(searchQuery, pagination.page)
        } else {
          toast.error('Erro ao excluir contato')
        }
      } catch (error) {
        console.error('Erro ao excluir contato:', error)
        toast.error('Erro ao excluir contato')
      }
    }
  }

  const handleSubmitContato = async (contatoData: CreateContatoData | UpdateContatoData): Promise<boolean> => {
    try {
      if (selectedContato) {
        // Verificar se é um lead (não pode editar leads diretamente)
        const isLead = selectedContato.id.startsWith('lead_')
        if (isLead) {
          toast.error('Leads não podem ser editados aqui. Use o CRM para gerenciar leads.')
          return false
        }

        const result = await updateContato(selectedContato.id, contatoData as UpdateContatoData)
        if (result) {
          toast.success('Contato atualizado com sucesso')
          setIsModalOpen(false)
          setSelectedContato(null)
          // Recarregar lista para garantir sincronização
          await fetchContatos(searchQuery, pagination.page)
          return true
        } else {
          toast.error('Erro ao atualizar contato')
          return false
        }
      } else {
        const result = await createContato(contatoData as CreateContatoData)
        if (result) {
          toast.success('Contato criado com sucesso')
          setIsModalOpen(false)
          setSelectedContato(null)
          // Recarregar lista para garantir sincronização
          await fetchContatos(searchQuery, pagination.page)
          return true
        } else {
          toast.error('Erro ao criar contato')
          return false
        }
      }
    } catch (error) {
      console.error('Erro ao salvar contato:', error)
      toast.error('Erro ao salvar contato')
      return false
    }
  }

  // Busca com debounce - usando ref para evitar loop infinito
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchContatosRef.current(searchQuery)
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  return (
    <div className="min-h-screen overflow-x-hidden">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Contatos
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Gerencie seus contatos e leads qualificados
                </p>
                <div className="mt-2 flex items-center text-sm text-green-600">
                  <span className="mr-2">💡</span>
                  <span>Nome + Telefone + Email são obrigatórios para criar um contato</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </Button>
                <Button onClick={handleCreateContato}>
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Contato
                </Button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Contatos</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalContatos}</div>
                <p className="text-xs text-muted-foreground">
                  {isLoading ? 'Carregando...' : 'Contatos cadastrados'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Contatos Ativos</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{contatosAtivos}</div>
                <p className="text-xs text-muted-foreground">
                  Contatos ativos no sistema
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
                <AlertCircle className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {totalContatos > 0 ? Math.round((contatosAtivos / totalContatos) * 100) : 0}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Leads convertidos em contatos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Novos Hoje</CardTitle>
                <UserPlus className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">0</div>
                <p className="text-xs text-muted-foreground">
                  Contatos criados hoje
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar contatos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-shrink-0"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Filtros
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Loading State */}
          {isLoading && (
            <Card className="text-center py-12">
              <CardContent>
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400">
                  Carregando contatos...
                </p>
              </CardContent>
            </Card>
          )}

          {/* Error State */}
          {error && (
            <Card className="text-center py-12">
              <CardContent>
                <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
                <p className="text-red-500 dark:text-red-400">
                  Erro ao carregar contatos: {error}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Contatos List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredContatos.map((contato) => {
              const isLead = contato.id.startsWith('lead_')
              const leadStatus = contato.metadata?.lead_status
              
              return (
                <Card key={contato.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          "h-10 w-10 rounded-full flex items-center justify-center",
                          isLead ? "bg-blue-600" : "bg-green-600"
                        )}>
                          <span className="text-white font-medium text-sm">
                            {contato.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            {contato.name}
                            {isLead && (
                              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                Lead
                              </Badge>
                            )}
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            {contato.source && (
                              <Badge variant="secondary" className="text-xs">
                                {contato.source}
                              </Badge>
                            )}
                            {isLead && leadStatus && (
                              <Badge 
                                variant="outline" 
                                className={cn(
                                  "text-xs",
                                  leadStatus === 'WON' && "bg-green-50 text-green-700 border-green-200",
                                  leadStatus === 'LOST' && "bg-red-50 text-red-700 border-red-200",
                                  leadStatus === 'NEGOTIATION' && "bg-yellow-50 text-yellow-700 border-yellow-200",
                                  leadStatus === 'QUALIFIED' && "bg-blue-50 text-blue-700 border-blue-200",
                                  leadStatus === 'NEW' && "bg-gray-50 text-gray-700 border-gray-200"
                                )}
                              >
                                {leadStatus}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditContato(contato)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteContato(contato.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                      <Phone className="h-4 w-4" />
                      <span>{contato.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                      <Mail className="h-4 w-4" />
                      <span>{contato.email}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>
                        Criado em {new Date(contato.created_at).toLocaleDateString('pt-BR')}
                      </span>
                      <Badge 
                        variant={contato.is_active ? "default" : "secondary"}
                        className={cn(
                          contato.is_active 
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
                        )}
                      >
                        {contato.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Empty State */}
          {filteredContatos.length === 0 && !isLoading && (
            <Card className="text-center py-12">
              <CardContent>
                <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Nenhum contato encontrado
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  {searchQuery 
                    ? 'Tente ajustar sua busca ou filtros.'
                    : 'Comece criando seu primeiro contato.'
                  }
                </p>
                {!searchQuery && (
                  <Button onClick={handleCreateContato}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeiro Contato
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Mostrando {((pagination.page - 1) * pagination.limit) + 1} a {Math.min(pagination.page * pagination.limit, pagination.total)} de {pagination.total} contatos
                  </p>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pagination.page === 1}
                      onClick={() => fetchContatos(searchQuery, pagination.page - 1)}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pagination.page === pagination.pages}
                      onClick={() => fetchContatos(searchQuery, pagination.page + 1)}
                    >
                      Próxima
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Modal */}
      <ContatoModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedContato(null)
        }}
        contato={selectedContato}
        onSubmit={handleSubmitContato}
        loading={isLoading}
      />
    </div>
  )
}
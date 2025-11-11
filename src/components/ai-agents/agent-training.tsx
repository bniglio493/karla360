'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Clock, 
  Plus, 
  Search, 
  FileText, 
  Globe, 
  Video, 
  File, 
  Image, 
  Mic, 
  Upload,
  Trash2,
  Edit
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ToastContainer } from '@/components/ui/toast-container'
import { useToast } from '@/components/ui/toast-notification'
import { AIAgent, AIAgentTraining, TrainingType } from '@/types/ai-agent'

interface AgentTrainingProps {
  agent: AIAgent
}

const trainingTypes = [
  { value: 'TEXT', label: 'Texto', icon: FileText },
  { value: 'WEBSITE', label: 'Website', icon: Globe },
  { value: 'VIDEO', label: 'Vídeo', icon: Video },
  { value: 'DOCUMENT', label: 'Documento', icon: File },
]

export function AgentTraining({ agent }: AgentTrainingProps) {
  const [trainings, setTrainings] = useState<AIAgentTraining[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState<TrainingType>('TEXT')
  const [newTraining, setNewTraining] = useState({
    title: '',
    content: '',
    url: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const supabase = createClient()
  const { toasts, showSuccess, showError, removeToast } = useToast()

  useEffect(() => {
    fetchTrainings()
  }, [agent.id])

  const fetchTrainings = async () => {
    try {
      const { data, error } = await supabase
        .from('ai_agent_trainings')
        .select('*')
        .eq('agent_id', agent.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching trainings:', error)
        return
      }

      setTrainings(data || [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTraining = async () => {
    if (!supabase) {
      showError('Erro de conexão', 'Não foi possível conectar ao banco de dados.')
      return
    }

    if (!newTraining.title.trim()) {
      showError('Título obrigatório', 'Informe um título para o treinamento.')
      return
    }

    if (activeTab === 'TEXT' && !newTraining.content.trim()) {
      showError('Conteúdo obrigatório', 'Preencha o conteúdo em texto do treinamento.')
      return
    }

    if ((activeTab === 'WEBSITE' || activeTab === 'VIDEO') && !newTraining.url.trim()) {
      showError('URL obrigatória', 'Informe uma URL válida para cadastrar este treinamento.')
      return
    }

    if (activeTab === 'DOCUMENT') {
      showError('Em breve', 'O upload de documentos estará disponível em breve.')
      return
    }

    try {
      setIsSubmitting(true)
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        showError('Sessão expirada', 'Faça login novamente para cadastrar treinamentos.')
        return
      }

      const trainingData = {
        agent_id: agent.id,
        type: activeTab,
        title: newTraining.title.trim(),
        content: activeTab === 'TEXT' ? newTraining.content.trim() : undefined,
        url: activeTab === 'WEBSITE' || activeTab === 'VIDEO' ? newTraining.url.trim() : undefined,
        created_by: session.user.id,
      }

      const { error } = await supabase
        .from('ai_agent_trainings')
        .insert(trainingData)

      if (error) {
        console.error('Error creating training:', error)
        showError('Erro ao cadastrar', 'Não foi possível salvar o treinamento. Tente novamente.')
        return
      }

      showSuccess('Treinamento cadastrado', 'O conteúdo foi adicionado ao agente com sucesso.')
      setNewTraining({ title: '', content: '', url: '' })
      fetchTrainings()
    } catch (error) {
      console.error('Error:', error)
      showError('Erro inesperado', 'Ocorreu um erro ao cadastrar o treinamento.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteTraining = async (trainingId: string) => {
    if (!supabase) {
      showError('Erro de conexão', 'Não foi possível conectar ao banco de dados.')
      return
    }

    try {
      const { error } = await supabase
        .from('ai_agent_trainings')
        .delete()
        .eq('id', trainingId)

      if (error) {
        console.error('Error deleting training:', error)
        showError('Erro ao excluir', 'Não foi possível excluir o treinamento.')
        return
      }

      showSuccess('Treinamento removido', 'O treinamento foi excluído com sucesso.')
      fetchTrainings()
    } catch (error) {
      console.error('Error:', error)
      showError('Erro inesperado', 'Ocorreu um erro ao excluir o treinamento.')
    }
  }

  const filteredTrainings = trainings.filter(training =>
    training.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    training.content?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getTrainingIcon = (type: TrainingType) => {
    const trainingType = trainingTypes.find(t => t.value === type)
    return trainingType?.icon || FileText
  }

  const getTrainingLabel = (type: TrainingType) => {
    const trainingType = trainingTypes.find(t => t.value === type)
    return trainingType?.label || 'Texto'
  }

  return (
    <>
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Treinamentos</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Treine seu agente com diferentes tipos de conteúdo
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Buscar treinamento"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
        </div>
      </div>

      {/* Training Types Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TrainingType)}>
        <TabsList className="grid w-full grid-cols-4">
          {trainingTypes.map((type) => {
            const Icon = type.icon
            return (
              <TabsTrigger key={type.value} value={type.value} className="flex items-center space-x-2">
                <Icon className="h-4 w-4" />
                <span>{type.label}</span>
              </TabsTrigger>
            )
          })}
        </TabsList>

        {/* Text Training */}
        <TabsContent value="TEXT" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Novo treinamento via texto</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Título do treinamento</Label>
                <Input
                  id="title"
                  value={newTraining.title}
                  onChange={(e) => setNewTraining({ ...newTraining, title: e.target.value })}
                  placeholder="Ex: Informações sobre o produto"
                  className="mt-1"
                />
              </div>
              
              <div className="relative">
                <Label htmlFor="content">Conteúdo</Label>
                <Textarea
                  id="content"
                  value={newTraining.content}
                  onChange={(e) => setNewTraining({ ...newTraining, content: e.target.value })}
                  placeholder="Escreva uma afirmação e tecle enter para cadastrar..."
                  className="mt-1 min-h-[120px] resize-none"
                />
                <div className="absolute top-2 right-2 flex items-center space-x-1 text-sm text-gray-500">
                  <span>{newTraining.content.length}/1028</span>
                </div>
                
                {/* Media Icons */}
                <div className="absolute bottom-2 left-2 flex items-center space-x-2">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Image className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Video className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Mic className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <File className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleCreateTraining} disabled={isSubmitting}>
                  Cadastrar
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Website Training */}
        <TabsContent value="WEBSITE" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Treinamento via website</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="website-title">Título do treinamento</Label>
                <Input
                  id="website-title"
                  value={newTraining.title}
                  onChange={(e) => setNewTraining({ ...newTraining, title: e.target.value })}
                  placeholder="Ex: Site da empresa"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="website-url">URL do website</Label>
                <Input
                  id="website-url"
                  type="url"
                  value={newTraining.url}
                  onChange={(e) => setNewTraining({ ...newTraining, url: e.target.value })}
                  placeholder="https://exemplo.com"
                  className="mt-1"
                />
              </div>

              <div className="flex justify-end">
                <Button onClick={handleCreateTraining} disabled={isSubmitting}>
                  Cadastrar
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Video Training */}
        <TabsContent value="VIDEO" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Treinamento via vídeo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="video-title">Título do treinamento</Label>
                <Input
                  id="video-title"
                  value={newTraining.title}
                  onChange={(e) => setNewTraining({ ...newTraining, title: e.target.value })}
                  placeholder="Ex: Apresentação do produto"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="video-url">URL do vídeo</Label>
                <Input
                  id="video-url"
                  type="url"
                  value={newTraining.url}
                  onChange={(e) => setNewTraining({ ...newTraining, url: e.target.value })}
                  placeholder="https://youtube.com/watch?v=..."
                  className="mt-1"
                />
              </div>

              <div className="flex justify-end">
                <Button onClick={handleCreateTraining} disabled={isSubmitting}>
                  Cadastrar
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Document Training */}
        <TabsContent value="DOCUMENT" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Treinamento via documento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="document-title">Título do treinamento</Label>
                <Input
                  id="document-title"
                  value={newTraining.title}
                  onChange={(e) => setNewTraining({ ...newTraining, title: e.target.value })}
                  placeholder="Ex: Manual do produto"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="document-upload">Upload do documento</Label>
                <div className="mt-1 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600">
                    Clique para fazer upload ou arraste o arquivo aqui
                  </p>
                  <p className="text-xs text-gray-500">
                    PDF, DOC, DOCX, TXT (máx. 10MB)
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleCreateTraining} disabled={true} variant="outline">
                  Cadastrar
                </Button>
                <p className="text-xs text-gray-500">
                  Upload de documentos estará disponível em breve.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Training List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Treinamentos existentes</CardTitle>
            <Badge variant="outline">
              Itens: {filteredTrainings.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTrainings.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                Nenhum treinamento encontrado
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Comece criando seu primeiro treinamento.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTrainings.map((training) => {
                const Icon = getTrainingIcon(training.type)
                return (
                  <div
                    key={training.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">{training.title}</h4>
                        <p className="text-xs text-gray-500">
                          {getTrainingLabel(training.type)} • {new Date(training.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteTraining(training.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  )
}

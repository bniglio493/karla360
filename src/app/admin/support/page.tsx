'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSupportTickets, useSupportStats, useChatbotConfig, useKnowledgeBase } from '@/hooks/use-support';
import { 
  MessageSquare, 
  Settings, 
  BookOpen, 
  BarChart3, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Bot,
  Users,
  TrendingUp,
  Eye,
  Reply
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function SupportAdminPage() {
  const [activeTab, setActiveTab] = useState('tickets');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [responseText, setResponseText] = useState('');

  // Hooks para dados reais
  const { 
    tickets, 
    loading: ticketsLoading, 
    createTicket, 
    updateTicket, 
    addResponse, 
    resolveTicket 
  } = useSupportTickets({
    status: filterStatus !== 'all' ? filterStatus : undefined,
    priority: filterPriority !== 'all' ? filterPriority : undefined
  });

  const { stats, loading: statsLoading } = useSupportStats();
  const { config: chatbotConfig, loading: configLoading, updateConfig } = useChatbotConfig();
  const { articles, loading: articlesLoading, createArticle, updateArticle, deleteArticle } = useKnowledgeBase();

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-red-100 text-red-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAddResponse = async () => {
    if (!selectedTicket || !responseText.trim()) return;

    try {
      const success = await addResponse(
        selectedTicket.id, 
        responseText, 
        'admin', 
        'Admin'
      );
      
      if (success) {
        toast.success('Resposta adicionada com sucesso!');
        setResponseText('');
        setSelectedTicket(null);
      } else {
        toast.error('Erro ao adicionar resposta');
      }
    } catch (error) {
      toast.error('Erro ao adicionar resposta');
    }
  };

  const handleResolveTicket = async () => {
    if (!selectedTicket || !responseText.trim()) return;

    try {
      const success = await resolveTicket(
        selectedTicket.id, 
        responseText, 
        'admin', 
        'Admin'
      );
      
      if (success) {
        toast.success('Ticket resolvido com sucesso!');
        setResponseText('');
        setSelectedTicket(null);
      } else {
        toast.error('Erro ao resolver ticket');
      }
    } catch (error) {
      toast.error('Erro ao resolver ticket');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Central de Suporte</h1>
          <p className="text-gray-600">Gerencie tickets, chatbot e base de conhecimento</p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={() => setActiveTab('tickets')}>
            <Ticket className="h-4 w-4 mr-2" />
            Tickets
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('chatbot')}>
            <Bot className="h-4 w-4 mr-2" />
            Chatbot
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('knowledge')}>
            <BookOpen className="h-4 w-4 mr-2" />
            Base de Conhecimento
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Tickets</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.total_tickets}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.open_tickets} abertos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Em Progresso</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.in_progress_tickets}
            </div>
            <p className="text-xs text-muted-foreground">
              Sendo atendidos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolvidos</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.resolved_tickets}
            </div>
            <p className="text-xs text-muted-foreground">
              {Math.round((stats.resolved_tickets / Math.max(stats.total_tickets, 1)) * 100)}% do total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfação</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : `${stats.satisfaction_score}/5`}
            </div>
            <p className="text-xs text-muted-foreground">
              Score médio
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="tickets">Tickets</TabsTrigger>
          <TabsTrigger value="chatbot">Chatbot</TabsTrigger>
          <TabsTrigger value="knowledge">Base de Conhecimento</TabsTrigger>
        </TabsList>

        {/* Tickets Tab */}
        <TabsContent value="tickets" className="space-y-4">
          {/* Filters */}
          <div className="flex items-center space-x-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar tickets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="open">Abertos</SelectItem>
                <SelectItem value="in_progress">Em Progresso</SelectItem>
                <SelectItem value="resolved">Resolvidos</SelectItem>
                <SelectItem value="closed">Fechados</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Prioridade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="urgent">Urgente</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
                <SelectItem value="medium">Média</SelectItem>
                <SelectItem value="low">Baixa</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tickets List */}
          <div className="space-y-4">
            {ticketsLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              filteredTickets.map((ticket) => (
                <Card key={ticket.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold">{ticket.subject}</h3>
                          <Badge className={getStatusColor(ticket.status)}>
                            {ticket.status}
                          </Badge>
                          <Badge className={getPriorityColor(ticket.priority)}>
                            {ticket.priority}
                          </Badge>
                          <Badge variant="outline">
                            {ticket.version}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{ticket.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>Por: {ticket.user_name}</span>
                          <span>•</span>
                          <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>Tentativas IA: {ticket.chatbot_attempts}</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setSelectedTicket(ticket)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setSelectedTicket(ticket)}
                        >
                          <Reply className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Chatbot Tab */}
        <TabsContent value="chatbot" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bot className="h-5 w-5" />
                <span>Configuração do Chatbot</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {configLoading ? (
                <div className="flex items-center justify-center h-32">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Status do Chatbot</label>
                      <Select 
                        value={chatbotConfig?.is_active ? 'active' : 'inactive'}
                        onValueChange={(value) => updateConfig({ is_active: value === 'active' })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Ativo</SelectItem>
                          <SelectItem value="inactive">Inativo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Modelo de IA</label>
                      <Select 
                        value={chatbotConfig?.ai_model || 'gpt-3.5-turbo'}
                        onValueChange={(value) => updateConfig({ ai_model: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                          <SelectItem value="gpt-4">GPT-4</SelectItem>
                          <SelectItem value="claude-3-sonnet">Claude 3 Sonnet</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Mensagem de Boas-vindas</label>
                    <Textarea
                      value={chatbotConfig?.welcome_message || ''}
                      onChange={(e) => updateConfig({ welcome_message: e.target.value })}
                      placeholder="Olá! Como posso ajudá-lo hoje?"
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Mensagem de Fallback</label>
                    <Textarea
                      value={chatbotConfig?.fallback_message || ''}
                      onChange={(e) => updateConfig({ fallback_message: e.target.value })}
                      placeholder="Desculpe, não consegui entender. Vou conectar você com um agente humano."
                      rows={3}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Máximo de Tentativas</label>
                      <Input
                        type="number"
                        value={chatbotConfig?.max_attempts || 3}
                        onChange={(e) => updateConfig({ max_attempts: parseInt(e.target.value) })}
                        min="1"
                        max="10"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Limite de Escalação</label>
                      <Input
                        type="number"
                        value={chatbotConfig?.escalation_threshold || 2}
                        onChange={(e) => updateConfig({ escalation_threshold: parseInt(e.target.value) })}
                        min="1"
                        max="5"
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Knowledge Base Tab */}
        <TabsContent value="knowledge" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Base de Conhecimento</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Novo Artigo
            </Button>
          </div>
          
          <div className="space-y-4">
            {articlesLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              articles.map((article) => (
                <Card key={article.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold">{article.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{article.content.substring(0, 100)}...</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant="outline">{article.category}</Badge>
                          <Badge className={article.is_published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                            {article.is_published ? 'Publicado' : 'Rascunho'}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {article.view_count} visualizações
                          </span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Ticket Response Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Responder Ticket</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold">{selectedTicket.subject}</h4>
                <p className="text-sm text-gray-600">{selectedTicket.description}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium">Resposta</label>
                <Textarea
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Digite sua resposta..."
                  rows={4}
                />
              </div>
              
              <div className="flex space-x-2">
                <Button onClick={handleAddResponse}>
                  <Reply className="h-4 w-4 mr-2" />
                  Adicionar Resposta
                </Button>
                <Button onClick={handleResolveTicket} variant="outline">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Resolver Ticket
                </Button>
                <Button onClick={() => setSelectedTicket(null)} variant="outline">
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  BookOpen, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Tag,
  Eye,
  EyeOff
} from 'lucide-react';
import { KnowledgeBase } from '@/types/support';

export default function KnowledgeBasePage() {
  const [articles, setArticles] = useState<KnowledgeBase[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterVersion, setFilterVersion] = useState('all');
  const [isCreating, setIsCreating] = useState(false);
  const [editingArticle, setEditingArticle] = useState<KnowledgeBase | null>(null);
  const [newArticle, setNewArticle] = useState<Partial<KnowledgeBase>>({
    title: '',
    content: '',
    category: '',
    version: 'all',
    tags: [],
    is_active: true
  });

  // Mock data - em produção, isso viria da API
  useEffect(() => {
    setArticles([
      {
        id: '1',
        title: 'Como fazer login no sistema',
        content: 'Para fazer login, acesse a página inicial e clique em "Entrar". Use seu email e senha cadastrados. Se esqueceu a senha, clique em "Esqueci minha senha" e siga as instruções enviadas por email.',
        category: 'authentication',
        version: 'all',
        tags: ['login', 'acesso', 'senha'],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '2',
        title: 'Gestão de leads - Corretor',
        content: 'Na versão Corretor, você pode gerenciar seus leads através do menu "Leads". Lá você pode adicionar novos leads, editar informações, definir status e acompanhar o progresso das negociações.',
        category: 'leads',
        version: 'corretor',
        tags: ['leads', 'clientes', 'vendas'],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '3',
        title: 'Gestão de imóveis - Imobiliária',
        content: 'Na versão Imobiliária, acesse o menu "Imóveis" para cadastrar, editar e gerenciar seu portfólio. Você pode adicionar fotos, descrições, preços e status de disponibilidade.',
        category: 'properties',
        version: 'imobiliaria',
        tags: ['imóveis', 'portfólio', 'cadastro'],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '4',
        title: 'Networking e relacionamentos - Broker',
        content: 'Na versão Broker, use o menu "Rede" para gerenciar seus contatos e relacionamentos. Você pode adicionar novos contatos, categorizar por tipo de negócio e acompanhar interações.',
        category: 'networking',
        version: 'broker',
        tags: ['networking', 'contatos', 'relacionamentos'],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: '5',
        title: 'Problemas de pagamento',
        content: 'Se você está com problemas de pagamento, verifique: 1) Se o cartão não expirou, 2) Se há limite disponível, 3) Se os dados estão corretos. Acesse Configurações > Assinatura para gerenciar pagamentos.',
        category: 'billing',
        version: 'all',
        tags: ['pagamento', 'cobrança', 'cartão'],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]);
  }, []);

  const categories = [
    'authentication',
    'leads',
    'properties',
    'networking',
    'billing',
    'technical',
    'features',
    'general'
  ];

  const versions = [
    { value: 'all', label: 'Todas as versões' },
    { value: 'corretor', label: 'Corretor' },
    { value: 'imobiliaria', label: 'Imobiliária' },
    { value: 'broker', label: 'Broker' }
  ];

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = filterCategory === 'all' || article.category === filterCategory;
    const matchesVersion = filterVersion === 'all' || article.version === filterVersion;
    return matchesSearch && matchesCategory && matchesVersion;
  });

  const handleCreateArticle = () => {
    if (!newArticle.title || !newArticle.content) return;

    const article: KnowledgeBase = {
      id: `article_${Date.now()}`,
      title: newArticle.title,
      content: newArticle.content,
      category: newArticle.category || 'general',
      version: newArticle.version as 'corretor' | 'imobiliaria' | 'broker' | 'all',
      tags: newArticle.tags || [],
      is_active: newArticle.is_active || true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setArticles(prev => [article, ...prev]);
    setNewArticle({
      title: '',
      content: '',
      category: '',
      version: 'all',
      tags: [],
      is_active: true
    });
    setIsCreating(false);
  };

  const handleEditArticle = (article: KnowledgeBase) => {
    setEditingArticle(article);
    setNewArticle(article);
    setIsCreating(true);
  };

  const handleUpdateArticle = () => {
    if (!editingArticle || !newArticle.title || !newArticle.content) return;

    setArticles(prev => prev.map(article => 
      article.id === editingArticle.id 
        ? {
            ...article,
            ...newArticle,
            updated_at: new Date().toISOString()
          }
        : article
    ));

    setEditingArticle(null);
    setNewArticle({
      title: '',
      content: '',
      category: '',
      version: 'all',
      tags: [],
      is_active: true
    });
    setIsCreating(false);
  };

  const handleDeleteArticle = (id: string) => {
    if (confirm('Tem certeza que deseja deletar este artigo?')) {
      setArticles(prev => prev.filter(article => article.id !== id));
    }
  };

  const handleToggleActive = (id: string) => {
    setArticles(prev => prev.map(article => 
      article.id === id 
        ? { ...article, is_active: !article.is_active, updated_at: new Date().toISOString() }
        : article
    ));
  };

  const getVersionColor = (version: string) => {
    const colors = {
      all: 'bg-gray-100 text-gray-800',
      corretor: 'bg-blue-100 text-blue-800',
      imobiliaria: 'bg-green-100 text-green-800',
      broker: 'bg-purple-100 text-purple-800'
    };
    return colors[version as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      authentication: 'bg-red-100 text-red-800',
      leads: 'bg-blue-100 text-blue-800',
      properties: 'bg-green-100 text-green-800',
      networking: 'bg-purple-100 text-purple-800',
      billing: 'bg-yellow-100 text-yellow-800',
      technical: 'bg-orange-100 text-orange-800',
      features: 'bg-indigo-100 text-indigo-800',
      general: 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Base de Conhecimento</h1>
          <p className="text-gray-600">Gerencie os artigos e informações do chatbot</p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Artigo
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar artigos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterVersion} onValueChange={setFilterVersion}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Versão" />
              </SelectTrigger>
              <SelectContent>
                {versions.map(version => (
                  <SelectItem key={version.value} value={version.value}>
                    {version.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Formulário de Criação/Edição */}
      {isCreating && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingArticle ? 'Editar Artigo' : 'Novo Artigo'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Título</Label>
                <Input
                  id="title"
                  value={newArticle.title}
                  onChange={(e) => setNewArticle(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Título do artigo"
                />
              </div>
              <div>
                <Label htmlFor="category">Categoria</Label>
                <Select
                  value={newArticle.category}
                  onValueChange={(value) => setNewArticle(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="content">Conteúdo</Label>
              <Textarea
                id="content"
                value={newArticle.content}
                onChange={(e) => setNewArticle(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Conteúdo do artigo..."
                rows={6}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="version">Versão</Label>
                <Select
                  value={newArticle.version}
                  onValueChange={(value) => setNewArticle(prev => ({ ...prev, version: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a versão" />
                  </SelectTrigger>
                  <SelectContent>
                    {versions.map(version => (
                      <SelectItem key={version.value} value={version.value}>
                        {version.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="tags">Tags (separadas por vírgula)</Label>
                <Input
                  id="tags"
                  value={newArticle.tags?.join(', ') || ''}
                  onChange={(e) => setNewArticle(prev => ({ 
                    ...prev, 
                    tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag)
                  }))}
                  placeholder="Ex: login, acesso, senha"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={newArticle.is_active}
                onCheckedChange={(checked) => setNewArticle(prev => ({ ...prev, is_active: checked }))}
              />
              <Label htmlFor="is_active">Artigo ativo</Label>
            </div>

            <div className="flex space-x-2">
              <Button
                onClick={editingArticle ? handleUpdateArticle : handleCreateArticle}
                disabled={!newArticle.title || !newArticle.content}
              >
                {editingArticle ? 'Atualizar' : 'Criar'} Artigo
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsCreating(false);
                  setEditingArticle(null);
                  setNewArticle({
                    title: '',
                    content: '',
                    category: '',
                    version: 'all',
                    tags: [],
                    is_active: true
                  });
                }}
              >
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de Artigos */}
      <div className="space-y-4">
        {filteredArticles.map((article) => (
          <Card key={article.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="font-semibold">{article.title}</h3>
                    <Badge className={getVersionColor(article.version)}>
                      {article.version}
                    </Badge>
                    <Badge className={getCategoryColor(article.category)}>
                      {article.category}
                    </Badge>
                    {article.is_active ? (
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        <Eye className="h-3 w-3 mr-1" />
                        Ativo
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <EyeOff className="h-3 w-3 mr-1" />
                        Inativo
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {article.content}
                  </p>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span>Criado: {new Date(article.created_at).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>Atualizado: {new Date(article.updated_at).toLocaleDateString()}</span>
                    {article.tags.length > 0 && (
                      <>
                        <span>•</span>
                        <div className="flex items-center space-x-1">
                          <Tag className="h-3 w-3" />
                          <span>{article.tags.join(', ')}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditArticle(article)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleActive(article.id)}
                  >
                    {article.is_active ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDeleteArticle(article.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">Nenhum artigo encontrado</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || filterCategory !== 'all' || filterVersion !== 'all'
                ? 'Tente ajustar os filtros de busca'
                : 'Comece criando seu primeiro artigo de conhecimento'
              }
            </p>
            {(!searchTerm && filterCategory === 'all' && filterVersion === 'all') && (
              <Button onClick={() => setIsCreating(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Artigo
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

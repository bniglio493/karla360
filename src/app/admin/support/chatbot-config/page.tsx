'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Save, 
  TestTube, 
  Bot, 
  AlertCircle,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import { ChatbotConfig } from '@/types/support';

export default function ChatbotConfigPage() {
  const [config, setConfig] = useState<ChatbotConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Mock config - em produção, isso viria da API
  useEffect(() => {
    setConfig({
      id: '1',
      name: 'Suporte IA Fokus360',
      llm_provider: 'openai',
      llm_model: 'gpt-4',
      api_key: 'sk-***',
      max_attempts: 3,
      temperature: 0.7,
      max_tokens: 1000,
      system_prompt: `Você é um assistente de suporte especializado do sistema Fokus360. 
      Seu objetivo é ajudar usuários com dúvidas sobre o sistema, resolver problemas técnicos e fornecer orientações.
      Seja sempre prestativo, claro e objetivo. Se não conseguir resolver uma questão após algumas tentativas, 
      seja honesto e informe que criará um ticket para a equipe de suporte humano.`,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
  }, []);

  const handleConfigChange = (field: keyof ChatbotConfig, value: any) => {
    if (!config) return;
    
    setConfig(prev => ({
      ...prev!,
      [field]: value
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!config) return;
    
    setIsSaving(true);
    try {
      // Simular salvamento
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Em produção, fazer chamada para API
      console.log('Salvando configuração:', config);
      
      setHasChanges(false);
      setTestResult('Configuração salva com sucesso!');
      setTimeout(() => setTestResult(null), 3000);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      setTestResult('Erro ao salvar configuração');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTest = async () => {
    if (!config) return;
    
    setIsLoading(true);
    try {
      // Simular teste
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Em produção, fazer chamada real para testar a LLM
      setTestResult('Teste realizado com sucesso! A LLM está funcionando corretamente.');
    } catch (error) {
      console.error('Erro no teste:', error);
      setTestResult('Erro no teste da LLM. Verifique as configurações.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!config) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Configuração do Chatbot</h1>
          <p className="text-gray-600">Configure a IA de suporte e gerencie as LLMs</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={config.is_active ? "default" : "secondary"}>
            {config.is_active ? "Ativo" : "Inativo"}
          </Badge>
          <Button
            onClick={handleTest}
            disabled={isLoading}
            variant="outline"
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <TestTube className="h-4 w-4 mr-2" />
            )}
            Testar LLM
          </Button>
          <Button
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
          >
            {isSaving ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Salvar
          </Button>
        </div>
      </div>

      {testResult && (
        <div className={`p-4 rounded-lg flex items-center space-x-2 ${
          testResult.includes('sucesso') || testResult.includes('funcionando')
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {testResult.includes('sucesso') || testResult.includes('funcionando') ? (
            <CheckCircle className="h-5 w-5" />
          ) : (
            <AlertCircle className="h-5 w-5" />
          )}
          <span>{testResult}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configurações Básicas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Configurações Básicas</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Nome do Chatbot</Label>
              <Input
                id="name"
                value={config.name}
                onChange={(e) => handleConfigChange('name', e.target.value)}
                placeholder="Nome do chatbot"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={config.is_active}
                onCheckedChange={(checked) => handleConfigChange('is_active', checked)}
              />
              <Label htmlFor="is_active">Chatbot Ativo</Label>
            </div>

            <div>
              <Label htmlFor="max_attempts">Máximo de Tentativas</Label>
              <Input
                id="max_attempts"
                type="number"
                min="1"
                max="10"
                value={config.max_attempts}
                onChange={(e) => handleConfigChange('max_attempts', parseInt(e.target.value))}
              />
              <p className="text-xs text-gray-500 mt-1">
                Número de tentativas antes de escalar para suporte humano
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Configurações da LLM */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bot className="h-5 w-5" />
              <span>Configurações da LLM</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="llm_provider">Provedor LLM</Label>
              <Select
                value={config.llm_provider}
                onValueChange={(value) => handleConfigChange('llm_provider', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o provedor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI</SelectItem>
                  <SelectItem value="anthropic">Anthropic</SelectItem>
                  <SelectItem value="google">Google</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="llm_model">Modelo</Label>
              <Input
                id="llm_model"
                value={config.llm_model}
                onChange={(e) => handleConfigChange('llm_model', e.target.value)}
                placeholder="Ex: gpt-4, claude-3, etc."
              />
            </div>

            <div>
              <Label htmlFor="api_key">API Key</Label>
              <Input
                id="api_key"
                type="password"
                value={config.api_key}
                onChange={(e) => handleConfigChange('api_key', e.target.value)}
                placeholder="Sua API key"
              />
              <p className="text-xs text-gray-500 mt-1">
                A API key é armazenada de forma segura e criptografada
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="temperature">Temperature</Label>
                <Input
                  id="temperature"
                  type="number"
                  min="0"
                  max="2"
                  step="0.1"
                  value={config.temperature}
                  onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="max_tokens">Max Tokens</Label>
                <Input
                  id="max_tokens"
                  type="number"
                  min="100"
                  max="4000"
                  value={config.max_tokens}
                  onChange={(e) => handleConfigChange('max_tokens', parseInt(e.target.value))}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Prompt */}
      <Card>
        <CardHeader>
          <CardTitle>System Prompt</CardTitle>
          <p className="text-sm text-gray-600">
            Instruções que definem o comportamento e personalidade do chatbot
          </p>
        </CardHeader>
        <CardContent>
          <Textarea
            value={config.system_prompt}
            onChange={(e) => handleConfigChange('system_prompt', e.target.value)}
            placeholder="Digite as instruções para o chatbot..."
            rows={8}
            className="font-mono text-sm"
          />
          <div className="mt-2 text-xs text-gray-500">
            {config.system_prompt.length} caracteres
          </div>
        </CardContent>
      </Card>

      {/* Configurações Avançadas */}
      <Card>
        <CardHeader>
          <CardTitle>Configurações Avançadas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="created_at">Criado em</Label>
              <Input
                id="created_at"
                value={new Date(config.created_at).toLocaleString()}
                disabled
              />
            </div>
            <div>
              <Label htmlFor="updated_at">Atualizado em</Label>
              <Input
                id="updated_at"
                value={new Date(config.updated_at).toLocaleString()}
                disabled
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

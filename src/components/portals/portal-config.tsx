// ============================================
// COMPONENTE DE CONFIGURAÇÃO DE PORTALS
// ============================================

'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { usePortals } from '@/hooks/use-portals'
import { PortalType, PortalCredentials } from '@/lib/portals/types'
import { PORTAL_CONFIGS } from '@/lib/portals/types'
import { 
  Settings, 
  Plus, 
  Trash2, 
  TestTube, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  Globe,
  Key,
  AlertCircle
} from 'lucide-react'

export function PortalConfig() {
  const {
    connectors,
    isLoading,
    error,
    addConnector,
    removeConnector,
    updateCredentials,
    testConnections,
    refetch
  } = usePortals()

  const [selectedPortal, setSelectedPortal] = useState<PortalType | null>(null)
  const [credentials, setCredentials] = useState<Partial<PortalCredentials>>({})
  const [isAdding, setIsAdding] = useState(false)
  const [isTesting, setIsTesting] = useState(false)

  // ============================================
  // HANDLERS
  // ============================================

  const handleAddConnector = async () => {
    if (!selectedPortal) return

    setIsAdding(true)
    try {
      const success = await addConnector(selectedPortal, credentials as PortalCredentials)
      if (success) {
        setCredentials({})
        setSelectedPortal(null)
      }
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemoveConnector = async (portalType: PortalType) => {
    await removeConnector(portalType)
  }

  const handleTestConnections = async () => {
    setIsTesting(true)
    try {
      await testConnections()
    } finally {
      setIsTesting(false)
    }
  }

  const handleCredentialChange = (field: keyof PortalCredentials, value: string) => {
    setCredentials(prev => ({ ...prev, [field]: value }))
  }

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        Carregando conectores...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Configuração de Portals</h2>
          <p className="text-muted-foreground">
            Gerencie as integrações com portais imobiliários
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={handleTestConnections}
            disabled={isTesting}
          >
            {isTesting ? (
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <TestTube className="h-4 w-4 mr-2" />
            )}
            Testar Conexões
          </Button>
          <Button onClick={refetch}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Conectores Ativos</TabsTrigger>
          <TabsTrigger value="add">Adicionar Conector</TabsTrigger>
          <TabsTrigger value="available">Portals Disponíveis</TabsTrigger>
        </TabsList>

        {/* Conectores Ativos */}
        <TabsContent value="active" className="space-y-4">
          {connectors.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Globe className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Nenhum conector configurado</h3>
                <p className="text-muted-foreground mb-4">
                  Configure conectores para sincronizar suas propriedades com portais imobiliários
                </p>
                <Button onClick={() => setSelectedPortal('zap')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Primeiro Conector
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {connectors.map((connector) => (
                <Card key={connector.portalType}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <CardTitle className="text-lg">{connector.name}</CardTitle>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveConnector(connector.portalType)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <CardDescription>
                      {connector.country === 'BR' ? '🇧🇷 Brasil' : '🇵🇹 Portugal'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Status:</span>
                      <Badge variant={connector.isConnected ? 'default' : 'destructive'}>
                        {connector.isConnected ? 'Conectado' : 'Desconectado'}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Rate Limit:</span>
                      <span className="text-sm">
                        {connector.rateLimit.used}/{connector.rateLimit.limit}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Operações:</span>
                      <span className="text-sm">
                        {connector.supportedOperations.length}
                      </span>
                    </div>
                    
                    <div className="pt-2">
                      <div className="text-xs text-muted-foreground mb-1">
                        Última atividade:
                      </div>
                      <div className="text-xs">
                        {new Date(connector.lastActivity).toLocaleString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Adicionar Conector */}
        <TabsContent value="add" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Adicionar Novo Conector</CardTitle>
              <CardDescription>
                Configure as credenciais para conectar com um portal imobiliário
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="portal-type">Portal</Label>
                <Select
                  value={selectedPortal || ''}
                  onValueChange={(value) => setSelectedPortal(value as PortalType)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um portal" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PORTAL_CONFIGS).map(([type, config]) => (
                      <SelectItem key={type} value={type}>
                        <div className="flex items-center space-x-2">
                          <span>{config.country === 'BR' ? '🇧🇷' : '🇵🇹'}</span>
                          <span>{config.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedPortal && PORTAL_CONFIGS[selectedPortal] && (
                <div className="space-y-4">
                  {PORTAL_CONFIGS[selectedPortal].authType === 'api_key' && (
                    <div>
                      <Label htmlFor="api-key">API Key</Label>
                      <Input
                        id="api-key"
                        type="password"
                        placeholder="Sua API key"
                        value={credentials.apiKey || ''}
                        onChange={(e) => handleCredentialChange('apiKey', e.target.value)}
                      />
                    </div>
                  )}

                  {PORTAL_CONFIGS[selectedPortal].authType === 'oauth' && (
                    <>
                      <div>
                        <Label htmlFor="client-id">Client ID</Label>
                        <Input
                          id="client-id"
                          placeholder="Seu Client ID"
                          value={credentials.clientId || ''}
                          onChange={(e) => handleCredentialChange('clientId', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="client-secret">Client Secret</Label>
                        <Input
                          id="client-secret"
                          type="password"
                          placeholder="Seu Client Secret"
                          value={credentials.clientSecret || ''}
                          onChange={(e) => handleCredentialChange('clientSecret', e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  {PORTAL_CONFIGS[selectedPortal].authType === 'basic' && (
                    <>
                      <div>
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          placeholder="Seu username"
                          value={credentials.username || ''}
                          onChange={(e) => handleCredentialChange('username', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="password">Password</Label>
                        <Input
                          id="password"
                          type="password"
                          placeholder="Sua senha"
                          value={credentials.password || ''}
                          onChange={(e) => handleCredentialChange('password', e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  <Button
                    onClick={handleAddConnector}
                    disabled={isAdding}
                    className="w-full"
                  >
                    {isAdding ? (
                      <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Plus className="h-4 w-4 mr-2" />
                    )}
                    Adicionar Conector
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Portals Disponíveis */}
        <TabsContent value="available" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(PORTAL_CONFIGS).map(([type, config]) => (
              <Card key={type}>
                <CardHeader>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{config.country === 'BR' ? '🇧🇷' : '🇵🇹'}</span>
                    <CardTitle className="text-lg">{config.name}</CardTitle>
                  </div>
                  <CardDescription>
                    {config.country === 'BR' ? 'Brasil' : 'Portugal'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Autenticação:</span>
                    <Badge variant="outline">
                      {config.authType === 'api_key' ? 'API Key' : 
                       config.authType === 'oauth' ? 'OAuth 2.0' : 'Basic'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Rate Limit:</span>
                    <span className="text-sm">
                      {config.rateLimit.requests}/{config.rateLimit.per}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Operações:</span>
                    <span className="text-sm">
                      {config.supportedOperations.join(', ')}
                    </span>
                  </div>
                  
                  <div className="pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setSelectedPortal(type as PortalType)}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Configurar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

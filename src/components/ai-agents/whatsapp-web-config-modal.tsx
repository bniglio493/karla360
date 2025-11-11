'use client'

import { useState, useEffect, useRef } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  MessageCircle, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  Copy,
  ExternalLink,
  XCircle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import * as QRCode from 'qrcode'
import { AIAgent, AIAgentChannel } from '@/types/ai-agent'
import WhatsappQRClient from '@/components/WhatsappQRClient'

interface WhatsAppWebConfigModalProps {
  isOpen: boolean
  onClose: () => void
  agent: AIAgent
  channel?: AIAgentChannel
  onSave: (config: any) => void
}

export function WhatsAppWebConfigModal({ 
  isOpen, 
  onClose, 
  agent, 
  channel, 
  onSave 
}: WhatsAppWebConfigModalProps) {
  // console.log('WhatsAppWebConfigModal rendered:', { isOpen, agent: agent?.id, channel: channel?.id })
  
  const [config, setConfig] = useState({
    session_name: channel?.config?.session_name || `agent-${agent.id}`,
    phone_number: channel?.config?.phone_number || '',
  })
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [testResult, setTestResult] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')
  const [qrDataURL, setQrDataURL] = useState<string | null>(null)
  const [pairCode, setPairCode] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null)
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'starting' | 'waiting_qr' | 'connected' | 'error'>('idle')
  const [pollingCount, setPollingCount] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const supabase = createClient()

  // Verificar se já está conectado ao abrir o modal
  useEffect(() => {
    if (isOpen && channel?.config?.is_connected) {
      setStep(2) // Ir direto para o passo do QR Code
      setIsConnected(true)
      setPhoneNumber(
        channel.config.phoneNumber ||
        channel.config.phone_number ||
        'Número não detectado'
      )
    }
  }, [isOpen, channel?.config?.is_connected, channel?.config?.phoneNumber, channel?.config?.phone_number])

  // Limpar intervalo quando o componente for desmontado
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }
  }, [])

  const handleSave = async () => {
    setLoading(true)
    try {
      if (!onSave) {
        console.error('onSave function not provided')
        return
      }
      await onSave(config)
      onClose()
    } catch (error) {
      console.error('Error saving WhatsApp Web config:', error)
    } finally {
      setLoading(false)
    }
  }

  const validateWhatsAppChannel = async (agentId: string) => {
    try {
      console.log('🔍 Validating WhatsApp channel for agent:', agentId)
      const response = await fetch(`/api/test/whatsapp-web-status/${agentId}`)
      const status = await response.json()
      
      if (status.error === 'WhatsApp Web service not found') {
        console.log('⚠️ Canal WhatsApp não encontrado, criando automaticamente...')
        return await createWhatsAppChannel(agentId)
      }
      
      console.log('✅ Canal WhatsApp validado com sucesso')
      return true
    } catch (error) {
      console.error('❌ Erro ao validar canal WhatsApp:', error)
      return false
    }
  }

  const createWhatsAppChannel = async (agentId: string) => {
    try {
      console.log('🔧 Creating WhatsApp channel for agent:', agentId)
      const response = await fetch('/api/test/create-whatsapp-web-channel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ agentId })
      })
      
      if (response.ok) {
        const result = await response.json()
        console.log('✅ Canal WhatsApp criado com sucesso:', result)
        return true
      } else {
        const error = await response.json()
        console.error('❌ Erro ao criar canal WhatsApp:', error)
        return false
      }
    } catch (error) {
      console.error('❌ Erro ao criar canal WhatsApp:', error)
      return false
    }
  }

  const checkWSBotHealth = async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/whatsapp/status', { 
        cache: 'no-store',
        signal: AbortSignal.timeout(3000) // Reduzir timeout
      })
      
      if (!response.ok) {
        return false
      }
      
      const data = await response.json()
      // Verificar se conseguiu se comunicar com WS-Bot
      // Se success é false, pode ser que WS-Bot não está rodando
      if (!data.success && data.data?.lastError?.includes('fetch')) {
        return false
      }
      
      return true
    } catch (error) {
      console.error('❌ WS-Bot not responding:', error)
      return false
    }
  }

  const handleStartConnection = async () => {
    // Prevenir múltiplas chamadas simultâneas
    if (loading || connectionStatus === 'starting' || connectionStatus === 'waiting_qr' || connectionStatus === 'connected') {
      console.log('⚠️ Service already in progress, skipping...')
      return
    }

    console.log('🚀 Starting WhatsApp Agent connection for agent:', agent.id)
    setLoading(true)
    setConnectionStatus('starting')
    setPollingCount(0)
    setError(null)
    
    try {
      // 1. Verificar se WS-Bot está respondendo
      console.log('🔍 Checking WS-Bot health...')
      let isHealthy = await checkWSBotHealth()
      
      // 2. Se não estiver rodando, mostrar mensagem clara para o usuário
      if (!isHealthy) {
        setConnectionStatus('error')
        setError(
          '⚠️ WS-Bot não está rodando!\n\n' +
          'Por favor, inicie o WS-Bot primeiro:\n\n' +
          '1. Abra um terminal\n' +
          '2. Execute: cd ws-bot && npm start\n' +
          '3. Aguarde o WS-Bot iniciar (porta 8080)\n' +
          '4. Tente conectar novamente\n\n' +
          'Ou execute: npm run start:full'
        )
        setLoading(false)
        return
      }
      
      console.log('✅ WS-Bot is healthy')
      
      // 2. Verificar/criar canal WhatsApp se necessário
      console.log('🔍 Validating WhatsApp channel...')
      await validateWhatsAppChannel(agent.id)
      
      // 3. Inicializar WS-Bot diretamente (sem WhatsAppAgentService que cria instâncias separadas)
      // O WS-Bot é o serviço único que gerencia a conexão WhatsApp
      console.log('🚀 Inicializando WS-Bot diretamente...')
      setConnectionStatus('waiting_qr')
      
      // Verificar se precisa resetar (circuit breaker) antes de começar
      let shouldReset = false;
      try {
        const statusCheck = await fetch('/api/whatsapp/status', { cache: 'no-store', signal: AbortSignal.timeout(3000) });
        if (statusCheck.ok) {
          const statusData = await statusCheck.json();
          shouldReset = statusData.data?.circuitOpen === true;
          if (shouldReset) {
            console.log('🔄 Circuit breaker detectado, resetando antes de iniciar...');
          }
        }
      } catch (e) {
        console.warn('⚠️ Não foi possível verificar status, continuando...', e);
      }
      
      // Iniciar polling imediatamente (ele vai tentar obter QR)
      pollConnectionStatus()
      
      // Após 1 segundo, tentar obter QR (primeira tentativa)
      setTimeout(() => {
        requestQR(shouldReset).catch(() => {
          // Se falhar, o polling continuará tentando automaticamente
          if (process.env.NODE_ENV === 'development') {
            console.log('⚠️ Primeira tentativa de QR falhou, polling continuará...');
          }
        });
      }, 1000)
    } catch (error) {
      console.error('❌ Error:', error)
      setConnectionStatus('error')
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido'
      setError(`Erro ao iniciar conexão: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  const pollConnectionStatus = async () => {
    // Prevenir múltiplos intervalos de polling
    if (pollingIntervalRef.current) {
      console.log('⚠️ Polling already active, skipping...')
      return
    }

    console.log('🔄 Starting polling for Baileys WhatsApp status...')
    let pollCount = 0
    const maxPolls = 60 // 2 minutos de polling (60 * 2s = 120s)
    let lastQRAttempt = 0
    
    const interval = setInterval(async () => {
      pollCount++
      setPollingCount(pollCount)
      // Apenas logar a cada 10 tentativas para não poluir console
      if (pollCount % 10 === 0 || process.env.NODE_ENV === 'development') {
        if (process.env.NODE_ENV === 'development') {
          console.log(`🔄 Polling attempt ${pollCount}/${maxPolls}`)
        }
      }
      
      try {
        // Usar microserviço WS-Bot
        const response = await fetch(`/api/whatsapp/status`, { cache: 'no-store' })
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
        
        const data = await response.json()
        // Apenas logar em dev ou quando houver mudança importante
        if (process.env.NODE_ENV === 'development' && (data.success || pollCount % 10 === 0)) {
          console.log('📊 WS-Bot response:', data)
        }
        
        if (data.success) {
          if (data.data.connected) {
            console.log('✅ WhatsApp conectado via WS-Bot!')
            setIsConnected(true)
            setConnectionStatus('connected')
            setQrDataURL(null)
            setPairCode(null)
            clearInterval(interval)
            pollingIntervalRef.current = null
            onClose()
            return
          } else {
            console.log('⏳ Aguardando conexão via WS-Bot...')
            setConnectionStatus('waiting_qr')
            
            // Tentar obter QR code via API REST quando disponível
            // Tentar a cada 2 polls (mais frequente) quando hasQR mudar para true
            if (data.data.hasQR && !qrDataURL) {
              // Se QR está disponível mas ainda não pegamos, tentar obter
              if (pollCount - lastQRAttempt >= 2 || lastQRAttempt === 0) {
                console.log('📱 QR disponível no WS-Bot, tentando obter via API REST...')
                lastQRAttempt = pollCount
                
                // Tentar buscar QR code via API REST (sem reset - QR já existe)
                requestQR(false).catch((err) => {
                  // Silenciar erro - tentará novamente no próximo poll
                  if (process.env.NODE_ENV === 'development') {
                    console.log('⚠️ Erro ao buscar QR via REST, tentando novamente...', err)
                  }
                })
              }
            } else if (!data.data.hasQR && pollCount > 15 && !qrDataURL) {
              // Se após 15 polls ainda não tem QR e não estamos tentando, pode estar travado
              // Tentar uma vez sem reset primeiro
              if (pollCount - lastQRAttempt >= 5) {
                console.log('🔄 Após 15 polls sem QR, tentando forçar inicialização...')
                lastQRAttempt = pollCount
                // Tentar sem reset primeiro (apenas inicializar)
                requestQR(false).catch(() => {})
              }
            }
          }
        } else {
          // Não exibir erros técnicos ao usuário - silenciar completamente
          // Erros temporários são normais durante inicialização do WS-Bot
          // Continuar tentando silenciosamente
        }
        
        // Timeout após maxPolls tentativas
        if (pollCount >= maxPolls) {
          console.warn('⏰ Polling timeout reached after 2 minutes')
          setConnectionStatus('error')
          setError('Tempo limite excedido. Por favor, tente novamente ou use o Pairing Code.')
          clearInterval(interval)
          pollingIntervalRef.current = null
        }
        
      } catch (error) {
        // Silenciar erros temporários durante polling - são normais
        // Só parar se atingir maxPolls
        if (pollCount >= maxPolls) {
          setConnectionStatus('error')
          setError('Erro ao verificar status. Por favor, tente novamente.')
          clearInterval(interval)
          pollingIntervalRef.current = null
        }
      }
    }, 2000)

    // Armazenar referência do intervalo
    pollingIntervalRef.current = interval
  }

  const handleTest = async () => {
    setTestResult('testing')
    try {
      const response = await fetch(`/api/whatsapp/status`)
      const data = await response.json()
      
      if (data.success && data.data.connected) {
        setTestResult('success')
        setIsConnected(true)
        setPhoneNumber('WhatsApp conectado via WS-Bot')
      } else {
        setTestResult('error')
      }
    } catch (error) {
      setTestResult('error')
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  async function requestQR(forceReset: boolean = false) {
    // Não mostrar loading se já estiver em processo de conexão
    if (!loading) {
      setLoading(true);
    }
    setError(null);

    const start = Date.now();
    let attempts = 0;
    const maxAttempts = 10; // Reduzir tentativas - mais rápido
    const maxTime = 60000; // 60 segundos máximo
    
    // Reset apenas se explicitamente solicitado E após verificar circuit breaker
    let needsReset = false;
    if (forceReset) {
      // Verificar se realmente precisa resetar (circuit breaker ativo)
      try {
        const statusCheck = await fetch('/api/whatsapp/status', { cache: 'no-store' });
        if (statusCheck.ok) {
          const statusData = await statusCheck.json();
          needsReset = statusData.data?.circuitOpen === true;
          if (!needsReset) {
            console.log('✅ WS-Bot não precisa de reset');
          }
        }
      } catch (e) {
        // Se não conseguir verificar, assumir que precisa resetar se solicitado
        needsReset = forceReset;
      }
    }

    while (Date.now() - start < maxTime && attempts < maxAttempts) {
      attempts++;
      
      try {
        const resetParam = (needsReset && attempts === 1) ? '?reset=true' : '';
        
        const r = await fetch(`/api/whatsapp/qr-code${resetParam}`, { 
          cache: "no-store",
          signal: AbortSignal.timeout(8000) // Timeout menor - 8s
        });
        
        // 202 = pending (normal, continue)
        if (r.status === 202) {
          const data = await r.json();
          console.log(`⏳ QR Code sendo gerado... (tentativa ${attempts}/${maxAttempts})`);
          await new Promise(r2 => setTimeout(r2, 2500)); // Aguardar 2.5s
          continue;
        }
        
        // 409 = já conectado
        if (r.status === 409) {
          const data = await r.json();
          if (data?.connected) {
            console.log('✅ WhatsApp já está conectado!');
            setIsConnected(true);
            setConnectionStatus('connected');
            setLoading(false);
            return;
          }
        }
        
        // 503 = WS-Bot não está rodando
        if (r.status === 503) {
          const data = await r.json();
          setError(data.error || 'WS-Bot não está respondendo');
          setLoading(false);
          return;
        }
        
        // OK = QR code disponível
        if (r.ok) {
          const data = await r.json();
          if (data?.success && data?.dataURL) {
            console.log('✅ QR Code obtido com sucesso via API REST');
            setQrDataURL(data.dataURL);
            setError(null);
            setLoading(false);
            return;
          }
        }
        
        // Outros status - tratar como pending
        await new Promise(r2 => setTimeout(r2, 2500));
        continue;
        
      } catch (fetchError: any) {
        // Timeout = tratar como pending, continuar tentando
        if (fetchError?.name === 'AbortError' || fetchError?.name === 'TimeoutError') {
          console.log(`⏱️ Timeout na tentativa ${attempts}, continuando...`);
          await new Promise(r2 => setTimeout(r2, 2500));
          continue;
        }
        // Outros erros - logar mas continuar
        console.log(`⚠️ Erro na tentativa ${attempts}:`, fetchError);
        await new Promise(r2 => setTimeout(r2, 2500));
        continue;
      }
    }

    setLoading(false);
    // Se chegou aqui sem QR, não definir erro - deixar polling continuar
    if (!qrDataURL && !pairCode) {
      console.warn('⚠️ Não foi possível obter QR Code nas tentativas iniciais, polling continuará...');
    }
  }

  async function requestPairing(phone?: string) {
    setLoading(true);
    setError(null);
    setQrDataURL(null);
    setPairCode(null);
    const url = phone ? `/api/whatsapp/pair-code?phone=${encodeURIComponent(phone)}` : "/api/whatsapp/pair-code";
    const r = await fetch(url, { cache: "no-store" });
    const data = await r.json();
    setLoading(false);
    if (data?.success && data?.code) {
      setPairCode(data.code);
    } else {
      setError(data?.error || "Falha ao obter Pairing Code");
    }
  }

  const generateWebhookUrl = () => {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://fokus360.com'
    return `${baseUrl}/api/webhooks/whatsapp-web/${agent.id}`
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5 text-green-600" />
            <span>Configurar WhatsApp Web</span>
          </DialogTitle>
          <DialogDescription>
            Conecte seu agente com um WhatsApp Web.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Step 1: Configuração Básica */}
          {step === 1 && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Passo 1: Configuração Básica</CardTitle>
                  <CardDescription>
                    Defina a sessão que será usada na conexão.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="session_name">Nome da Sessão</Label>
                    <Input
                      id="session_name"
                      value={config.session_name}
                      onChange={(e) => setConfig({...config, session_name: e.target.value})}
                      placeholder={`agent-${agent.id}`}
                      type="text"
                    />
                    <p className="text-xs text-gray-500">
                      Nome único para identificar esta sessão do WhatsApp Web
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone_number">Número do WhatsApp (Opcional)</Label>
                    <Input
                      id="phone_number"
                      value={config.phone_number}
                      onChange={(e) => setConfig({...config, phone_number: e.target.value})}
                      placeholder="+5511999999999"
                      type="tel"
                    />
                    <p className="text-xs text-gray-500">
                      Número do WhatsApp que será usado (será detectado automaticamente)
                    </p>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button onClick={() => setStep(2)} disabled={!config.session_name}>
                  Próximo
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Conectar WhatsApp Web */}
          {step === 2 && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Passo 2: Conectar WhatsApp Web</CardTitle>
                  <CardDescription>
                    Escaneie o QR Code com seu WhatsApp para conectar.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!isConnected ? (
                    <div className="text-center space-y-4">
                      {/* Status de Conexão */}
                      <div className="mb-4">
                        {connectionStatus === 'starting' && (
                          <div className="flex items-center justify-center space-x-2 text-blue-600">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Iniciando serviço WhatsApp...</span>
                          </div>
                        )}
                        {connectionStatus === 'waiting_qr' && (
                          <div className="flex items-center justify-center space-x-2 text-yellow-600">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Aguardando QR Code... ({pollingCount}/30)</span>
                          </div>
                        )}
                        {connectionStatus === 'error' && (
                          <div className="flex items-center justify-center space-x-2 text-red-600">
                            <XCircle className="h-4 w-4" />
                            <span>Erro na conexão. Tente novamente.</span>
                          </div>
                        )}
                      </div>

                      {qrDataURL ? (
                        <div className="space-y-4">
                          <div className="flex justify-center">
                            <img 
                              src={qrDataURL} 
                              alt="QR Code para conectar WhatsApp Web" 
                              className="w-64 h-64 border rounded-lg"
                            />
                          </div>
                          <p className="text-sm text-gray-600">
                            Escaneie este QR Code com seu WhatsApp para conectar
                          </p>
                          <Button
                            onClick={handleTest}
                            disabled={testResult === 'testing'}
                            className="w-full"
                          >
                            {testResult === 'testing' ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Conectando...
                              </>
                            ) : (
                              'Verificar Conexão'
                            )}
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Mostrar QR Code quando disponível via API REST */}
                          {qrDataURL && (
                            <div className="bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300">
                              <div className="text-center">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                  QR Code WhatsApp
                                </h3>
                                
                                <div className="mb-4">
                                  <div className="bg-white p-4 rounded border inline-block">
                                    <img 
                                      src={qrDataURL}
                                      alt="QR Code WhatsApp"
                                      className="w-48 h-48 mx-auto"
                                    />
                                  </div>
                                  <p className="text-sm text-gray-600 mt-2">
                                    📱 Escaneie com o WhatsApp
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Mostrar Pairing Code quando disponível */}
                          {pairCode && (
                            <div className="bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300">
                              <div className="text-center">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                  Pairing Code WhatsApp
                                </h3>
                                
                                <div className="mb-4">
                                  <h4 className="text-md font-semibold text-gray-700 mb-2">
                                    Use este código:
                                  </h4>
                                  <div className="bg-white p-4 rounded border">
                                    <div className="flex items-center justify-between">
                                      <p className="text-2xl font-mono font-bold text-gray-900 tracking-wider">
                                        {pairCode}
                                      </p>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => copyToClipboard(pairCode)}
                                        className="ml-2"
                                      >
                                        <Copy className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                                
                                <p className="text-sm text-gray-600">
                                  📱 No WhatsApp: <br/>
                                  <strong>Aparelhos Conectados</strong> → <strong>Conectar com código</strong>
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Mostrar erro se houver */}
                          {error && (
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border-2 border-yellow-200 dark:border-yellow-800">
                              <div className="flex items-start">
                                <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-2 flex-shrink-0 mt-0.5" />
                                <div className="flex-1">
                                  <p className="text-sm text-yellow-800 dark:text-yellow-200 whitespace-pre-line font-medium mb-2">
                                    {error}
                                  </p>
                                  {error.includes('WS-Bot não está rodando') && (
                                    <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded border border-yellow-300 dark:border-yellow-700">
                                      <p className="text-xs font-mono text-gray-700 dark:text-gray-300 mb-2">
                                        <strong>Comando rápido:</strong>
                                      </p>
                                      <code className="block text-xs bg-gray-100 dark:bg-gray-900 p-2 rounded mb-2">
                                        cd ws-bot && npm start
                                      </code>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={handleStartConnection}
                                        className="w-full"
                                      >
                                        <Loader2 className="h-4 w-4 mr-2" />
                                        Verificar novamente
                                      </Button>
                                    </div>
                                  )}
                                  {!error.includes('WS-Bot não está rodando') && (
                                    <div className="mt-2 space-x-2">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => requestQR()}
                                      >
                                        Tentar QR Code
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => requestPairing(config.phone_number || '+5511999999999')}
                                      >
                                        Tentar Pairing Code
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {/* Botão para iniciar conexão se ainda não iniciou */}
                          {connectionStatus === 'idle' && !error && (
                            <div className="space-y-4">
                              <Button
                                onClick={handleStartConnection}
                                disabled={loading}
                                className="w-full bg-green-600 hover:bg-green-700"
                                size="lg"
                              >
                                {loading ? (
                                  <>
                                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                                    Aguarde...
                                  </>
                                ) : (
                                  <>
                                    <MessageCircle className="h-5 w-5 mr-2" />
                                    Configurar WhatsApp
                                  </>
                                )}
                              </Button>
                              <p className="text-xs text-gray-500 text-center">
                                Clique acima para iniciar a configuração e gerar o QR Code
                              </p>
                            </div>
                          )}
                          
                          {/* Usar o componente WhatsappQRClient como método alternativo via WebSocket */}
                          {/* Renderiza apenas quando QR via REST não apareceu após várias tentativas */}
                          {connectionStatus === 'waiting_qr' && !qrDataURL && !pairCode && pollingCount > 8 && (
                            <div className="bg-white p-4 rounded-lg border-2 border-gray-200">
                              <p className="text-sm text-gray-600 text-center mb-4">
                                Tentando obter QR Code via WebSocket...
                              </p>
                              <WhatsappQRClient 
                                serverUrl="ws://localhost:8080/stream"
                                onConnected={() => {
                                  console.log('✅ WhatsApp conectado com sucesso!')
                                  setIsConnected(true)
                                  setConnectionStatus('connected')
                                  // Atualizar o canal no banco de dados
                                  handleSave()
                                }}
                                onError={(error) => {
                                  // Filtrar TODOS os erros técnicos - não exibir ao usuário
                                  // Erros de WebSocket durante inicialização são normais
                                  if (process.env.NODE_ENV === 'development') {
                                    console.log('[WhatsApp] Erro ignorado (técnico):', error);
                                  }
                                }}
                              />
                            </div>
                          )}
                          
                          {/* Botão manual para tentar gerar QR code se não apareceu automaticamente */}
                          {connectionStatus === 'waiting_qr' && !qrDataURL && !pairCode && pollingCount > 5 && pollingCount <= 8 && (
                            <div className="space-y-4">
                              <p className="text-sm text-gray-600 text-center">
                                QR Code não apareceu automaticamente? Tente gerar manualmente:
                              </p>
                              <div className="flex gap-2">
                                <Button
                                  onClick={() => requestQR()}
                                  disabled={loading}
                                  variant="outline"
                                  className="flex-1"
                                >
                                  {loading ? (
                                    <>
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                      Gerando...
                                    </>
                                  ) : (
                                    <>
                                      <MessageCircle className="h-4 w-4 mr-2" />
                                      Gerar QR Code
                                    </>
                                  )}
                                </Button>
                                <Button
                                  onClick={() => requestPairing()}
                                  disabled={loading}
                                  variant="outline"
                                  className="flex-1"
                                >
                                  {loading ? (
                                    <>
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                      Gerando...
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-4 w-4 mr-2" />
                                      Pairing Code
                                    </>
                                  )}
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center space-y-4">
                      <div className="flex justify-center">
                        <CheckCircle className="h-16 w-16 text-green-500" />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-green-800">
                          WhatsApp Web Conectado!
                        </p>
                        {phoneNumber && (
                          <p className="text-sm text-gray-600">
                            Número: {phoneNumber}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Voltar
                </Button>
                {isConnected && (
                  <Button onClick={() => setStep(3)}>
                    Próximo
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Finalização */}
          {step === 3 && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">WhatsApp Conectado!</CardTitle>
                  <CardDescription>
                    Tudo pronto para começar a usar.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg text-center">
                    <div className="flex justify-center mb-3">
                      <CheckCircle className="h-16 w-16 text-green-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-green-800 dark:text-green-200 mb-2">
                      Configuração Concluída!
                    </h3>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      O agente {agent.name} está pronto para atender seus clientes pelo WhatsApp
                    </p>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                      O que acontece agora:
                    </h4>
                    <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                      <li className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold">✓</span>
                        <span>Mensagens recebidas são respondidas automaticamente pelo agente</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold">✓</span>
                        <span>Todas as conversas ficam salvas no seu CRM</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold">✓</span>
                        <span>Novos contatos são criados automaticamente</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold">✓</span>
                        <span>Você pode acompanhar tudo em tempo real</span>
                      </li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button onClick={onClose} className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Concluir
                </Button>
              </div>
            </div>
          )}

        </div>
      </DialogContent>
    </Dialog>
  )
}

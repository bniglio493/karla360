'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, QrCode, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { useEvolutionApi } from '@/lib/evolution-api';

interface EvolutionStatusProps {
  onQRCodeGenerated?: (qrCode: string) => void;
  onConnectionChange?: (isConnected: boolean) => void;
}

export function EvolutionStatus({ onQRCodeGenerated, onConnectionChange }: EvolutionStatusProps) {
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [qrCode, setQrCode] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [connectionState, setConnectionState] = useState<string>('');

  const {
    createInstance,
    getInstanceStatus,
    getQRCode,
    getConnectionState,
    deleteInstance
  } = useEvolutionApi();

  // Verificar status da instância
  const checkStatus = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const statusData = await getInstanceStatus();
      const connectionData = await getConnectionState();
      
      setConnectionState(connectionData.state || 'unknown');
      
      if (statusData.instance?.status === 'open') {
        setStatus('connected');
        onConnectionChange?.(true);
      } else if (statusData.instance?.status === 'connecting') {
        setStatus('connecting');
        onConnectionChange?.(false);
      } else {
        setStatus('disconnected');
        onConnectionChange?.(false);
      }
    } catch (err) {
      console.error('Erro ao verificar status:', err);
      setError('Erro ao verificar status da instância');
      setStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  // Criar instância
  const handleCreateInstance = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      await createInstance();
      setStatus('connecting');
      
      // Aguardar um pouco e verificar status
      setTimeout(checkStatus, 2000);
    } catch (err) {
      console.error('Erro ao criar instância:', err);
      setError('Erro ao criar instância');
      setStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  // Obter QR Code
  const handleGetQRCode = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const qrData = await getQRCode();
      
      if (qrData.base64) {
        setQrCode(qrData.base64);
        onQRCodeGenerated?.(qrData.base64);
      } else {
        setError('QR Code não disponível');
      }
    } catch (err) {
      console.error('Erro ao obter QR Code:', err);
      setError('Erro ao obter QR Code');
    } finally {
      setIsLoading(false);
    }
  };

  // Deletar instância
  const handleDeleteInstance = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      await deleteInstance();
      setStatus('disconnected');
      setQrCode('');
      onConnectionChange?.(false);
    } catch (err) {
      console.error('Erro ao deletar instância:', err);
      setError('Erro ao deletar instância');
    } finally {
      setIsLoading(false);
    }
  };

  // Verificar status automaticamente
  useEffect(() => {
    checkStatus();
    
    // Verificar status a cada 10 segundos
    const interval = setInterval(checkStatus, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const getStatusBadge = () => {
    switch (status) {
      case 'connected':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Conectado</Badge>;
      case 'connecting':
        return <Badge variant="secondary"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Conectando</Badge>;
      case 'error':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Erro</Badge>;
      default:
        return <Badge variant="outline">Desconectado</Badge>;
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="w-5 h-5" />
          Evolution API - Status
        </CardTitle>
        <CardDescription>
          Gerenciamento da instância WhatsApp via Evolution API
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Status */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Status:</span>
          {getStatusBadge()}
        </div>

        {/* Estado de Conexão */}
        {connectionState && (
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Estado da Conexão:</span>
            <Badge variant="outline">{connectionState}</Badge>
          </div>
        )}

        {/* QR Code */}
        {qrCode && (
          <div className="space-y-2">
            <p className="text-sm font-medium">QR Code para Conexão:</p>
            <div className="flex justify-center p-4 bg-gray-50 rounded-lg">
              <img 
                src={`data:image/png;base64,${qrCode}`} 
                alt="QR Code WhatsApp" 
                className="max-w-48 max-h-48"
              />
            </div>
            <p className="text-xs text-gray-500 text-center">
              Escaneie este QR Code com seu WhatsApp para conectar
            </p>
          </div>
        )}

        {/* Erro */}
        {error && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Botões de Ação */}
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleCreateInstance}
            disabled={isLoading || status === 'connecting' || status === 'connected'}
            size="sm"
          >
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Criar Instância
          </Button>

          <Button
            onClick={handleGetQRCode}
            disabled={isLoading || status === 'disconnected'}
            variant="outline"
            size="sm"
          >
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <QrCode className="w-4 h-4 mr-2" />}
            Obter QR Code
          </Button>

          <Button
            onClick={checkStatus}
            disabled={isLoading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar Status
          </Button>

          <Button
            onClick={handleDeleteInstance}
            disabled={isLoading || status === 'disconnected'}
            variant="destructive"
            size="sm"
          >
            Deletar Instância
          </Button>
        </div>

        {/* Informações Adicionais */}
        <div className="text-xs text-gray-500 space-y-1">
          <p>• A instância deve estar criada antes de obter o QR Code</p>
          <p>• Escaneie o QR Code com o WhatsApp que deseja conectar</p>
          <p>• O status é verificado automaticamente a cada 10 segundos</p>
        </div>
      </CardContent>
    </Card>
  );
}


'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Play, Square, Trash2, RefreshCw } from 'lucide-react';

interface WhatsAppStatus {
  isConnected: boolean;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
}

export function WhatsAppStableStatus() {
  const [status, setStatus] = useState<WhatsAppStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Buscar status inicial
  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/whatsapp-stable/start');
      const data = await response.json();
      
      if (data.success) {
        setStatus(data.status);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Erro ao buscar status');
      console.error('Erro ao buscar status:', err);
    } finally {
      setLoading(false);
    }
  };

  const startService = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/whatsapp-stable/start', {
        method: 'POST'
      });
      const data = await response.json();
      
      if (data.success) {
        setStatus(data.status);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Erro ao iniciar serviço');
      console.error('Erro ao iniciar serviço:', err);
    } finally {
      setLoading(false);
    }
  };

  const stopService = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/whatsapp-stable/disconnect', {
        method: 'POST'
      });
      const data = await response.json();
      
      if (data.success) {
        setStatus(null);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Erro ao parar serviço');
      console.error('Erro ao parar serviço:', err);
    } finally {
      setLoading(false);
    }
  };

  const clearSession = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/whatsapp-stable/disconnect', {
        method: 'DELETE'
      });
      const data = await response.json();
      
      if (data.success) {
        setStatus(null);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Erro ao limpar sessão');
      console.error('Erro ao limpar sessão:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5" />
          WhatsApp Stable Status
        </CardTitle>
        <CardDescription>
          Status do serviço WhatsApp Web.js estável
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {status ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Status:</span>
              <Badge variant={status.isConnected ? 'default' : 'destructive'}>
                {status.isConnected ? 'Conectado' : 'Desconectado'}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Tentativas de Reconexão:</span>
              <span className="text-sm text-gray-600">
                {status.reconnectAttempts}/{status.maxReconnectAttempts}
              </span>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={stopService}
                disabled={loading}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
                Parar
              </Button>
              
              <Button
                onClick={clearSession}
                disabled={loading}
                variant="destructive"
                size="sm"
                className="flex-1"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                Limpar Sessão
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Serviço não está rodando
            </p>
            
            <Button
              onClick={startService}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              Iniciar Serviço
            </Button>
          </div>
        )}

        <Button
          onClick={fetchStatus}
          disabled={loading}
          variant="outline"
          size="sm"
          className="w-full"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          Atualizar Status
        </Button>
      </CardContent>
    </Card>
  );
}

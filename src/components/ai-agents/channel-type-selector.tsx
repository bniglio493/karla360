'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Smartphone, Zap, AlertTriangle, CheckCircle } from 'lucide-react'

interface ChannelTypeSelectorProps {
  value: 'BAILEYS' | 'WHATSAPP_WEB'
  onChange: (value: 'BAILEYS' | 'WHATSAPP_WEB') => void
  disabled?: boolean
}

export function ChannelTypeSelector({ value, onChange, disabled = false }: ChannelTypeSelectorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="h-5 w-5" />
          Escolha o Tipo de Conexão WhatsApp
        </CardTitle>
        <CardDescription>
          Selecione entre Baileys (recomendado) ou WhatsApp Web (legado)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Baileys */}
          <div 
            className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
              value === 'BAILEYS' 
                ? 'border-green-500 bg-green-50 shadow-md' 
                : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !disabled && onChange('BAILEYS')}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                {value === 'BAILEYS' ? (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                ) : (
                  <Zap className="h-6 w-6 text-green-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg">Baileys</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Conexão direta com WhatsApp, mais estável e eficiente
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="default" className="bg-green-500">
                    Recomendado
                  </Badge>
                  <Badge variant="outline" className="border-green-500 text-green-600">
                    Estável
                  </Badge>
                  <Badge variant="outline" className="border-blue-500 text-blue-600">
                    Rápido
                  </Badge>
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  <ul className="space-y-1">
                    <li>• Sem dependência do navegador</li>
                    <li>• Reconexão automática</li>
                    <li>• Menor uso de recursos</li>
                    <li>• Persistência de sessão confiável</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp Web */}
          <div 
            className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
              value === 'WHATSAPP_WEB' 
                ? 'border-orange-500 bg-orange-50 shadow-md' 
                : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !disabled && onChange('WHATSAPP_WEB')}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                {value === 'WHATSAPP_WEB' ? (
                  <CheckCircle className="h-6 w-6 text-orange-600" />
                ) : (
                  <Smartphone className="h-6 w-6 text-orange-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg">WhatsApp Web</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Via navegador web, menos estável mas compatível
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="outline" className="border-orange-500 text-orange-600">
                    Legado
                  </Badge>
                  <Badge variant="outline" className="border-red-500 text-red-600">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Instável
                  </Badge>
                  <Badge variant="outline" className="border-gray-500 text-gray-600">
                    Lento
                  </Badge>
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  <ul className="space-y-1">
                    <li>• Depende do navegador (Puppeteer)</li>
                    <li>• Reconexão manual necessária</li>
                    <li>• Alto uso de CPU/RAM</li>
                    <li>• Sessões podem ser perdidas</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Informações adicionais */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2">
            <div className="flex-shrink-0">
              <div className="h-2 w-2 bg-blue-500 rounded-full mt-2"></div>
            </div>
            <div className="text-sm text-blue-800">
              <p className="font-medium">Recomendação:</p>
              <p className="mt-1">
                Use <strong>Baileys</strong> para melhor estabilidade e performance. 
                O WhatsApp Web é mantido apenas para compatibilidade com implementações existentes.
              </p>
            </div>
          </div>
        </div>

        {/* Status da migração */}
        {value === 'BAILEYS' && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm text-green-800 font-medium">
                Baileys está ativo e pronto para uso!
              </span>
            </div>
          </div>
        )}

        {value === 'WHATSAPP_WEB' && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <span className="text-sm text-yellow-800 font-medium">
                WhatsApp Web em modo legado - considere migrar para Baileys
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

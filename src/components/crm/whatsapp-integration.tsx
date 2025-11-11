'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  MessageSquare, 
  Send, 
  Phone, 
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { LeadWithDetails } from '@/hooks/use-leads'

interface WhatsAppIntegrationProps {
  lead: LeadWithDetails
  onMessageSent?: () => void
}

export function WhatsAppIntegration({ lead, onMessageSent }: WhatsAppIntegrationProps) {
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [lastMessage, setLastMessage] = useState<string | null>(null)

  const templates = [
    {
      id: 'welcome',
      name: 'Boas-vindas',
      content: `Olá ${lead.contact?.name || 'Cliente'}! 👋\n\nObrigado pelo seu interesse em nossos imóveis. Como posso ajudá-lo hoje?`
    },
    {
      id: 'follow_up',
      name: 'Follow-up',
      content: `Oi ${lead.contact?.name || 'Cliente'}! 😊\n\nComo está a busca pelo imóvel ideal? Tem alguma dúvida que posso esclarecer?`
    },
    {
      id: 'appointment',
      name: 'Agendamento',
      content: `Olá ${lead.contact?.name || 'Cliente'}! 📅\n\nGostaria de agendar uma visita? Tenho algumas opções que podem interessar você.`
    },
    {
      id: 'proposal',
      name: 'Proposta',
      content: `Oi ${lead.contact?.name || 'Cliente'}! 💼\n\nPreparei uma proposta especial para você. Posso enviar os detalhes?`
    }
  ]

  const handleSendMessage = async () => {
    if (!message.trim()) return

    try {
      setIsSending(true)
      
      // Simular envio da mensagem
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setLastMessage(message)
      setMessage('')
      
      if (onMessageSent) {
        onMessageSent()
      }
      
      // Aqui seria feita a integração real com a API do WhatsApp
      console.log('Enviando mensagem via WhatsApp:', {
        to: lead.contact?.phone,
        message: message
      })
      
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error)
    } finally {
      setIsSending(false)
    }
  }

  const handleTemplateSelect = (template: typeof templates[0]) => {
    setMessage(template.content)
  }

  const formatPhoneNumber = (phone: string) => {
    // Formatar número para WhatsApp (remover caracteres especiais)
    return phone.replace(/\D/g, '')
  }

  const getWhatsAppUrl = (phone: string, message: string) => {
    const formattedPhone = formatPhoneNumber(phone)
    const encodedMessage = encodeURIComponent(message)
    return `https://wa.me/55${formattedPhone}?text=${encodedMessage}`
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center text-sm">
          <MessageSquare className="h-4 w-4 mr-2 text-green-500" />
          WhatsApp Integration
        </CardTitle>
        <CardDescription>
          Envie mensagens diretas para {lead.contact?.name || 'o lead'}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Status da Integração */}
        <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              WhatsApp Conectado
            </span>
          </div>
          <Badge variant="secondary" className="text-green-600">
            Online
          </Badge>
        </div>

        {/* Informações do Lead */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Telefone:</span>
            <span className="text-sm font-medium">
              {lead.contact?.phone || 'Não informado'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Última mensagem:</span>
            <span className="text-sm text-gray-500">
              {lastMessage ? 'Há 2 horas' : 'Nunca'}
            </span>
          </div>
        </div>

        {/* Templates Rápidos */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Templates Rápidos</Label>
          <div className="grid grid-cols-2 gap-2">
            {templates.map((template) => (
              <Button
                key={template.id}
                variant="outline"
                size="sm"
                onClick={() => handleTemplateSelect(template)}
                className="text-xs h-auto p-2 text-left justify-start"
              >
                {template.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Editor de Mensagem */}
        <div className="space-y-2">
          <Label htmlFor="message">Mensagem</Label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Digite sua mensagem aqui..."
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-background min-h-20 text-sm resize-none"
            rows={3}
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">
              {message.length}/1000 caracteres
            </span>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(getWhatsAppUrl(lead.contact?.phone || '', message), '_blank')}
                disabled={!message.trim() || !lead.contact?.phone}
              >
                <Phone className="h-4 w-4 mr-1" />
                Abrir WhatsApp
              </Button>
              <Button
                size="sm"
                onClick={handleSendMessage}
                disabled={!message.trim() || isSending}
                className="bg-green-600 hover:bg-green-700"
              >
                {isSending ? (
                  <Clock className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-1" />
                )}
                {isSending ? 'Enviando...' : 'Enviar'}
              </Button>
            </div>
          </div>
        </div>

        {/* Última Mensagem Enviada */}
        {lastMessage && (
          <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-start space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Última mensagem enviada:
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {lastMessage}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Enviada há 2 horas
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Aviso de Integração */}
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-blue-700 dark:text-blue-300">
              <p className="font-medium">Integração em Desenvolvimento</p>
              <p>Esta é uma demonstração. A integração real com WhatsApp Business API será implementada em produção.</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Calendar, CheckCircle2, XCircle, Loader2 } from 'lucide-react'

interface GoogleCalendarModalProps {
  isOpen: boolean
  onClose: () => void
  status: 'idle' | 'connecting' | 'success' | 'error' | 'denied'
  errorMessage?: string
  onConnect: () => void
}

export function GoogleCalendarModal({
  isOpen,
  onClose,
  status,
  errorMessage,
  onConnect,
}: GoogleCalendarModalProps) {
  const getContent = () => {
    switch (status) {
      case 'connecting':
        return {
          icon: <Loader2 className="h-16 w-16 text-blue-500 animate-spin" />,
          title: 'Conectando...',
          description: 'Aguarde enquanto conectamos sua conta Google Calendar.',
          showButton: false,
        }

      case 'success':
        return {
          icon: <CheckCircle2 className="h-16 w-16 text-green-500" />,
          title: 'Conectado com sucesso!',
          description: 'Sua conta Google Calendar foi conectada. Agora seu agente pode agendar reuniões automaticamente.',
          showButton: true,
          buttonText: 'Entendi',
          buttonVariant: 'default' as const,
        }

      case 'denied':
        return {
          icon: <XCircle className="h-16 w-16 text-orange-500" />,
          title: 'Acesso negado',
          description: 'Você negou o acesso ao Google Calendar. Para usar agendamentos automáticos, você precisa autorizar o acesso.',
          showButton: true,
          buttonText: 'Fechar',
          buttonVariant: 'outline' as const,
        }

      case 'error':
        return {
          icon: <XCircle className="h-16 w-16 text-red-500" />,
          title: 'Erro na conexão',
          description: errorMessage || 'Ocorreu um erro ao conectar sua conta. Tente novamente.',
          showButton: true,
          buttonText: 'Tentar novamente',
          buttonVariant: 'destructive' as const,
        }

      default: // idle
        return {
          icon: (
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-20 animate-pulse"></div>
              <Calendar className="h-16 w-16 text-blue-500 relative z-10" />
            </div>
          ),
          title: 'Conectar Google Calendar',
          description: 'Autorize o acesso ao seu Google Calendar para permitir que seu agente agende reuniões automaticamente.',
          showButton: true,
          buttonText: 'Conectar com Google',
          buttonVariant: 'default' as const,
        }
    }
  }

  const content = getContent()

  const handleButtonClick = () => {
    if (status === 'idle') {
      onConnect()
    } else if (status === 'error') {
      onConnect() // Retry
    } else {
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex flex-col items-center text-center space-y-4">
            {content.icon}
            <DialogTitle className="text-2xl">{content.title}</DialogTitle>
            <DialogDescription className="text-base">
              {content.description}
            </DialogDescription>
          </div>
        </DialogHeader>

        {content.showButton && (
          <div className="flex justify-center pt-4">
            <Button
              onClick={handleButtonClick}
              variant={content.buttonVariant}
              className="min-w-[200px]"
              disabled={status === 'connecting'}
            >
              {status === 'connecting' && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {content.buttonText}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}


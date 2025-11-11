'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  MessageCircle, 
  X, 
  Send, 
  Bot, 
  User, 
  Ticket, 
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSupportChatbot } from '@/hooks/use-support-chatbot';

interface ChatbotWidgetImprovedProps {
  version: 'corretor' | 'imobiliaria' | 'broker';
  userId: string;
  className?: string;
}

export function ChatbotWidgetImproved({ version, userId, className }: ChatbotWidgetImprovedProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    isLoading,
    error,
    attempts,
    isEscalated,
    sendMessage,
    resetChat
  } = useSupportChatbot({ userId, version });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Mensagem de boas-vindas
      const welcomeMessage = {
        id: 'welcome',
        user_id: userId,
        session_id: 'welcome',
        message: '',
        response: `Olá! Sou seu assistente de suporte para a versão ${version}. Como posso ajudar você hoje?`,
        is_from_chatbot: true,
        version,
        created_at: new Date().toISOString()
      };
      // Note: Em uma implementação real, isso seria feito através do hook
    }
  }, [isOpen, version, userId, messages.length]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading || isEscalated) return;

    const result = await sendMessage(inputMessage);
    if (result) {
      setInputMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getVersionColor = (version: string) => {
    const colors = {
      corretor: 'bg-blue-500',
      imobiliaria: 'bg-green-500',
      broker: 'bg-purple-500'
    };
    return colors[version as keyof typeof colors] || 'bg-gray-500';
  };

  const getVersionLabel = (version: string) => {
    const labels = {
      corretor: 'Corretor',
      imobiliaria: 'Imobiliária',
      broker: 'Broker'
    };
    return labels[version as keyof typeof labels] || version;
  };

  const getStatusIcon = () => {
    if (isEscalated) {
      return <AlertCircle className="h-4 w-4 text-orange-500" />;
    }
    if (isLoading) {
      return <Clock className="h-4 w-4 text-blue-500 animate-spin" />;
    }
    return <CheckCircle className="h-4 w-4 text-green-500" />;
  };

  const getStatusText = () => {
    if (isEscalated) {
      return 'Escalado para suporte humano';
    }
    if (isLoading) {
      return 'Processando...';
    }
    return 'Online';
  };

  return (
    <div className={cn('relative', className)}>
      {!isOpen ? (
        <Button
          onClick={() => setIsOpen(true)}
          className="h-10 px-4 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 relative bg-blue-600 hover:bg-blue-700 flex items-center space-x-2"
          size="sm"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="text-sm font-medium">Suporte IA 24h</span>
          {attempts > 0 && (
            <Badge className="absolute -top-2 -right-2 h-5 w-5 sm:h-6 sm:w-6 rounded-full p-0 flex items-center justify-center text-xs bg-red-500 text-white">
              {attempts}
            </Badge>
          )}
        </Button>
      ) : (
        <Card className={cn(
          "shadow-2xl border border-gray-200 transition-all duration-300 absolute bottom-12 z-50 bg-white",
          isExpanded 
            ? "w-[400px] sm:w-[500px] h-[500px] sm:h-[600px] right-0" 
            : "w-80 sm:w-96 h-[400px] sm:h-[500px] right-0 transform translate-x-[-100%] mr-2"
        )}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
            <div className="flex items-center space-x-2">
              <Bot className="h-4 w-4" />
              <CardTitle className="text-sm font-medium">Suporte IA</CardTitle>
              <Badge variant="secondary" className="bg-white/20 text-white text-xs">
                {getVersionLabel(version)}
              </Badge>
            </div>
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsExpanded(!isExpanded)}
                className="h-6 w-6 text-white hover:bg-white/20"
              >
                <RefreshCw className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-6 w-6 text-white hover:bg-white/20"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="p-0 flex flex-col h-[320px] sm:h-[420px]">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded p-2 text-xs text-red-700 mb-2">
                  <span>{error}</span>
                </div>
              )}

              {messages.length === 0 && !isLoading && (
                <div className="text-center text-gray-500 py-4">
                  <Bot className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">Como posso ajudar você hoje?</p>
                </div>
              )}

              {messages.map((message) => (
                <div key={message.id} className="mb-3">
                  <div className={cn(
                    'rounded-lg px-3 py-2 text-sm max-w-[85%]',
                    message.is_from_chatbot
                      ? 'bg-gray-100 text-gray-900'
                      : 'bg-blue-500 text-white ml-auto'
                  )}>
                    <p className="text-sm">
                      {message.is_from_chatbot ? message.response : message.message}
                    </p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="bg-gray-100 rounded-lg px-3 py-2 text-sm max-w-[85%]">
                  <div className="flex items-center space-x-2">
                    <Bot className="h-4 w-4" />
                    <span>Processando...</span>
                  </div>
                </div>
              )}

              {isEscalated && (
                <div className="bg-orange-50 border border-orange-200 rounded p-2 text-xs text-orange-700">
                  <span>Ticket criado para suporte humano</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t border-gray-200 p-3 bg-gray-50">
              {isEscalated ? (
                <div className="text-center text-sm text-gray-500 py-2">
                  <p className="mb-2">Ticket criado!</p>
                  <Button
                    onClick={resetChat}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                  >
                    Nova Conversa
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Digite sua mensagem..."
                      disabled={isLoading}
                      className="flex-1 text-sm"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!inputMessage.trim() || isLoading}
                      size="sm"
                      className="px-3 bg-blue-500 hover:bg-blue-600"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  {attempts > 0 && (
                    <div className="text-xs text-gray-500 text-center">
                      Tentativa {attempts} de 3
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

'use client'

import { WhatsappQRClient } from '@/components/WhatsappQRClient'

export default function TestQRPage() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <h1 className="text-2xl font-bold text-center mb-6">
          Teste do WhatsApp QR Client
        </h1>
        
        <WhatsappQRClient 
          serverUrl="ws://localhost:8080/stream"
          onConnected={() => {
            console.log('WhatsApp conectado!')
          }}
          onError={(error) => {
            console.error('Erro:', error)
          }}
          className="w-full"
        />
        
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Este é um teste do componente WhatsappQRClient</p>
          <p>Certifique-se de que o WS-Bot está rodando na porta 8080</p>
        </div>
      </div>
    </div>
  )
}


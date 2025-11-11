'use client'

import { useEffect, useState } from 'react'

export function SSEDebug() {
  const [messages, setMessages] = useState<any[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (message: string) => {
    console.log(message)
    setLogs(prev => [...prev.slice(-10), `${new Date().toLocaleTimeString()}: ${message}`])
  }

  useEffect(() => {
    addLog('🔌 Iniciando conexão SSE...')
    const es = new EventSource('/api/inbox/stream')
    
    es.onopen = () => {
      addLog('✅ SSE conectado')
      setIsConnected(true)
    }
    
    es.onmessage = (e) => {
      addLog(`📨 Mensagem recebida: ${e.data}`)
      try {
        const msg = JSON.parse(e.data)
        addLog(`📨 Tipo: ${msg.type}`)
        
        if (msg.type === 'message' && msg.payload) {
          addLog(`📨 Nova mensagem: ${msg.payload.body}`)
          setMessages(prev => [msg.payload, ...prev.slice(0, 5)])
        }
      } catch (error) {
        addLog(`❌ Erro ao parsear: ${error}`)
      }
    }
    
    es.onerror = (e) => {
      addLog('❌ Erro SSE')
      setIsConnected(false)
    }

    return () => {
      addLog('🔌 Fechando SSE')
      es.close()
    }
  }, [])

  const clearTestMessages = async () => {
    addLog('🧹 Limpando mensagens de teste...')
    try {
      const response = await fetch('/api/inbox/clear-tests', {
        method: 'POST'
      })
      const data = await response.json()
      addLog(`🧹 ${data.message}`)
      setMessages([]) // Limpar mensagens do debug também
    } catch (error) {
      addLog(`❌ Erro ao limpar: ${error}`)
    }
  }

  return (
    <div className="fixed bottom-4 left-4 w-80 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg p-3 z-50">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold">SSE Debug</h3>
        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
      </div>
      
      <div className="mb-2">
        <button 
          onClick={clearTestMessages}
          className="px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
        >
          Limpar Testes
        </button>
      </div>
      
      <div className="text-xs space-y-1 max-h-24 overflow-y-auto">
        {logs.map((log, i) => (
          <div key={i} className="text-gray-600 dark:text-gray-400">{log}</div>
        ))}
      </div>
      
      <div className="mt-2">
        <div className="text-xs text-gray-500">Mensagens ({messages.length}):</div>
        {messages.map((msg, i) => (
          <div key={i} className="text-xs text-gray-700 dark:text-gray-300">
            {msg.body} ({msg.contact_phone})
          </div>
        ))}
      </div>
    </div>
  )
}

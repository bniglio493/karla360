'use client'

import { useState } from 'react'

interface ConversationDebugProps {
  selectedContactId: string | null
  conversations: any[]
}

export function ConversationDebug({ selectedContactId, conversations }: ConversationDebugProps) {
  const [isVisible, setIsVisible] = useState(false)

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 bg-blue-500 text-white px-3 py-2 rounded-lg text-xs z-50"
      >
        Debug
      </button>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg p-4 shadow-lg z-50 max-w-sm">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-semibold">Debug Conversas</h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-500 hover:text-gray-700"
        >
          ×
        </button>
      </div>
      
      <div className="space-y-2 text-xs">
        <div>
          <strong>Selected Contact ID:</strong> {selectedContactId || 'Nenhum'}
        </div>
        
        <div>
          <strong>Total de conversas:</strong> {conversations.length}
        </div>
        
        <div>
          <strong>Conversas disponíveis:</strong>
          <div className="mt-1 max-h-32 overflow-y-auto">
            {conversations.map((conv, index) => (
              <div
                key={conv.id}
                className={`p-1 rounded text-xs ${
                  selectedContactId === conv.contact.id 
                    ? 'bg-green-100 dark:bg-green-900' 
                    : 'bg-gray-100 dark:bg-gray-700'
                }`}
              >
                {conv.contact.name || 'Sem nome'} ({conv.contact.phone})
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

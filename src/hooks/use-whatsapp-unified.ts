import { useState, useEffect } from 'react'

interface WhatsAppStatus {
  isConnected: boolean
  qrCode?: string
  phoneNumber?: string
  connectionState?: string
  error?: string
  channelType: 'BAILEYS' | 'WHATSAPP_WEB'
  lastSeen?: Date
}

// Função para buscar status do Baileys via API
async function getBaileysStatus(agentId: string): Promise<Omit<WhatsAppStatus, 'channelType'> | null> {
  try {
    const response = await fetch(`/api/baileys/status/${agentId}`)
    if (response.ok) {
      const data = await response.json()
      return data.status || null
    }
    return null
  } catch (error) {
    console.error('Erro ao buscar status do Baileys:', error)
    return null
  }
}

export function useWhatsAppUnified(agentId: string, channelType: 'BAILEYS' | 'WHATSAPP_WEB' = 'BAILEYS') {
  const [status, setStatus] = useState<WhatsAppStatus | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchStatus = async () => {
      setIsLoading(true)
      try {
        if (channelType === 'BAILEYS') {
          const baileysStatus = await getBaileysStatus(agentId)
          setStatus(baileysStatus ? { ...baileysStatus, channelType: 'BAILEYS' } : null)
        } else {
          // WhatsApp Web
          const response = await fetch(`/api/whatsapp-web/status/${agentId}`)
          if (response.ok) {
            const data = await response.json()
            setStatus(data.status ? { ...data.status, channelType: 'WHATSAPP_WEB' } : null)
          } else {
            setStatus(null)
          }
        }
      } catch (error) {
        console.error('Erro ao buscar status:', error)
        setStatus(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStatus()
    const interval = setInterval(fetchStatus, 3000)
    return () => clearInterval(interval)
  }, [agentId, channelType])

  return { status, isLoading }
}

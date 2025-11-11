'use client'

import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { AIAgent, ChannelType } from '@/types/ai-agent'

interface MetaSelectModalProps {
  isOpen: boolean
  onClose: () => void
  agent: AIAgent
  channel: ChannelType
  onSelected: () => void
}

export function MetaSelectModal({ isOpen, onClose, agent, channel, onSelected }: MetaSelectModalProps) {
  const [options, setOptions] = useState<Array<{ id: string; name: string; ig_business_id?: string }>>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    const load = async () => {
      try {
        setLoading(true)
        const url = new URL('/api/meta/options', window.location.origin)
        url.searchParams.set('agentId', agent.id)
        url.searchParams.set('channel', channel)
        const res = await fetch(url.toString())
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Falha ao carregar opções')
        setOptions(json.options || [])
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [isOpen, agent.id, channel])

  const handleSelect = async (pageId: string) => {
    try {
      setSaving(true)
      setError(null)
      const res = await fetch('/api/meta/options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: agent.id, channel, pageId })
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Falha ao salvar seleção')
      onSelected()
      onClose()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Selecionar {channel === 'INSTAGRAM' ? 'Conta Instagram' : 'Página do Facebook'}</DialogTitle>
          <DialogDescription>
            Escolha a {channel === 'INSTAGRAM' ? 'conta' : 'página'} que o agente deve utilizar.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="p-4">Carregando...</div>
        ) : error ? (
          <div className="p-4 text-red-600">{error}</div>
        ) : (
          <div className="space-y-2">
            {options.map((opt) => (
              <Button key={opt.id} variant="outline" className="w-full justify-start" disabled={saving} onClick={() => handleSelect(opt.id)}>
                {opt.name}
              </Button>
            ))}
            {options.length === 0 && (
              <div className="p-4 text-sm text-gray-600">Nenhuma opção disponível. Verifique as permissões do app e se a conta/página está vinculada.</div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}









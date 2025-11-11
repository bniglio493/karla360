'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { AIAgent, ChannelType } from '@/types/ai-agent'

interface MetaChannelConfigModalProps {
  isOpen: boolean
  onClose: () => void
  agent: AIAgent
  channelType: ChannelType
  existingConfig?: any
  onSave: (config: any) => Promise<void>
}

export function MetaChannelConfigModal({
  isOpen,
  onClose,
  agent,
  channelType,
  existingConfig,
  onSave,
}: MetaChannelConfigModalProps) {
  const [pageId, setPageId] = useState('')
  const [pageAccessToken, setPageAccessToken] = useState('')
  const [igBusinessId, setIgBusinessId] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (existingConfig) {
      setPageId(existingConfig.page_id || '')
      setPageAccessToken(existingConfig.page_access_token || '')
      setIgBusinessId(existingConfig.ig_business_id || '')
    }
  }, [existingConfig])

  const handleSave = async () => {
    setSaving(true)
    try {
      const config = {
        channel: channelType,
        page_id: pageId,
        page_access_token: pageAccessToken,
        ig_business_id: igBusinessId,
        is_connected: Boolean(pageId && pageAccessToken),
        lastUpdated: new Date().toISOString(),
      }
      await onSave(config)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  const title = channelType === 'INSTAGRAM' ? 'Conectar Instagram' : 'Conectar Messenger'
  const desc = channelType === 'INSTAGRAM'
    ? 'Informe as credenciais da sua conta Instagram Business para conectar o agente.'
    : 'Informe as credenciais da sua Página do Facebook (Messenger) para conectar o agente.'

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {desc}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="grid gap-2">
            <Label htmlFor="pageId">Page ID</Label>
            <Input id="pageId" value={pageId} onChange={(e) => setPageId(e.target.value)} placeholder="Ex: 1234567890" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="pageToken">Page Access Token</Label>
            <Input id="pageToken" value={pageAccessToken} onChange={(e) => setPageAccessToken(e.target.value)} placeholder="EAAB..." />
          </div>

          {channelType === 'INSTAGRAM' && (
            <div className="grid gap-2">
              <Label htmlFor="igBiz">Instagram Business Account ID</Label>
              <Input id="igBiz" value={igBusinessId} onChange={(e) => setIgBusinessId(e.target.value)} placeholder="1784..." />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving || !pageId || !pageAccessToken}>
              {saving ? 'Salvando...' : 'Salvar e Conectar'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}









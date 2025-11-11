'use client'

import { useState } from 'react'
import { ContatoForm } from './contato-form'
import { Contato, CreateContatoData, UpdateContatoData } from '@/hooks/use-contatos'

interface ContatoModalProps {
  isOpen: boolean
  onClose: () => void
  contato?: Contato | null
  onSubmit: (data: CreateContatoData | UpdateContatoData) => Promise<boolean>
  loading?: boolean
}

export function ContatoModal({ 
  isOpen, 
  onClose, 
  contato, 
  onSubmit, 
  loading = false 
}: ContatoModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (data: CreateContatoData | UpdateContatoData) => {
    setIsSubmitting(true)
    try {
      const success = await onSubmit(data)
      if (success) {
        onClose()
      }
      return success
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-4xl max-h-[95vh] overflow-y-auto">
        <ContatoForm
          contato={contato}
          onSubmit={handleSubmit}
          onCancel={onClose}
          loading={loading || isSubmitting}
        />
      </div>
    </div>
  )
}

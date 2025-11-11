'use client'

import { useState } from 'react'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { 
  Download, 
  HardDrive, 
  Cloud, 
  Loader2
} from 'lucide-react'

interface DownloadFileMenuProps {
  isOpen: boolean
  onClose: () => void
  onDownloadToComputer: () => void
  onDownloadToDrive: () => void
  onDownloadToDocuments: () => void
  fileName?: string
  fileType?: string
  isLoading?: boolean
}

export function DownloadFileMenu({
  isOpen,
  onClose,
  onDownloadToComputer,
  onDownloadToDrive,
  onDownloadToDocuments,
  fileName,
  fileType,
  isLoading = false
}: DownloadFileMenuProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Baixar Arquivo</DialogTitle>
          <DialogDescription>
            {fileName 
              ? `Escolha onde deseja salvar: ${fileName}`
              : 'Escolha onde deseja salvar este arquivo'}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col gap-3 mt-4">
          {/* Baixar no Computador */}
          <Button
            variant="outline"
            className="w-full justify-start h-auto py-4"
            onClick={() => {
              onDownloadToComputer()
              onClose()
            }}
            disabled={isLoading}
          >
            <div className="flex items-center gap-3 w-full">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Download className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold">Baixar no Computador</div>
                <div className="text-sm text-muted-foreground">
                  Salvar arquivo localmente
                </div>
              </div>
            </div>
          </Button>

          {/* Salvar no Google Drive - Em breve */}
          <Button
            variant="outline"
            className="w-full justify-start h-auto py-4 opacity-50 cursor-not-allowed"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            disabled={true}
          >
            <div className="flex items-center gap-3 w-full">
              <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <Cloud className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold flex items-center gap-2">
                  Salvar no Google Drive
                  <span className="text-xs px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full">
                    Em breve
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Funcionalidade em desenvolvimento
                </div>
              </div>
            </div>
          </Button>

          {/* Salvar em Documentos */}
          <Button
            variant="outline"
            className="w-full justify-start h-auto py-4"
            onClick={() => {
              onDownloadToDocuments()
              onClose()
            }}
            disabled={isLoading}
          >
            <div className="flex items-center gap-3 w-full">
              <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <HardDrive className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold">Salvar em Documentos</div>
                <div className="text-sm text-muted-foreground">
                  Armazenar no sistema
                </div>
              </div>
            </div>
          </Button>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Processando...</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}


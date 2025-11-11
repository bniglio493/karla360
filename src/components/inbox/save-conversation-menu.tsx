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
  FileText,
  Loader2
} from 'lucide-react'

interface SaveConversationMenuProps {
  isOpen: boolean
  onClose: () => void
  onSaveToComputer: (format: 'json' | 'txt') => void
  onSaveToDrive: () => void
  onSaveToDocuments: () => void
  isLoading?: boolean
}

export function SaveConversationMenu({
  isOpen,
  onClose,
  onSaveToComputer,
  onSaveToDrive,
  onSaveToDocuments,
  isLoading = false
}: SaveConversationMenuProps) {
  const [showFormatOptions, setShowFormatOptions] = useState(false)

  const handleSaveToComputerClick = () => {
    setShowFormatOptions(true)
  }

  const handleFormatSelect = (format: 'json' | 'txt') => {
    onSaveToComputer(format)
    setShowFormatOptions(false)
    onClose()
  }

  const handleClose = () => {
    setShowFormatOptions(false)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Salvar Conversa</DialogTitle>
          <DialogDescription>
            {showFormatOptions 
              ? 'Escolha o formato para salvar'
              : 'Escolha onde deseja salvar esta conversa'}
          </DialogDescription>
        </DialogHeader>
        
        {!showFormatOptions ? (
          <div className="flex flex-col gap-3 mt-4">
            {/* Salvar no Computador */}
            <Button
              variant="outline"
              className="w-full justify-start h-auto py-4"
              onClick={handleSaveToComputerClick}
              disabled={isLoading}
            >
              <div className="flex items-center gap-3 w-full">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Download className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-semibold">Salvar no Computador</div>
                  <div className="text-sm text-muted-foreground">
                    Baixar como JSON ou TXT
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
                onSaveToDocuments()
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
        ) : (
          <div className="flex flex-col gap-3 mt-4">
            <Button
              variant="outline"
              className="w-full justify-start h-auto py-4"
              onClick={() => handleFormatSelect('json')}
              disabled={isLoading}
            >
              <div className="flex items-center gap-3 w-full">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-semibold">Salvar como JSON</div>
                  <div className="text-sm text-muted-foreground">
                    Formato estruturado com metadados
                  </div>
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start h-auto py-4"
              onClick={() => handleFormatSelect('txt')}
              disabled={isLoading}
            >
              <div className="flex items-center gap-3 w-full">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-semibold">Salvar como TXT</div>
                  <div className="text-sm text-muted-foreground">
                    Formato legível de texto simples
                  </div>
                </div>
              </div>
            </Button>

            <Button
              variant="ghost"
              className="w-full mt-2"
              onClick={() => setShowFormatOptions(false)}
              disabled={isLoading}
            >
              Voltar
            </Button>
          </div>
        )}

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


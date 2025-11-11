'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  X, 
  Maximize2, 
  Minimize2, 
  Download, 
  Share2, 
  MoreHorizontal,
  AlertTriangle,
  CheckCircle,
  Info,
  AlertCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface AdvancedModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  type?: 'default' | 'success' | 'warning' | 'error' | 'info'
  showCloseButton?: boolean
  showHeader?: boolean
  showFooter?: boolean
  footerActions?: React.ReactNode
  onConfirm?: () => void
  onCancel?: () => void
  confirmText?: string
  cancelText?: string
  isLoading?: boolean
  isClosable?: boolean
  className?: string
  overlayClassName?: string
  contentClassName?: string
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-full h-full'
}

const typeIcons = {
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info,
  default: null
}

const typeColors = {
  success: 'text-green-600',
  warning: 'text-yellow-600',
  error: 'text-red-600',
  info: 'text-blue-600',
  default: 'text-gray-600'
}

export function AdvancedModal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = 'md',
  type = 'default',
  showCloseButton = true,
  showHeader = true,
  showFooter = false,
  footerActions,
  onConfirm,
  onCancel,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  isLoading = false,
  isClosable = true,
  className,
  overlayClassName,
  contentClassName
}: AdvancedModalProps) {
  const [isMaximized, setIsMaximized] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isClosable) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, isClosable, onClose])

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && isClosable) {
      onClose()
    }
  }

  const handleConfirm = () => {
    onConfirm?.()
  }

  const handleCancel = () => {
    onCancel?.() || onClose()
  }

  const IconComponent = typeIcons[type]

  if (!mounted || !isOpen) return null

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4",
        "bg-black/50 backdrop-blur-sm",
        "transition-opacity duration-300",
        overlayClassName
      )}
      onClick={handleOverlayClick}
    >
      <Card
        className={cn(
          "relative w-full bg-white dark:bg-gray-900 shadow-2xl",
          "transition-all duration-300",
          isMaximized ? "h-full" : "max-h-[90vh]",
          sizeClasses[size],
          className
        )}
      >
        {/* Header */}
        {showHeader && (
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center space-x-3">
              {IconComponent && (
                <IconComponent className={cn("h-5 w-5", typeColors[type])} />
              )}
              <div>
                {title && (
                  <CardTitle className="text-lg font-semibold">
                    {title}
                  </CardTitle>
                )}
                {description && (
                  <CardDescription className="text-sm">
                    {description}
                  </CardDescription>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {/* Action Buttons */}
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsMaximized(!isMaximized)}
                  className="h-8 w-8 p-0"
                >
                  {isMaximized ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <Download className="h-4 w-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <Share2 className="h-4 w-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>

              {/* Close Button */}
              {showCloseButton && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  disabled={!isClosable}
                  className="h-8 w-8 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardHeader>
        )}

        {/* Content */}
        <CardContent
          className={cn(
            "flex-1 overflow-y-auto",
            contentClassName
          )}
        >
          {children}
        </CardContent>

        {/* Footer */}
        {showFooter && (
          <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              {/* Additional footer content can go here */}
            </div>

            <div className="flex items-center space-x-2">
              {footerActions || (
                <>
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isLoading}
                  >
                    {cancelText}
                  </Button>
                  <Button
                    onClick={handleConfirm}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Carregando...' : confirmText}
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>,
    document.body
  )
}

// Specialized modal components
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirmar Ação",
  description = "Tem certeza que deseja continuar?",
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  type = "warning",
  isLoading = false
}: Omit<AdvancedModalProps, 'children' | 'showFooter'>) {
  return (
    <AdvancedModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      type={type}
      showFooter={true}
      onConfirm={onConfirm}
      confirmText={confirmText}
      cancelText={cancelText}
      isLoading={isLoading}
      size="sm"
    >
      <div className="text-center py-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Esta ação não pode ser desfeita.
        </p>
      </div>
    </AdvancedModal>
  )
}

export function InfoModal({
  isOpen,
  onClose,
  title = "Informação",
  description,
  children,
  type = "info"
}: Omit<AdvancedModalProps, 'showFooter' | 'onConfirm' | 'onCancel'>) {
  return (
    <AdvancedModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      type={type}
      showFooter={false}
      size="md"
    >
      {children}
    </AdvancedModal>
  )
}

export function FullScreenModal({
  isOpen,
  onClose,
  title,
  description,
  children,
  type = "default"
}: Omit<AdvancedModalProps, 'size' | 'showFooter'>) {
  return (
    <AdvancedModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      type={type}
      size="full"
      showFooter={false}
    >
      {children}
    </AdvancedModal>
  )
}


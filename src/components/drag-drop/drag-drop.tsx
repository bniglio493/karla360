'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  GripVertical, 
  Plus, 
  X, 
  Check, 
  AlertCircle,
  Upload,
  File,
  Image,
  Video,
  Music,
  Archive,
  FileText,
  Download,
  Trash2
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface DragDropItem {
  id: string
  content: React.ReactNode
  data?: any
  type?: string
  disabled?: boolean
  draggable?: boolean
}

export interface DragDropZone {
  id: string
  title: string
  description?: string
  items: DragDropItem[]
  acceptTypes?: string[]
  maxItems?: number
  onDrop: (item: DragDropItem, targetZoneId: string) => void
  onRemove?: (itemId: string) => void
  onAdd?: () => void
  className?: string
}

export interface DragDropProps {
  zones: DragDropZone[]
  onItemMove?: (itemId: string, fromZoneId: string, toZoneId: string) => void
  onItemReorder?: (itemId: string, newIndex: number, zoneId: string) => void
  className?: string
  showAddButtons?: boolean
  showRemoveButtons?: boolean
  allowCrossZone?: boolean
  allowReorder?: boolean
  animationDuration?: number
}

export function DragDrop({
  zones,
  onItemMove,
  onItemReorder,
  className,
  showAddButtons = true,
  showRemoveButtons = true,
  allowCrossZone = true,
  allowReorder = true,
  animationDuration = 200
}: DragDropProps) {
  const [draggedItem, setDraggedItem] = useState<DragDropItem | null>(null)
  const [draggedFromZone, setDraggedFromZone] = useState<string | null>(null)
  const [dragOverZone, setDragOverZone] = useState<string | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const dragRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const handleDragStart = (e: React.DragEvent, item: DragDropItem, zoneId: string) => {
    if (item.disabled || !item.draggable) {
      e.preventDefault()
      return
    }

    setDraggedItem(item)
    setDraggedFromZone(zoneId)
    setIsDragging(true)

    e.dataTransfer.setData('text/plain', JSON.stringify({
      itemId: item.id,
      zoneId: zoneId,
      type: item.type
    }))
    e.dataTransfer.effectAllowed = 'move'

    // Add drag image
    if (itemRefs.current[item.id]) {
      e.dataTransfer.setDragImage(itemRefs.current[item.id]!, 0, 0)
    }
  }

  const handleDragEnd = () => {
    setDraggedItem(null)
    setDraggedFromZone(null)
    setDragOverZone(null)
    setDragOverIndex(null)
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent, zoneId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverZone(zoneId)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear if leaving the zone entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverZone(null)
      setDragOverIndex(null)
    }
  }

  const handleDrop = (e: React.DragEvent, targetZoneId: string) => {
    e.preventDefault()
    
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'))
      const { itemId, zoneId: sourceZoneId, type } = data

      if (!allowCrossZone && sourceZoneId !== targetZoneId) {
        return
      }

      const targetZone = zones.find(z => z.id === targetZoneId)
      if (!targetZone) return

      // Check if zone accepts this type
      if (targetZone.acceptTypes && !targetZone.acceptTypes.includes(type)) {
        return
      }

      // Check max items
      if (targetZone.maxItems && targetZone.items.length >= targetZone.maxItems) {
        return
      }

      const sourceZone = zones.find(z => z.id === sourceZoneId)
      if (!sourceZone) return

      const item = sourceZone.items.find(i => i.id === itemId)
      if (!item) return

      // Move item
      if (sourceZoneId !== targetZoneId) {
        onItemMove?.(itemId, sourceZoneId, targetZoneId)
        targetZone.onDrop(item, targetZoneId)
      } else if (allowReorder) {
        // Reorder within same zone
        const newIndex = dragOverIndex !== null ? dragOverIndex : targetZone.items.length
        onItemReorder?.(itemId, newIndex, targetZoneId)
      }
    } catch (error) {
      console.error('Error handling drop:', error)
    } finally {
      handleDragEnd()
    }
  }

  const handleItemDragOver = (e: React.DragEvent, itemIndex: number) => {
    e.preventDefault()
    setDragOverIndex(itemIndex)
  }

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return Image
    if (type.startsWith('video/')) return Video
    if (type.startsWith('audio/')) return Music
    if (type.includes('pdf')) return FileText
    if (type.includes('zip') || type.includes('rar')) return Archive
    return File
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className={cn("space-y-4", className)}>
      {zones.map(zone => (
        <Card
          key={zone.id}
          ref={el => dragRefs.current[zone.id] = el}
          className={cn(
            "transition-all duration-200",
            dragOverZone === zone.id && "ring-2 ring-primary bg-primary/5",
            isDragging && draggedFromZone === zone.id && "opacity-50"
          )}
          onDragOver={(e) => handleDragOver(e, zone.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, zone.id)}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {zone.title}
                </h3>
                {zone.description && (
                  <p className="text-sm text-gray-500">{zone.description}</p>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <Badge variant="secondary">
                  {zone.items.length} item(s)
                </Badge>
                {showAddButtons && zone.onAdd && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={zone.onAdd}
                    disabled={zone.maxItems && zone.items.length >= zone.maxItems}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Adicionar
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              {zone.items.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Upload className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Arraste itens aqui ou clique em "Adicionar"</p>
                </div>
              ) : (
                zone.items.map((item, index) => (
                  <div
                    key={item.id}
                    ref={el => itemRefs.current[item.id] = el}
                    className={cn(
                      "flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg transition-all duration-200",
                      "hover:bg-gray-50 dark:hover:bg-gray-800",
                      draggedItem?.id === item.id && "opacity-50",
                      dragOverIndex === index && "border-primary bg-primary/5",
                      item.disabled && "opacity-50 cursor-not-allowed"
                    )}
                    draggable={item.draggable !== false && !item.disabled}
                    onDragStart={(e) => handleDragStart(e, item, zone.id)}
                    onDragEnd={handleDragEnd}
                    onDragOver={(e) => handleItemDragOver(e, index)}
                  >
                    {/* Drag Handle */}
                    <div className="flex-shrink-0 cursor-move text-gray-400 hover:text-gray-600">
                      <GripVertical className="h-4 w-4" />
                    </div>

                    {/* Item Content */}
                    <div className="flex-1 min-w-0">
                      {item.content}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-1">
                      {showRemoveButtons && zone.onRemove && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => zone.onRemove?.(item.id)}
                          className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// Specialized drag-drop components
export function FileDropZone({
  onFilesDrop,
  acceptTypes = ['image/*', 'application/pdf', 'text/*'],
  maxFiles = 10,
  maxSize = 10 * 1024 * 1024, // 10MB
  className
}: {
  onFilesDrop: (files: File[]) => void
  acceptTypes?: string[]
  maxFiles?: number
  maxSize?: number
  className?: string
}) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [files, setFiles] = useState<File[]>([])

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    const validFiles = droppedFiles.filter(file => {
      const isValidType = acceptTypes.some(type => {
        if (type.endsWith('/*')) {
          return file.type.startsWith(type.slice(0, -1))
        }
        return file.type === type
      })
      const isValidSize = file.size <= maxSize
      return isValidType && isValidSize
    })

    if (validFiles.length > 0) {
      setFiles(prev => [...prev, ...validFiles].slice(0, maxFiles))
      onFilesDrop(validFiles)
    }
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div
      className={cn(
        "border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center transition-colors",
        isDragOver && "border-primary bg-primary/5",
        className
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Arraste arquivos aqui ou clique para selecionar
      </p>
      <p className="text-xs text-gray-500 mt-1">
        Máximo {maxFiles} arquivos, {formatFileSize(maxSize)} por arquivo
      </p>

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, index) => {
            const IconComponent = getFileIcon(file.type)
            return (
              <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <IconComponent className="h-4 w-4 text-gray-500" />
                <span className="text-sm flex-1 truncate">{file.name}</span>
                <span className="text-xs text-gray-500">{formatFileSize(file.size)}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(index)}
                  className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Helper function
function formatFileSize(bytes: number) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function getFileIcon(type: string) {
  if (type.startsWith('image/')) return Image
  if (type.startsWith('video/')) return Video
  if (type.startsWith('audio/')) return Music
  if (type.includes('pdf')) return FileText
  if (type.includes('zip') || type.includes('rar')) return Archive
  return File
}


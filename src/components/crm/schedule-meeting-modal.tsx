'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  X, 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Phone, 
  Video, 
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'

interface ScheduleMeetingModalProps {
  isOpen: boolean
  onClose: () => void
  onSchedule: (taskData: TaskScheduleData) => Promise<void>
  leadId: string
  leadName?: string
  loading?: boolean
}

export interface TaskScheduleData {
  type: 'CALL' | 'VISIT' | 'VIDEO_CALL' | 'MEETING' | 'FOLLOW_UP'
  dueDate: string // ISO datetime
  duration: number // minutos
  title: string
  description?: string
  location?: string
  videoCallLink?: string // ✅ Link opcional para videoconferência (Zoom, Teams, etc)
  attendees?: Array<{ email: string; name?: string }>
  syncToGoogleCalendar: boolean
}

const TASK_TYPES = [
  { value: 'CALL', label: 'Ligação', icon: Phone, color: 'bg-green-500' },
  { value: 'VISIT', label: 'Visita Presencial', icon: MapPin, color: 'bg-purple-500' },
  { value: 'VIDEO_CALL', label: 'Videoconferência', icon: Video, color: 'bg-blue-500' },
  { value: 'MEETING', label: 'Reunião', icon: Users, color: 'bg-orange-500' },
  { value: 'FOLLOW_UP', label: 'Follow-up', icon: CheckCircle, color: 'bg-yellow-500' }
]

const DURATION_OPTIONS = [
  { value: 15, label: '15 minutos' },
  { value: 30, label: '30 minutos' },
  { value: 60, label: '1 hora' },
  { value: 90, label: '1h 30min' },
  { value: 120, label: '2 horas' }
]

export function ScheduleMeetingModal({ 
  isOpen, 
  onClose, 
  onSchedule, 
  leadId, 
  leadName,
  loading = false 
}: ScheduleMeetingModalProps) {
  const [formData, setFormData] = useState<TaskScheduleData>({
    type: 'CALL',
    dueDate: '',
    duration: 60,
    title: '',
    description: '',
    location: '',
    videoCallLink: '', // ✅ Campo para link de videoconferência
    attendees: [],
    syncToGoogleCalendar: false
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [attendeeInput, setAttendeeInput] = useState('')
  const [hasGoogleCalendar, setHasGoogleCalendar] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false) // ✅ Loading interno
  const supabase = createClient()

  // Verificar se usuário tem Google Calendar conectado
  useEffect(() => {
    const checkGoogleCalendar = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // TODO: Verificar se usuário tem Google Calendar conectado
        // Por enquanto, assumimos que pode ter (verificação será na API)
        setHasGoogleCalendar(true)
      } catch (error) {
        console.error('Error checking Google Calendar:', error)
        setHasGoogleCalendar(false)
      }
    }

    if (isOpen) {
      checkGoogleCalendar()
      // Preencher data/hora padrão (1 hora a partir de agora)
      const now = new Date()
      const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000)
      setFormData(prev => ({
        ...prev,
        dueDate: oneHourLater.toISOString().slice(0, 16), // formato datetime-local
        title: leadName ? `Agendamento com ${leadName}` : 'Agendamento'
      }))
    }
  }, [isOpen, leadName, supabase])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Título é obrigatório'
    }

    if (!formData.dueDate) {
      newErrors.dueDate = 'Data e hora são obrigatórias'
    } else {
      const selectedDate = new Date(formData.dueDate)
      const now = new Date()
      if (selectedDate <= now) {
        newErrors.dueDate = 'Data e hora devem ser futuras'
      }
    }

    if (formData.type === 'VISIT' && !formData.location?.trim()) {
      newErrors.location = 'Localização é obrigatória para visitas'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleAddAttendee = () => {
    if (!attendeeInput.trim()) return

    const emailMatch = attendeeInput.match(/([^\s<]+@[^\s>]+)/)
    if (!emailMatch) {
      toast.error('Por favor, insira um email válido')
      return
    }

    const email = emailMatch[1]
    const name = attendeeInput.replace(email, '').replace(/[<>]/g, '').trim()

    setFormData(prev => ({
      ...prev,
      attendees: [...(prev.attendees || []), { email, name: name || undefined }]
    }))
    setAttendeeInput('')
  }

  const handleRemoveAttendee = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attendees: prev.attendees?.filter((_, i) => i !== index) || []
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // ✅ Prevenir múltiplos cliques
    if (isSubmitting || loading) {
      console.log('⏳ [ScheduleMeetingModal] Submit já em execução, ignorando...')
      return
    }

    if (!validateForm()) {
      toast.error('Por favor, corrija os erros no formulário')
      return
    }

    setIsSubmitting(true)
    try {
      // Converter datetime-local para ISO string
      const dueDateISO = new Date(formData.dueDate).toISOString()
      
      console.log('📅 [ScheduleMeetingModal] Criando agendamento...')
      await onSchedule({
        ...formData,
        dueDate: dueDateISO
      })
      
      console.log('✅ [ScheduleMeetingModal] Agendamento criado com sucesso!')
      // Não mostrar toast aqui - o componente pai já mostra
      onClose()
    } catch (error: any) {
      console.error('❌ [ScheduleMeetingModal] Erro ao criar agendamento:', error)
      toast.error(error.message || 'Erro ao criar agendamento')
      throw error // Re-throw para o componente pai tratar
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  const selectedType = TASK_TYPES.find(t => t.value === formData.type)
  const TypeIcon = selectedType?.icon || Phone

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <CardTitle>Agendar Compromisso</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              disabled={loading}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <CardDescription>
            {leadName ? `Agendamento para: ${leadName}` : 'Crie um agendamento obrigatório para este lead'}
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-hidden flex flex-col">
          <CardContent className="flex-1 overflow-y-auto space-y-4">
            {/* Tipo de Agendamento */}
            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Agendamento *</Label>
              <Select
                value={formData.type}
                onValueChange={(value: any) => setFormData(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TASK_TYPES.map(type => {
                    const Icon = type.icon
                    return (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center space-x-2">
                          <Icon className="h-4 w-4" />
                          <span>{type.label}</span>
                        </div>
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
              {errors.type && (
                <p className="text-sm text-red-500 flex items-center space-x-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.type}</span>
                </p>
              )}
            </div>

            {/* Título */}
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Ex: Ligação para qualificar lead"
                className={errors.title ? 'border-red-500' : ''}
              />
              {errors.title && (
                <p className="text-sm text-red-500 flex items-center space-x-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.title}</span>
                </p>
              )}
            </div>

            {/* Data e Hora */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dueDate">Data e Hora *</Label>
                <Input
                  id="dueDate"
                  type="datetime-local"
                  value={formData.dueDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                  className={errors.dueDate ? 'border-red-500' : ''}
                />
                {errors.dueDate && (
                  <p className="text-sm text-red-500 flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.dueDate}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duração *</Label>
                <Select
                  value={formData.duration.toString()}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, duration: parseInt(value) }))}
                >
                  <SelectTrigger id="duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DURATION_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value.toString()}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Localização (obrigatório para VISIT) */}
            {formData.type === 'VISIT' && (
              <div className="space-y-2">
                <Label htmlFor="location">
                  Localização * <span className="text-xs text-gray-500">(Obrigatório para visitas)</span>
                </Label>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <Input
                    id="location"
                    value={formData.location || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Ex: Av. Paulista, 1000 - São Paulo"
                    className={errors.location ? 'border-red-500' : ''}
                  />
                </div>
                {errors.location && (
                  <p className="text-sm text-red-500 flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.location}</span>
                  </p>
                )}
              </div>
            )}

            {/* Link de Videoconferência (opcional para VIDEO_CALL) */}
            {formData.type === 'VIDEO_CALL' && (
              <div className="space-y-2">
                <Label htmlFor="videoCallLink">
                  Link da Videoconferência <span className="text-xs text-gray-500">(Opcional - Zoom, Teams, Google Meet, etc)</span>
                </Label>
                <div className="flex items-center space-x-2">
                  <Video className="h-4 w-4 text-gray-400" />
                  <Input
                    id="videoCallLink"
                    type="url"
                    value={formData.videoCallLink || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, videoCallLink: e.target.value }))}
                    placeholder="https://zoom.us/j/123456789 ou https://meet.google.com/abc-defg-hij"
                    className={errors.videoCallLink ? 'border-red-500' : ''}
                  />
                </div>
                {errors.videoCallLink && (
                  <p className="text-sm text-red-500 flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.videoCallLink}</span>
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  Se não preencher, o Google Calendar criará automaticamente um link do Google Meet (se sincronizar)
                </p>
              </div>
            )}

            {/* Descrição */}
            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Detalhes adicionais sobre o agendamento..."
                rows={3}
              />
            </div>

            {/* Participantes */}
            <div className="space-y-2">
              <Label htmlFor="attendees">Participantes (opcional)</Label>
              <div className="flex space-x-2">
                <Input
                  id="attendees"
                  type="email"
                  value={attendeeInput}
                  onChange={(e) => setAttendeeInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAttendee())}
                  placeholder="email@exemplo.com"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddAttendee}
                >
                  Adicionar
                </Button>
              </div>
              {formData.attendees && formData.attendees.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.attendees.map((attendee, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                      <span>{attendee.name || attendee.email}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAttendee(index)}
                        className="ml-1 hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Toggle Google Calendar */}
            <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50 dark:bg-gray-900">
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  <Label htmlFor="syncGoogle" className="font-medium">
                    Sincronizar com Google Calendar
                  </Label>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {formData.syncToGoogleCalendar 
                    ? 'O evento será criado no Google Calendar também'
                    : 'Apenas na agenda do sistema (opcional)'}
                </p>
              </div>
              <Switch
                id="syncGoogle"
                checked={formData.syncToGoogleCalendar}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, syncToGoogleCalendar: checked }))}
                disabled={!hasGoogleCalendar}
              />
            </div>

            {!hasGoogleCalendar && (
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-200 flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>Google Calendar não conectado. O agendamento será criado apenas na agenda do sistema.</span>
                </p>
              </div>
            )}
          </CardContent>

          {/* Footer */}
          <div className="flex-shrink-0 p-4 border-t flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading || isSubmitting}
              className="flex items-center space-x-2"
            >
              <Clock className="h-4 w-4" />
              <span>{(loading || isSubmitting) ? 'Agendando...' : 'Agendar'}</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}



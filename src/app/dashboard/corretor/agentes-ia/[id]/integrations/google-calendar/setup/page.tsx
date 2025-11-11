'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import type { GoogleCalendarListItem, GoogleCalendarConfig, DayAvailability, WeekAvailability } from '@/lib/integrations/google-calendar'

const DAYS_OF_WEEK = [
  { key: 'monday', label: 'Segunda-feira', short: 'Seg' },
  { key: 'tuesday', label: 'Terça-feira', short: 'Ter' },
  { key: 'wednesday', label: 'Quarta-feira', short: 'Qua' },
  { key: 'thursday', label: 'Quinta-feira', short: 'Qui' },
  { key: 'friday', label: 'Sexta-feira', short: 'Sex' },
  { key: 'saturday', label: 'Sábado', short: 'Sab' },
  { key: 'sunday', label: 'Domingo', short: 'Dom' },
] as const

export default function GoogleCalendarSetupPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const agentId = params.id as string
  const justAuthorized = searchParams.get('authorized') === 'true'

  // States
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [calendars, setCalendars] = useState<GoogleCalendarListItem[]>([])
  const [retryAttempt, setRetryAttempt] = useState(0)
  
  // Form data
  const [selectedCalendarId, setSelectedCalendarId] = useState('')
  const [calendarName, setCalendarName] = useState('')
  const [alwaysAvailable, setAlwaysAvailable] = useState(true)
  const [availability, setAvailability] = useState<WeekAvailability>({
    monday: { enabled: true, start_time: '08:00', end_time: '18:00' },
    tuesday: { enabled: true, start_time: '08:00', end_time: '18:00' },
    wednesday: { enabled: true, start_time: '08:00', end_time: '18:00' },
    thursday: { enabled: true, start_time: '08:00', end_time: '18:00' },
    friday: { enabled: true, start_time: '08:00', end_time: '18:00' },
    saturday: { enabled: false, start_time: '08:00', end_time: '18:00' },
    sunday: { enabled: false, start_time: '08:00', end_time: '18:00' },
  })

  useEffect(() => {
    if (justAuthorized) {
      // Se acabou de autorizar, aguardar bem mais antes de buscar (callback já aguarda 3s)
      console.log('📅 Aguardando integração ser salva e propagada...')
      setTimeout(() => {
        fetchCalendars()
      }, 5000) // 5 segundos (3s no callback + 2s aqui = total 8s)
    } else {
      fetchCalendars()
    }
  }, [agentId, justAuthorized])

  const fetchCalendars = async (retryCount = 0) => {
    const maxRetries = 5 // Aumentar para 5 tentativas
    const retryDelay = 3000 // 3 segundos entre tentativas
    
    try {
      setLoading(true)
      setRetryAttempt(retryCount)
      
      const response = await fetch(`/api/integrations/google-calendar/${agentId}/calendars`)
      
      if (!response.ok) {
        const error = await response.json()
        
        // Se não está conectado e acabou de autorizar, tentar novamente
        if (error.error?.includes('not connected') && justAuthorized && retryCount < maxRetries) {
          console.log(`⏳ Tentativa ${retryCount + 1}/${maxRetries}: Aguardando integração...`)
          setTimeout(() => {
            fetchCalendars(retryCount + 1)
          }, retryDelay)
          return
        }
        
        // Se não está conectado após todas as tentativas, redirecionar
        if (error.error?.includes('not connected')) {
          alert('Você precisa autorizar o Google Calendar primeiro. Redirecionando...')
          router.push(`/dashboard/corretor/agentes-ia/${agentId}?tab=integracoes`)
          return
        }
        
        throw new Error('Failed to fetch calendars')
      }

      const data = await response.json()
      setCalendars(data.calendars || [])
      
      // Auto-selecionar calendário principal
      const primaryCalendar = data.calendars?.find((c: GoogleCalendarListItem) => c.primary)
      if (primaryCalendar) {
        setSelectedCalendarId(primaryCalendar.id)
      }
      
      console.log(`✅ Calendários carregados com sucesso!`)
      setLoading(false)
      setRetryAttempt(0)
    } catch (error) {
      console.error('Error fetching calendars:', error)
      
      // Se acabou de autorizar e deu erro, tentar novamente
      if (justAuthorized && retryCount < maxRetries) {
        console.log(`⏳ Tentativa ${retryCount + 1}/${maxRetries}: Erro, tentando novamente...`)
        setTimeout(() => {
          fetchCalendars(retryCount + 1)
        }, retryDelay)
        return
      }
      
      alert('Erro ao buscar calendários. Redirecionando...')
      router.push(`/dashboard/corretor/agentes-ia/${agentId}?tab=integracoes`)
      setLoading(false)
      setRetryAttempt(0)
    }
  }

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!selectedCalendarId) {
        alert('Por favor, selecione um calendário')
        return
      }
      if (!calendarName.trim()) {
        alert('Por favor, insira um nome para a agenda')
        return
      }
      setCurrentStep(2)
    }
  }

  const handleSaveConfiguration = async () => {
    try {
      setSaving(true)

      const config: GoogleCalendarConfig = {
        calendar_id: selectedCalendarId,
        calendar_name: calendarName.trim(),
        always_available: alwaysAvailable,
        availability: alwaysAvailable ? undefined : availability
      }

      const response = await fetch(`/api/integrations/google-calendar/${agentId}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })

      if (!response.ok) {
        throw new Error('Failed to save configuration')
      }

      // Redirecionar de volta para integrações com mensagem de sucesso
      router.push(`/dashboard/corretor/agentes-ia/${agentId}?tab=integracoes&google_auth=success`)

    } catch (error) {
      console.error('Error saving configuration:', error)
      alert('Erro ao salvar configuração. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  const updateDayAvailability = (day: keyof WeekAvailability, field: keyof DayAvailability, value: any) => {
    setAvailability(prev => ({
      ...prev,
      [day]: {
        ...prev[day]!,
        [field]: value
      }
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
          {justAuthorized ? (
            <>
              <p className="text-gray-600 font-medium">Processando autorização...</p>
              <p className="text-gray-400 text-sm mt-2">Aguarde enquanto configuramos o Google Calendar</p>
              {retryAttempt > 0 && (
                <p className="text-blue-500 text-xs mt-2">
                  Tentativa {retryAttempt + 1}/5
                </p>
              )}
            </>
          ) : (
            <p className="text-gray-600">Carregando calendários...</p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header com Steps */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${currentStep === 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>
                {currentStep > 1 ? <CheckCircle2 className="h-5 w-5" /> : '1'}
              </div>
              <span className={`font-medium ${currentStep === 1 ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>Agenda</span>
            </div>
            
            <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 mx-4"></div>
            
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${currentStep === 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'}`}>
                2
              </div>
              <span className={`font-medium ${currentStep === 2 ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>Horários de atendimento</span>
            </div>
          </div>
        </div>

        {/* Step 1: Agenda */}
        {currentStep === 1 && (
          <Card>
            <CardHeader className="bg-blue-600 text-white rounded-t-lg">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <CardTitle>Sobre sua agenda</CardTitle>
              </div>
              <CardDescription className="text-blue-100">
                Você conectou uma conta do Google Agenda, essa conta pode ter várias sub-agendas, 
                escolha a agenda que será usada pelo seu agente para marcação de agendamentos.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div>
                <Label htmlFor="calendar-select" className="text-base font-medium">
                  Selecione a agenda:
                </Label>
                <select
                  id="calendar-select"
                  className="w-full mt-2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  value={selectedCalendarId}
                  onChange={(e) => setSelectedCalendarId(e.target.value)}
                >
                  <option value="">Selecione...</option>
                  {calendars.map((calendar) => (
                    <option key={calendar.id} value={calendar.id}>
                      {calendar.summary} {calendar.primary && '(principal)'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="calendar-name" className="text-base font-medium">
                  Nome da agenda
                </Label>
                <Input
                  id="calendar-name"
                  type="text"
                  placeholder="Ex: Bruno Angelo"
                  className="mt-2"
                  value={calendarName}
                  onChange={(e) => setCalendarName(e.target.value)}
                />
                <p className="text-sm text-gray-500 mt-2 flex items-start space-x-2">
                  <span className="text-blue-500 font-bold">ℹ️</span>
                  <span>Esse nome da agenda é usado para dar contexto ao agente, ex: quero agendar com fulano.</span>
                </p>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  onClick={handleNextStep}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                >
                  Continuar
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Horários */}
        {currentStep === 2 && (
          <Card>
            <CardHeader className="bg-blue-600 text-white rounded-t-lg">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <CardTitle>Seus horários</CardTitle>
              </div>
              <CardDescription className="text-blue-100">
                Configure os horários disponíveis para agendamentos: mantenha o atendimento sempre aberto 
                ou defina horários personalizados de atendimento para essa agenda específica.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Sempre aberto</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Permite agendamento em qualquer horário.</p>
                  </div>
                </div>
                <Switch
                  checked={alwaysAvailable}
                  onCheckedChange={setAlwaysAvailable}
                />
              </div>

              {!alwaysAvailable && (
                <div>
                  <h3 className="font-medium mb-4">Horários de atendimento:</h3>
                  
                  {/* Days selector */}
                  <div className="flex gap-2 mb-4 flex-wrap">
                    {DAYS_OF_WEEK.map(day => (
                      <Button
                        key={day.key}
                        variant={availability[day.key]?.enabled ? 'default' : 'outline'}
                        size="sm"
                        className={`${availability[day.key]?.enabled ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                        onClick={() => updateDayAvailability(day.key, 'enabled', !availability[day.key]?.enabled)}
                      >
                        {day.short}
                      </Button>
                    ))}
                  </div>

                  {/* Time ranges */}
                  <div className="space-y-3">
                    {DAYS_OF_WEEK.filter(day => availability[day.key]?.enabled).map(day => (
                      <div key={day.key} className="flex items-center gap-4">
                        <div className="w-32 text-sm font-medium">{day.label}</div>
                        <Input
                          type="time"
                          value={availability[day.key]?.start_time || '08:00'}
                          onChange={(e) => updateDayAvailability(day.key, 'start_time', e.target.value)}
                          className="w-32"
                        />
                        <span className="text-gray-500">–</span>
                        <Input
                          type="time"
                          value={availability[day.key]?.end_time || '18:00'}
                          onChange={(e) => updateDayAvailability(day.key, 'end_time', e.target.value)}
                          className="w-32"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(1)}
                  disabled={saving}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar
                </Button>
                <Button
                  onClick={handleSaveConfiguration}
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    'Continuar'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}


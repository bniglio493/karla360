'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Search, 
  X, 
  Clock, 
  TrendingUp,
  User,
  Home,
  FileText,
  MessageSquare,
  Calendar,
  DollarSign,
  Filter,
  Command
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - em produção viria do banco de dados
const searchData = {
  leads: [
    { id: '1', name: 'João Silva', email: 'joao@email.com', status: 'qualified', priority: 'high' },
    { id: '2', name: 'Maria Santos', email: 'maria@email.com', status: 'new', priority: 'medium' },
    { id: '3', name: 'Carlos Costa', email: 'carlos@email.com', status: 'proposal', priority: 'high' },
  ],
  properties: [
    { id: '1', title: 'Apartamento 3 quartos - Vila Madalena', price: 850000, status: 'available' },
    { id: '2', title: 'Casa 4 quartos - Jardins', price: 1200000, status: 'pending' },
    { id: '3', title: 'Studio - Centro', price: 350000, status: 'sold' },
  ],
  documents: [
    { id: '1', name: 'Contrato de Venda - Apartamento Vila Madalena.pdf', type: 'contract' },
    { id: '2', name: 'Fotos do Imóvel - Casa Jardins.zip', type: 'images' },
    { id: '3', name: 'Relatório de Avaliação - Studio Centro.xlsx', type: 'report' },
  ],
  messages: [
    { id: '1', content: 'Olá, gostaria de saber mais sobre o apartamento...', channel: 'whatsapp', contact: 'João Silva' },
    { id: '2', content: 'Qual o valor do financiamento disponível?', channel: 'instagram', contact: 'Maria Santos' },
    { id: '3', content: 'Posso agendar uma visita para amanhã?', channel: 'email', contact: 'Carlos Costa' },
  ],
  activities: [
    { id: '1', title: 'Reunião com João Silva', type: 'meeting', date: '2024-01-20' },
    { id: '2', title: 'Ligar para Maria Santos', type: 'call', date: '2024-01-20' },
    { id: '3', title: 'Visita ao apartamento', type: 'visit', date: '2024-01-21' },
  ]
}

const recentSearches = [
  'João Silva',
  'Apartamento Vila Madalena',
  'Contrato de venda',
  'WhatsApp',
  'Reunião amanhã'
]

const quickFilters = [
  { id: 'leads', label: 'Leads', icon: User, count: 3 },
  { id: 'properties', label: 'Propriedades', icon: Home, count: 3 },
  { id: 'documents', label: 'Documentos', icon: FileText, count: 3 },
  { id: 'messages', label: 'Mensagens', icon: MessageSquare, count: 3 },
  { id: 'activities', label: 'Atividades', icon: Calendar, count: 3 },
]

interface SearchResult {
  id: string
  title: string
  description: string
  type: 'lead' | 'property' | 'document' | 'message' | 'activity'
  url: string
  icon: React.ComponentType<any>
  metadata?: Record<string, any>
}

interface GlobalSearchProps {
  className?: string
  placeholder?: string
  onClose?: () => void
}

export function GlobalSearch({ 
  className, 
  placeholder = "Buscar em tudo...",
  onClose 
}: GlobalSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [activeFilter, setActiveFilter] = useState<string | null>(null)
  const [showRecent, setShowRecent] = useState(true)
  
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (query.length > 0) {
      performSearch(query)
      setShowRecent(false)
    } else {
      setResults([])
      setShowRecent(true)
    }
  }, [query])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setIsOpen(true)
        inputRef.current?.focus()
      }
      if (e.key === 'Escape') {
        setIsOpen(false)
        setQuery('')
        onClose?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const performSearch = (searchQuery: string) => {
    const filteredResults: SearchResult[] = []
    const lowerQuery = searchQuery.toLowerCase()

    // Search leads
    if (!activeFilter || activeFilter === 'leads') {
      searchData.leads
        .filter(lead => 
          lead.name.toLowerCase().includes(lowerQuery) ||
          lead.email.toLowerCase().includes(lowerQuery)
        )
        .forEach(lead => {
          filteredResults.push({
            id: lead.id,
            title: lead.name,
            description: lead.email,
            type: 'lead',
            url: `/dashboard/crm?lead=${lead.id}`,
            icon: User,
            metadata: { status: lead.status, priority: lead.priority }
          })
        })
    }

    // Search properties
    if (!activeFilter || activeFilter === 'properties') {
      searchData.properties
        .filter(property => 
          property.title.toLowerCase().includes(lowerQuery)
        )
        .forEach(property => {
          filteredResults.push({
            id: property.id,
            title: property.title,
            description: `R$ ${property.price.toLocaleString()}`,
            type: 'property',
            url: `/dashboard/properties?property=${property.id}`,
            icon: Home,
            metadata: { status: property.status, price: property.price }
          })
        })
    }

    // Search documents
    if (!activeFilter || activeFilter === 'documents') {
      searchData.documents
        .filter(doc => 
          doc.name.toLowerCase().includes(lowerQuery)
        )
        .forEach(doc => {
          filteredResults.push({
            id: doc.id,
            title: doc.name,
            description: `Tipo: ${doc.type}`,
            type: 'document',
            url: `/dashboard/documents?document=${doc.id}`,
            icon: FileText,
            metadata: { type: doc.type }
          })
        })
    }

    // Search messages
    if (!activeFilter || activeFilter === 'messages') {
      searchData.messages
        .filter(message => 
          message.content.toLowerCase().includes(lowerQuery) ||
          message.contact.toLowerCase().includes(lowerQuery)
        )
        .forEach(message => {
          filteredResults.push({
            id: message.id,
            title: message.contact,
            description: message.content,
            type: 'message',
            url: `/dashboard/inbox?message=${message.id}`,
            icon: MessageSquare,
            metadata: { channel: message.channel }
          })
        })
    }

    // Search activities
    if (!activeFilter || activeFilter === 'activities') {
      searchData.activities
        .filter(activity => 
          activity.title.toLowerCase().includes(lowerQuery)
        )
        .forEach(activity => {
          filteredResults.push({
            id: activity.id,
            title: activity.title,
            description: `Data: ${activity.date}`,
            type: 'activity',
            url: `/dashboard/calendar?activity=${activity.id}`,
            icon: Calendar,
            metadata: { type: activity.type, date: activity.date }
          })
        })
    }

    setResults(filteredResults)
  }

  const handleResultClick = (result: SearchResult) => {
    router.push(result.url)
    setIsOpen(false)
    setQuery('')
    onClose?.()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[selectedIndex]) {
        handleResultClick(results[selectedIndex])
      }
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'qualified':
      case 'available':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'new':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'proposal':
      case 'sold':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  return (
    <div className={cn("relative", className)}>
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="pl-10 pr-10"
        />
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
          <kbd className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded">⌘K</kbd>
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Search Results */}
      {isOpen && (
        <Card className="absolute top-full left-0 right-0 mt-2 z-50 max-h-96 overflow-y-auto">
          <CardContent className="p-0">
            {showRecent && query.length === 0 ? (
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                    Buscas Recentes
                  </h3>
                  <button className="text-xs text-gray-500 hover:text-gray-700">
                    Limpar
                  </button>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => setQuery(search)}
                      className="flex items-center space-x-2 w-full p-2 text-left hover:bg-gray-50 dark:hover:bg-gray-800 rounded"
                    >
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{search}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-4">
                {/* Quick Filters */}
                <div className="flex items-center space-x-2 mb-4">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Filtrar:
                  </span>
                  {quickFilters.map(filter => (
                    <button
                      key={filter.id}
                      onClick={() => setActiveFilter(activeFilter === filter.id ? null : filter.id)}
                      className={cn(
                        "flex items-center space-x-1 px-2 py-1 rounded-full text-xs transition-colors",
                        activeFilter === filter.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                      )}
                    >
                      <filter.icon className="h-3 w-3" />
                      <span>{filter.label}</span>
                      <Badge variant="secondary" className="ml-1">
                        {filter.count}
                      </Badge>
                    </button>
                  ))}
                </div>

                {/* Results */}
                {results.length > 0 ? (
                  <div className="space-y-1">
                    {results.map((result, index) => (
                      <button
                        key={result.id}
                        onClick={() => handleResultClick(result)}
                        className={cn(
                          "flex items-center space-x-3 w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors",
                          index === selectedIndex && "bg-gray-50 dark:bg-gray-800"
                        )}
                      >
                        <div className="flex-shrink-0">
                          <result.icon className="h-4 w-4 text-gray-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {result.title}
                            </p>
                            {result.metadata?.status && (
                              <Badge className={getStatusColor(result.metadata.status)}>
                                {result.metadata.status}
                              </Badge>
                            )}
                            {result.metadata?.priority && (
                              <Badge className={getPriorityColor(result.metadata.priority)}>
                                {result.metadata.priority}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 truncate">
                            {result.description}
                          </p>
                        </div>
                        <div className="flex-shrink-0">
                          <TrendingUp className="h-4 w-4 text-gray-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                ) : query.length > 0 ? (
                  <div className="text-center py-8">
                    <Search className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">
                      Nenhum resultado encontrado para "{query}"
                    </p>
                  </div>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}


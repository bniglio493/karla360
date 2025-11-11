'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
// RadioGroup será implementado com botões simples
import { Loader2, FileText, User, UserPlus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Lead {
  id: string
  name: string
  phone?: string
  email?: string
}

interface Contact {
  id: string
  name: string
  phone?: string
  email?: string
}

interface DocumentAssociationDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (options: {
    associationType: 'new' | 'lead' | 'contact'
    leadId?: string
    contactId?: string
    customName?: string
  }) => void
  fileName: string
  organizationId: string
  isLoading?: boolean
}

export function DocumentAssociationDialog({
  isOpen,
  onClose,
  onConfirm,
  fileName,
  organizationId,
  isLoading = false
}: DocumentAssociationDialogProps) {
  const [associationType, setAssociationType] = useState<'new' | 'lead' | 'contact'>('new')
  const [selectedLeadId, setSelectedLeadId] = useState<string>('')
  const [selectedContactId, setSelectedContactId] = useState<string>('')
  const [customName, setCustomName] = useState(fileName)
  const [leads, setLeads] = useState<Lead[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loadingLeads, setLoadingLeads] = useState(false)
  const [loadingContacts, setLoadingContacts] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const supabase = createClient()

  // Carregar leads quando selecionar "Associar a Lead"
  useEffect(() => {
    if (isOpen && associationType === 'lead' && !loadingLeads && leads.length === 0) {
      loadLeads()
    }
  }, [isOpen, associationType])

  // Carregar contatos quando selecionar "Associar a Contato"
  useEffect(() => {
    if (isOpen && associationType === 'contact' && !loadingContacts && contacts.length === 0) {
      loadContacts()
    }
  }, [isOpen, associationType])

  const loadLeads = async () => {
    setLoadingLeads(true)
    try {
      const { data, error } = await supabase
        .from('leads')
        .select(`
          id,
          full_name,
          phone_whatsapp,
          email,
          contacts:contact_id (
            id,
            name,
            phone,
            email
          )
        `)
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false })
        .limit(100)

      if (error) throw error
      
      // Transformar dados para usar nome do contato ou full_name do lead
      const transformedLeads = (data || []).map((lead: any) => ({
        id: lead.id,
        name: lead.contacts?.name || lead.full_name || 'Sem nome',
        phone: lead.contacts?.phone || lead.phone_whatsapp || '',
        email: lead.contacts?.email || lead.email || '',
      }))
      
      setLeads(transformedLeads)
    } catch (error) {
      console.error('Error loading leads:', error)
    } finally {
      setLoadingLeads(false)
    }
  }

  const loadContacts = async () => {
    setLoadingContacts(true)
    try {
      const { data, error } = await supabase
        .from('contacts')
        .select('id, name, phone, email')
        .eq('organization_id', organizationId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(100)

      if (error) throw error
      setContacts(data || [])
    } catch (error) {
      console.error('Error loading contacts:', error)
    } finally {
      setLoadingContacts(false)
    }
  }

  const handleConfirm = () => {
    if (associationType === 'lead' && !selectedLeadId) {
      return // Não permitir confirmar sem selecionar lead
    }
    if (associationType === 'contact' && !selectedContactId) {
      return // Não permitir confirmar sem selecionar contato
    }

    onConfirm({
      associationType,
      leadId: associationType === 'lead' ? selectedLeadId : undefined,
      contactId: associationType === 'contact' ? selectedContactId : undefined,
      customName: customName || fileName,
    })
  }

  const filteredLeads = leads.filter(lead =>
    lead.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lead.phone?.includes(searchQuery) ||
    lead.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredContacts = contacts.filter(contact =>
    contact.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.phone?.includes(searchQuery) ||
    contact.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Salvar Documento</DialogTitle>
          <DialogDescription>
            Escolha como deseja salvar o arquivo "{fileName}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Nome do arquivo */}
          <div className="space-y-2">
            <Label htmlFor="customName">Nome do documento</Label>
            <Input
              id="customName"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={fileName}
            />
          </div>

          {/* Tipo de associação */}
          <div className="space-y-3">
            <Label>Tipo de associação</Label>
            <div className="grid gap-2">
              <Button
                type="button"
                variant={associationType === 'new' ? 'default' : 'outline'}
                className="w-full justify-start"
                onClick={() => setAssociationType('new')}
              >
                <FileText className="h-4 w-4 mr-2" />
                Criar documento novo
              </Button>

              <Button
                type="button"
                variant={associationType === 'lead' ? 'default' : 'outline'}
                className="w-full justify-start"
                onClick={() => setAssociationType('lead')}
              >
                <User className="h-4 w-4 mr-2" />
                Associar a um Lead existente
              </Button>

              <Button
                type="button"
                variant={associationType === 'contact' ? 'default' : 'outline'}
                className="w-full justify-start"
                onClick={() => setAssociationType('contact')}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Associar a um Contato existente
              </Button>
            </div>
          </div>

          {/* Seleção de Lead */}
          {associationType === 'lead' && (
            <div className="space-y-2">
              <Label>Selecionar Lead</Label>
              {loadingLeads ? (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="ml-2 text-sm text-muted-foreground">Carregando leads...</span>
                </div>
              ) : (
                <>
                  <Input
                    placeholder="Buscar lead por nome, telefone ou email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="mb-2"
                  />
                  <Select value={selectedLeadId} onValueChange={setSelectedLeadId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um lead" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredLeads.length === 0 ? (
                        <SelectItem value="no-results" disabled>
                          {searchQuery ? 'Nenhum lead encontrado' : 'Nenhum lead disponível'}
                        </SelectItem>
                      ) : (
                        filteredLeads.map((lead) => (
                          <SelectItem key={lead.id} value={lead.id}>
                            {lead.name} {lead.phone && `(${lead.phone})`} {lead.email && `[${lead.email}]`}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </>
              )}
            </div>
          )}

          {/* Seleção de Contato */}
          {associationType === 'contact' && (
            <div className="space-y-2">
              <Label>Selecionar Contato</Label>
              {loadingContacts ? (
                <div className="flex items-center justify-center p-4">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="ml-2 text-sm text-muted-foreground">Carregando contatos...</span>
                </div>
              ) : (
                <>
                  <Input
                    placeholder="Buscar contato por nome, telefone ou email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="mb-2"
                  />
                  <Select value={selectedContactId} onValueChange={setSelectedContactId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um contato" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredContacts.length === 0 ? (
                        <SelectItem value="no-results" disabled>
                          {searchQuery ? 'Nenhum contato encontrado' : 'Nenhum contato disponível'}
                        </SelectItem>
                      ) : (
                        filteredContacts.map((contact) => (
                          <SelectItem key={contact.id} value={contact.id}>
                            {contact.name} {contact.phone && `(${contact.phone})`} {contact.email && `[${contact.email}]`}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </>
              )}
            </div>
          )}

          {/* Botões */}
          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              Cancelar
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={
                isLoading ||
                (associationType === 'lead' && !selectedLeadId) ||
                (associationType === 'contact' && !selectedContactId)
              }
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Salvando...
                </>
              ) : (
                'Salvar'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}


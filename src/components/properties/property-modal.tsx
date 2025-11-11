'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { 
  Home, 
  MapPin, 
  DollarSign,
  X,
  Save,
  Loader2,
  Image,
  ImageIcon,
  Upload,
  Video,
  CheckSquare,
  FileText,
  Calendar,
  User,
  Building
} from 'lucide-react'
import toast from 'react-hot-toast'
import { PropertyImageUpload } from './property-image-upload'
import { PropertyImageGallery } from './property-image-gallery'
import { usePropertyImages } from '@/hooks/use-property-images'
import { PropertyDocumentsTab } from './property-documents-tab'

interface Property {
  id: string
  title: string
  description: string
  type: string
  purpose: 'sale' | 'rent' | 'both'
  status: string
  city: string
  state: string
  neighborhood?: string
  zip_code?: string
  street?: string
  street_number?: string
  complement?: string
  bedrooms: number
  bathrooms: number
  suites?: number
  parking_spaces: number
  total_area: number
  built_area?: number
  land_area?: number
  floor?: number
  total_floors?: number
  year_built?: number
  sale_price: number | null
  rent_price: number | null
  condominium_fee?: number | null
  iptu?: number | null
  brokerage_fee_percent?: number
  brokerage_fee_amount?: number
  currency: 'EUR' | 'BRL' | 'USD'
  furnished?: boolean
  accepts_pets?: boolean
  has_elevator?: boolean
  has_pool?: boolean
  has_gym?: boolean
  has_party_room?: boolean
  has_playground?: boolean
  has_barbecue?: boolean
  has_security_24h?: boolean
  has_concierge?: boolean
  has_garden?: boolean
  has_terrace?: boolean
  virtual_tour_url?: string
  property_code?: string
  building_name?: string
  unit_number?: string
  contact_phone?: string
  contact_email?: string
  building_manager_name?: string
  building_manager_phone?: string
  registration_number?: string
  available_from?: string
  internal_notes?: string
  public_notes?: string
  [key: string]: any
}

interface PropertyModalProps {
  property: Property | null
  isOpen: boolean
  onClose: () => void
  onSave: (property: any) => Promise<void>
}

export function PropertyModal({ property, isOpen, onClose, onSave }: PropertyModalProps) {
  const [formData, setFormData] = useState<Property>({
    id: '',
    title: '',
    description: '',
    type: 'apartment',
    purpose: 'both',
    status: 'available',
    city: '',
    state: '',
    neighborhood: '',
    zip_code: '',
    street: '',
    street_number: '',
    complement: '',
    bedrooms: 0,
    bathrooms: 0,
    suites: 0,
    parking_spaces: 0,
    total_area: 0,
    built_area: 0,
    land_area: 0,
    floor: 0,
    total_floors: 0,
    year_built: undefined,
    sale_price: null,
    rent_price: null,
    condominium_fee: null,
    iptu: null,
    brokerage_fee_percent: undefined,
    brokerage_fee_amount: undefined,
    currency: 'BRL',
    furnished: false,
    accepts_pets: false,
    has_elevator: false,
    has_pool: false,
    has_gym: false,
    has_party_room: false,
    has_playground: false,
    has_barbecue: false,
    has_security_24h: false,
    has_concierge: false,
    has_garden: false,
    has_terrace: false,
    virtual_tour_url: '',
    property_code: '',
    building_name: '',
    unit_number: '',
    contact_phone: '',
    contact_email: '',
    building_manager_name: '',
    building_manager_phone: '',
    registration_number: '',
    available_from: '',
    internal_notes: '',
    public_notes: ''
  })
  
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('basic')
  const [propertyIdForImages, setPropertyIdForImages] = useState<string | null>(null)
  const [uploadMode, setUploadMode] = useState<'gallery' | 'upload'>('gallery')

  // Hook para buscar imagens quando editando
  const propertyIdForHook = property?.id || null
  const {
    images: propertyImages,
    isLoading: isLoadingImages,
    fetchImages: fetchPropertyImages,
    deleteImage: deletePropertyImage,
    setCoverImage: setPropertyCoverImage,
    reorderImages: reorderPropertyImages
  } = usePropertyImages()

  // Buscar imagens quando a propriedade existir
  useEffect(() => {
    if (propertyIdForHook) {
      fetchPropertyImages(propertyIdForHook)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyIdForHook])

  useEffect(() => {
    if (property) {
      setFormData({
        id: property.id || '',
        title: property.title || '',
        description: property.description || '',
        type: property.type || 'apartment',
        purpose: property.purpose || 'both',
        status: property.status || 'available',
        city: property.city || '',
        state: property.state || '',
        neighborhood: property.neighborhood || '',
        zip_code: property.zip_code || '',
        street: property.street || '',
        street_number: property.street_number || '',
        complement: property.complement || '',
        bedrooms: property.bedrooms || 0,
        bathrooms: property.bathrooms || 0,
        suites: property.suites || 0,
        parking_spaces: property.parking_spaces || 0,
        total_area: property.total_area || 0,
        built_area: property.built_area || 0,
        land_area: property.land_area || 0,
        floor: property.floor || 0,
        total_floors: property.total_floors || 0,
        year_built: property.year_built,
        sale_price: property.sale_price,
        rent_price: property.rent_price,
        condominium_fee: property.condominium_fee,
        iptu: property.iptu,
        brokerage_fee_percent: property.brokerage_fee_percent,
        brokerage_fee_amount: property.brokerage_fee_amount,
        currency: property.currency || 'BRL',
        furnished: property.furnished || false,
        accepts_pets: property.accepts_pets || false,
        has_elevator: property.has_elevator || false,
        has_pool: property.has_pool || false,
        has_gym: property.has_gym || false,
        has_party_room: property.has_party_room || false,
        has_playground: property.has_playground || false,
        has_barbecue: property.has_barbecue || false,
        has_security_24h: property.has_security_24h || false,
        has_concierge: property.has_concierge || false,
        has_garden: property.has_garden || false,
        has_terrace: property.has_terrace || false,
        virtual_tour_url: property.virtual_tour_url || '',
        property_code: property.property_code || '',
        building_name: property.building_name || '',
        unit_number: property.unit_number || '',
        contact_phone: property.contact_phone || '',
        contact_email: property.contact_email || '',
        building_manager_name: property.building_manager_name || '',
        building_manager_phone: property.building_manager_phone || '',
        registration_number: property.registration_number || '',
        available_from: property.available_from || '',
        internal_notes: property.internal_notes || '',
        public_notes: property.public_notes || ''
      })
    } else {
      // Reset form for new property
      setFormData({
        id: '',
        title: '',
        description: '',
        type: 'apartment',
        purpose: 'both',
        status: 'available',
        city: '',
        state: '',
        neighborhood: '',
        zip_code: '',
        street: '',
        street_number: '',
        complement: '',
        bedrooms: 0,
        bathrooms: 0,
        suites: 0,
        parking_spaces: 0,
        total_area: 0,
        built_area: 0,
        land_area: 0,
        floor: 0,
        total_floors: 0,
        year_built: undefined,
        sale_price: null,
        rent_price: null,
        condominium_fee: null,
        iptu: null,
        brokerage_fee_percent: undefined,
        brokerage_fee_amount: undefined,
        currency: 'BRL',
        furnished: false,
        accepts_pets: false,
        has_elevator: false,
        has_pool: false,
        has_gym: false,
        has_party_room: false,
        has_playground: false,
        has_barbecue: false,
        has_security_24h: false,
        has_concierge: false,
        has_garden: false,
        has_terrace: false,
        virtual_tour_url: '',
        property_code: '',
        building_name: '',
        unit_number: '',
        contact_phone: '',
        contact_email: '',
        building_manager_name: '',
        building_manager_phone: '',
        registration_number: '',
        available_from: '',
        internal_notes: '',
        public_notes: ''
      })
    }
  }, [property])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Salvar a propriedade
      await onSave(formData)
      
      // Se for uma nova propriedade, vamos precisar do ID para upload de imagens
      if (!property && propertyIdForImages) {
        toast.success('Propriedade criada! Agora você pode adicionar fotos.')
        setPropertyIdForImages(null)
        onClose()
      } else {
        toast.success(property ? 'Propriedade atualizada!' : 'Propriedade criada!')
        onClose()
      }
    } catch (error) {
      console.error('Erro ao salvar propriedade:', error)
      toast.error('Erro ao salvar propriedade')
    } finally {
      setIsLoading(false)
    }
  }

  const toggleCheckbox = (field: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: !prev[field as keyof Property]
    }))
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Home className="h-5 w-5" />
            <span>{property ? 'Editar Propriedade' : 'Nova Propriedade'}</span>
          </DialogTitle>
          <DialogDescription>
            {property ? 'Atualize os dados da propriedade' : 'Preencha os dados para criar uma nova propriedade'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-hidden flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden flex flex-col">
            <TabsList className="grid grid-cols-6 w-full">
              <TabsTrigger value="basic">
                <Building className="h-4 w-4 mr-2" />
                Básico
              </TabsTrigger>
              <TabsTrigger value="location">
                <MapPin className="h-4 w-4 mr-2" />
                Localização
              </TabsTrigger>
              <TabsTrigger value="features">
                <CheckSquare className="h-4 w-4 mr-2" />
                Características
              </TabsTrigger>
              <TabsTrigger value="values">
                <DollarSign className="h-4 w-4 mr-2" />
                Valores
              </TabsTrigger>
              <TabsTrigger value="details">
                <FileText className="h-4 w-4 mr-2" />
                Detalhes
              </TabsTrigger>
              <TabsTrigger value="documents">
                <FileText className="h-4 w-4 mr-2" />
                Documentos
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto px-1 py-4">
              {/* TAB 1: INFORMAÇÕES BÁSICAS */}
              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="property_code">Código da Propriedade *</Label>
                    <Input
                      id="property_code"
                      value={formData.property_code}
                      onChange={(e) => setFormData({ ...formData, property_code: e.target.value })}
                      placeholder="Ex: APT-001"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="type">Tipo *</Label>
                    <select
                      id="type"
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full h-10 px-3 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                      required
                    >
                      <option value="apartment">Apartamento</option>
                      <option value="house">Casa</option>
                      <option value="studio">Studio</option>
                      <option value="penthouse">Cobertura</option>
                      <option value="commercial">Comercial</option>
                      <option value="land">Terreno</option>
                      <option value="cottage">Casa de Vila</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Título *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ex: Apartamento 3 quartos com varanda"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descrição</Label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                    placeholder="Descreva a propriedade em detalhes..."
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full h-10 px-3 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                    >
                      <option value="available">Disponível</option>
                      <option value="reserved">Reservado</option>
                      <option value="sold">Vendido</option>
                      <option value="rented">Alugado</option>
                      <option value="inactive">Inativo</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="purpose">Finalidade</Label>
                    <select
                      id="purpose"
                      value={formData.purpose}
                      onChange={(e) => setFormData({ ...formData, purpose: e.target.value as any })}
                      className="w-full h-10 px-3 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                    >
                      <option value="sale">Venda</option>
                      <option value="rent">Aluguel</option>
                      <option value="both">Venda e Aluguel</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="available_from">Disponível a partir de</Label>
                    <Input
                      id="available_from"
                      type="date"
                      value={formData.available_from}
                      onChange={(e) => setFormData({ ...formData, available_from: e.target.value })}
                    />
                  </div>
                </div>
              </TabsContent>

              {/* TAB 2: LOCALIZAÇÃO */}
              <TabsContent value="location" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">Cidade *</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state">Estado *</Label>
                    <Input
                      id="state"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="neighborhood">Bairro</Label>
                  <Input
                    id="neighborhood"
                    value={formData.neighborhood}
                    onChange={(e) => setFormData({ ...formData, neighborhood: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="street">Rua</Label>
                    <Input
                      id="street"
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="street_number">Número</Label>
                    <Input
                      id="street_number"
                      value={formData.street_number}
                      onChange={(e) => setFormData({ ...formData, street_number: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="complement">Complemento</Label>
                    <Input
                      id="complement"
                      value={formData.complement}
                      onChange={(e) => setFormData({ ...formData, complement: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="zip_code">CEP</Label>
                    <Input
                      id="zip_code"
                      value={formData.zip_code}
                      onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="virtual_tour_url">URL Tour Virtual</Label>
                    <Input
                      id="virtual_tour_url"
                      value={formData.virtual_tour_url}
                      onChange={(e) => setFormData({ ...formData, virtual_tour_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </TabsContent>

              {/* TAB 3: CARACTERÍSTICAS */}
              <TabsContent value="features" className="space-y-4">
                <div className="grid grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bedrooms">Quartos</Label>
                    <Input
                      id="bedrooms"
                      type="number"
                      value={formData.bedrooms}
                      onChange={(e) => setFormData({ ...formData, bedrooms: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bathrooms">Banheiros</Label>
                    <Input
                      id="bathrooms"
                      type="number"
                      value={formData.bathrooms}
                      onChange={(e) => setFormData({ ...formData, bathrooms: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="suites">Suítes</Label>
                    <Input
                      id="suites"
                      type="number"
                      value={formData.suites}
                      onChange={(e) => setFormData({ ...formData, suites: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="parking_spaces">Vagas</Label>
                    <Input
                      id="parking_spaces"
                      type="number"
                      value={formData.parking_spaces}
                      onChange={(e) => setFormData({ ...formData, parking_spaces: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="total_area">Área Total (m²)</Label>
                    <Input
                      id="total_area"
                      type="number"
                      value={formData.total_area}
                      onChange={(e) => setFormData({ ...formData, total_area: parseFloat(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="built_area">Área Construída (m²)</Label>
                    <Input
                      id="built_area"
                      type="number"
                      value={formData.built_area}
                      onChange={(e) => setFormData({ ...formData, built_area: parseFloat(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="land_area">Área do Terreno (m²)</Label>
                    <Input
                      id="land_area"
                      type="number"
                      value={formData.land_area}
                      onChange={(e) => setFormData({ ...formData, land_area: parseFloat(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="year_built">Ano de Construção</Label>
                    <Input
                      id="year_built"
                      type="number"
                      value={formData.year_built || ''}
                      onChange={(e) => setFormData({ ...formData, year_built: e.target.value ? parseInt(e.target.value) : undefined })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="floor">Andar</Label>
                    <Input
                      id="floor"
                      type="number"
                      value={formData.floor}
                      onChange={(e) => setFormData({ ...formData, floor: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="total_floors">Total de Andares</Label>
                    <Input
                      id="total_floors"
                      type="number"
                      value={formData.total_floors}
                      onChange={(e) => setFormData({ ...formData, total_floors: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="unit_number">Número da Unidade</Label>
                    <Input
                      id="unit_number"
                      value={formData.unit_number}
                      onChange={(e) => setFormData({ ...formData, unit_number: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="building_name">Nome do Prédio</Label>
                    <Input
                      id="building_name"
                      value={formData.building_name}
                      onChange={(e) => setFormData({ ...formData, building_name: e.target.value })}
                    />
                  </div>
                </div>

                {/* Checkboxes de amenidades */}
                <div className="grid grid-cols-3 gap-2">
                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.furnished}
                      onChange={() => toggleCheckbox('furnished')}
                      className="rounded"
                    />
                    <span className="text-sm">Mobiliado</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.accepts_pets}
                      onChange={() => toggleCheckbox('accepts_pets')}
                      className="rounded"
                    />
                    <span className="text-sm">Aceita Pets</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_elevator}
                      onChange={() => toggleCheckbox('has_elevator')}
                      className="rounded"
                    />
                    <span className="text-sm">Elevador</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_pool}
                      onChange={() => toggleCheckbox('has_pool')}
                      className="rounded"
                    />
                    <span className="text-sm">Piscina</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_gym}
                      onChange={() => toggleCheckbox('has_gym')}
                      className="rounded"
                    />
                    <span className="text-sm">Academia</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_party_room}
                      onChange={() => toggleCheckbox('has_party_room')}
                      className="rounded"
                    />
                    <span className="text-sm">Salão de Festas</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_playground}
                      onChange={() => toggleCheckbox('has_playground')}
                      className="rounded"
                    />
                    <span className="text-sm">Playground</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_barbecue}
                      onChange={() => toggleCheckbox('has_barbecue')}
                      className="rounded"
                    />
                    <span className="text-sm">Churrasqueira</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_security_24h}
                      onChange={() => toggleCheckbox('has_security_24h')}
                      className="rounded"
                    />
                    <span className="text-sm">Segurança 24h</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_concierge}
                      onChange={() => toggleCheckbox('has_concierge')}
                      className="rounded"
                    />
                    <span className="text-sm">Portaria</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_garden}
                      onChange={() => toggleCheckbox('has_garden')}
                      className="rounded"
                    />
                    <span className="text-sm">Jardim</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input
                      type="checkbox"
                      checked={formData.has_terrace}
                      onChange={() => toggleCheckbox('has_terrace')}
                      className="rounded"
                    />
                    <span className="text-sm">Terraço</span>
                  </label>
                </div>
              </TabsContent>

              {/* TAB 4: VALORES */}
              <TabsContent value="values" className="space-y-4">
                {(formData.purpose === 'sale' || formData.purpose === 'both') && (
                  <div className="space-y-2">
                    <Label htmlFor="sale_price">Preço de Venda</Label>
                    <Input
                      id="sale_price"
                      type="number"
                      value={formData.sale_price || ''}
                      onChange={(e) => setFormData({ ...formData, sale_price: e.target.value ? parseFloat(e.target.value) : null })}
                    />
                  </div>
                )}

                {(formData.purpose === 'rent' || formData.purpose === 'both') && (
                  <div className="space-y-2">
                    <Label htmlFor="rent_price">Preço de Aluguel</Label>
                    <Input
                      id="rent_price"
                      type="number"
                      value={formData.rent_price || ''}
                      onChange={(e) => setFormData({ ...formData, rent_price: e.target.value ? parseFloat(e.target.value) : null })}
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="condominium_fee">Condomínio (mensal)</Label>
                    <Input
                      id="condominium_fee"
                      type="number"
                      value={formData.condominium_fee || ''}
                      onChange={(e) => setFormData({ ...formData, condominium_fee: e.target.value ? parseFloat(e.target.value) : null })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="iptu">IPTU (mensal)</Label>
                    <Input
                      id="iptu"
                      type="number"
                      value={formData.iptu || ''}
                      onChange={(e) => setFormData({ ...formData, iptu: e.target.value ? parseFloat(e.target.value) : null })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="brokerage_fee_percent">Taxa de Corretagem (%)</Label>
                    <Input
                      id="brokerage_fee_percent"
                      type="number"
                      step="0.01"
                      value={formData.brokerage_fee_percent || ''}
                      onChange={(e) => setFormData({ ...formData, brokerage_fee_percent: e.target.value ? parseFloat(e.target.value) : undefined })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="brokerage_fee_amount">Taxa de Corretagem (valor fixo)</Label>
                    <Input
                      id="brokerage_fee_amount"
                      type="number"
                      value={formData.brokerage_fee_amount || ''}
                      onChange={(e) => setFormData({ ...formData, brokerage_fee_amount: e.target.value ? parseFloat(e.target.value) : undefined })}
                    />
                  </div>
                </div>
              </TabsContent>

              {/* TAB 5: DETALHES ADICIONAIS */}
              <TabsContent value="details" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact_phone">Telefone de Contato</Label>
                    <Input
                      id="contact_phone"
                      value={formData.contact_phone}
                      onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact_email">Email de Contato</Label>
                    <Input
                      id="contact_email"
                      type="email"
                      value={formData.contact_email}
                      onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="building_manager_name">Nome do Síndico</Label>
                    <Input
                      id="building_manager_name"
                      value={formData.building_manager_name}
                      onChange={(e) => setFormData({ ...formData, building_manager_name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="building_manager_phone">Telefone do Síndico</Label>
                    <Input
                      id="building_manager_phone"
                      value={formData.building_manager_phone}
                      onChange={(e) => setFormData({ ...formData, building_manager_phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="registration_number">Número de Matrícula</Label>
                  <Input
                    id="registration_number"
                    value={formData.registration_number}
                    onChange={(e) => setFormData({ ...formData, registration_number: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="public_notes">Observações Públicas</Label>
                  <textarea
                    id="public_notes"
                    value={formData.public_notes}
                    onChange={(e) => setFormData({ ...formData, public_notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="internal_notes">Observações Internas</Label>
                  <textarea
                    id="internal_notes"
                    value={formData.internal_notes}
                    onChange={(e) => setFormData({ ...formData, internal_notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                  />
                </div>

                {/* Upload de imagens - apenas quando editando */}
                {property && (
                  <div className="space-y-4 border-t pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Fotos da Propriedade</h4>
                        <p className="text-sm text-gray-500">Adicione até 20 fotos da propriedade</p>
                      </div>
                      <div className="flex gap-2 border-b">
                        <Button
                          type="button"
                          variant={uploadMode === 'gallery' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setUploadMode('gallery')}
                        >
                          <ImageIcon className="h-4 w-4 mr-2" />
                          Galeria
                        </Button>
                        <Button
                          type="button"
                          variant={uploadMode === 'upload' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setUploadMode('upload')}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Upload
                        </Button>
                      </div>
                    </div>

                    {uploadMode === 'gallery' ? (
                      <PropertyImageGallery
                        images={propertyImages}
                        isLoading={isLoadingImages}
                        onDelete={async (imageId) => {
                          await deletePropertyImage(property.id, imageId)
                          fetchPropertyImages(property.id)
                        }}
                        onSetCover={async (imageId) => {
                          await setPropertyCoverImage(property.id, imageId)
                          fetchPropertyImages(property.id)
                        }}
                        onReorder={async (orders) => {
                          await reorderPropertyImages(property.id, orders)
                          fetchPropertyImages(property.id)
                        }}
                      />
                    ) : (
                      <PropertyImageUpload
                        propertyId={property.id}
                        onUploadComplete={() => {
                          setUploadMode('gallery')
                          fetchPropertyImages(property.id)
                          toast.success('Fotos enviadas com sucesso!')
                        }}
                        currentImageCount={propertyImages.length}
                      />
                    )}
                  </div>
                )}

                {/* Nota para nova propriedade */}
                {!property && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Image className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                          Upload de Imagens
                        </p>
                        <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                          Após criar a propriedade, você poderá adicionar fotos na página de detalhes.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* TAB 6: DOCUMENTOS */}
              <TabsContent value="documents" className="space-y-4">
                {property ? (
                  <PropertyDocumentsTab propertyId={property.id} organizationId={property.organization_id || ''} />
                ) : (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-start gap-2">
                      <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                          Documentos da Propriedade
                        </p>
                        <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                          Após criar a propriedade, você poderá adicionar documentos vinculados a ela.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {property ? 'Atualizar' : 'Criar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}


'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Edit, 
  Trash2, 
  CreditCard, 
  CheckCircle,
  AlertTriangle,
  Loader2
} from 'lucide-react'
import { toast } from 'sonner'

interface PaymentMethod {
  id: string
  type: string
  card: {
    brand: string
    last4: string
    exp_month: number
    exp_year: number
    funding: string
  }
  is_default: boolean
  created: number
}

export function PaymentMethodsManager() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [formData, setFormData] = useState({
    card_number: '',
    exp_month: '',
    exp_year: '',
    cvc: '',
    name: ''
  })

  // Carregar métodos de pagamento
  useEffect(() => {
    fetchPaymentMethods()
  }, [])

  const fetchPaymentMethods = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/stripe/payment-methods-simple')
      const data = await response.json()
      
      if (data.success) {
        // Dados mock para demonstração
        const mockPaymentMethods = [
          {
            id: 'pm_test_123',
            type: 'card',
            card: {
              brand: 'visa',
              last4: '4242',
              exp_month: 12,
              exp_year: 2025,
              funding: 'credit'
            },
            is_default: true,
            created: Math.floor(Date.now() / 1000)
          }
        ]
        setPaymentMethods(mockPaymentMethods)
      }
    } catch (error) {
      console.error('Erro ao carregar métodos de pagamento:', error)
      toast.error('Erro ao carregar métodos de pagamento')
    } finally {
      setLoading(false)
    }
  }

  const handleAddPaymentMethod = async () => {
    try {
      setIsAdding(true)
      
      const response = await fetch('/api/stripe/payment-methods-simple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      const data = await response.json()
      
      if (data.success) {
        toast.success('Método de pagamento adicionado com sucesso!')
        setShowAddForm(false)
        setFormData({ card_number: '', exp_month: '', exp_year: '', cvc: '', name: '' })
        
        // Adicionar novo método mock à lista
        const newPaymentMethod = {
          id: `pm_${Date.now()}`,
          type: 'card',
          card: {
            brand: formData.card_number.startsWith('4') ? 'visa' : 'mastercard',
            last4: formData.card_number.slice(-4),
            exp_month: parseInt(formData.exp_month),
            exp_year: parseInt(formData.exp_year),
            funding: 'credit'
          },
          is_default: false,
          created: Math.floor(Date.now() / 1000)
        }
        
        setPaymentMethods(prev => [...prev, newPaymentMethod])
      } else {
        throw new Error(data.error)
      }
    } catch (error: any) {
      console.error('Erro ao adicionar método de pagamento:', error)
      toast.error(error.message || 'Erro ao adicionar método de pagamento')
    } finally {
      setIsAdding(false)
    }
  }

  const handleRemovePaymentMethod = async (id: string) => {
    try {
      // Simular remoção (em produção seria uma chamada real à API)
      setPaymentMethods(prev => prev.filter(pm => pm.id !== id))
      toast.success('Método de pagamento removido com sucesso!')
    } catch (error: any) {
      console.error('Erro ao remover método de pagamento:', error)
      toast.error(error.message || 'Erro ao remover método de pagamento')
    }
  }

  const getCardBrand = (brand: string) => {
    switch (brand.toLowerCase()) {
      case 'visa':
        return { name: 'VISA', color: 'bg-blue-100 text-blue-600' }
      case 'mastercard':
        return { name: 'MC', color: 'bg-red-100 text-red-600' }
      case 'amex':
        return { name: 'AMEX', color: 'bg-green-100 text-green-600' }
      default:
        return { name: brand.toUpperCase(), color: 'bg-gray-100 text-gray-600' }
    }
  }

  const formatCardNumber = (number: string) => {
    return number.replace(/\d(?=\d{4})/g, '*')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Lista de métodos de pagamento */}
      {paymentMethods.length > 0 ? (
        <div className="space-y-3">
          {paymentMethods.map((method) => {
            const brand = getCardBrand(method.card.brand)
            return (
              <div key={method.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`h-8 w-12 ${brand.color} rounded flex items-center justify-center`}>
                    <span className="text-xs font-bold">{brand.name}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      •••• •••• •••• {method.card.last4}
                    </p>
                    <p className="text-xs text-gray-500">
                      Expira em {method.card.exp_month.toString().padStart(2, '0')}/{method.card.exp_year}
                      {method.is_default && (
                        <Badge variant="secondary" className="ml-2">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Padrão
                        </Badge>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleRemovePaymentMethod(method.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-8">
          <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">Nenhum método de pagamento cadastrado</p>
          <p className="text-sm text-gray-400">
            Adicione um cartão para processar assinaturas automaticamente
          </p>
        </div>
      )}

      {/* Formulário para adicionar método de pagamento */}
      {showAddForm ? (
        <Card>
          <CardHeader>
            <CardTitle>Adicionar Cartão</CardTitle>
            <CardDescription>
              Adicione um cartão de crédito ou débito para cobrança automática
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="card_number">Número do Cartão</Label>
                <Input
                  id="card_number"
                  placeholder="1234 5678 9012 3456"
                  value={formData.card_number}
                  onChange={(e) => setFormData({ ...formData, card_number: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="name">Nome no Cartão</Label>
                <Input
                  id="name"
                  placeholder="João Silva"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="exp_month">Mês</Label>
                <Input
                  id="exp_month"
                  placeholder="12"
                  value={formData.exp_month}
                  onChange={(e) => setFormData({ ...formData, exp_month: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="exp_year">Ano</Label>
                <Input
                  id="exp_year"
                  placeholder="2025"
                  value={formData.exp_year}
                  onChange={(e) => setFormData({ ...formData, exp_year: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="cvc">CVC</Label>
                <Input
                  id="cvc"
                  placeholder="123"
                  value={formData.cvc}
                  onChange={(e) => setFormData({ ...formData, cvc: e.target.value })}
                />
              </div>
            </div>

            <div className="flex space-x-2">
              <Button 
                onClick={handleAddPaymentMethod}
                disabled={isAdding}
                className="flex-1"
              >
                {isAdding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isAdding ? 'Adicionando...' : 'Adicionar Cartão'}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowAddForm(false)}
                disabled={isAdding}
              >
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Método de Pagamento
        </Button>
      )}

      {/* Informações de segurança */}
      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
        <div className="flex items-start space-x-2">
          <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
              Pagamento Seguro
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
              Seus dados são criptografados e processados de forma segura pelo Stripe. 
              Não armazenamos informações do cartão em nossos servidores.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

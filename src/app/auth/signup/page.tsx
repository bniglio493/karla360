'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/hooks/use-auth'
import { toast } from 'react-hot-toast'
import { Eye, EyeOff, Loader2, CheckCircle, Crown, Building, User } from 'lucide-react'
import SocialLogin from '@/components/auth/SocialLogin'

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    company: '',
    phone: '',
    subscriptionType: 'CORRETOR' as 'BROKER' | 'IMOBILIARIA' | 'CORRETOR',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const { signUp } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const plan = searchParams.get('plan') || 'starter'

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubscriptionTypeChange = (type: 'BROKER' | 'IMOBILIARIA' | 'CORRETOR') => {
    setFormData(prev => ({ ...prev, subscriptionType: type }))
  }

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      toast.error('Nome completo é obrigatório')
      return false
    }
    if (!formData.email.trim()) {
      toast.error('Email é obrigatório')
      return false
    }
    if (formData.password.length < 6) {
      toast.error('Senha deve ter pelo menos 6 caracteres')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Senhas não coincidem')
      return false
    }
    if (!agreedToTerms) {
      toast.error('Você deve aceitar os termos de uso')
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsLoading(true)

    try {
      const { data, error } = await signUp(formData.email, formData.password, formData.fullName)
      
      if (error) {
        toast.error(error.message)
      } else {
        // Para Supabase local, o usuário é automaticamente logado
        if (data.user) {
          // Atualizar o usuário com o tipo de assinatura selecionado
          await updateUserSubscriptionType(data.user.id, formData.subscriptionType)
          
          toast.success('Conta criada com sucesso! Redirecionando...')
          
          // Redirecionar para o dashboard correto baseado no tipo de assinatura
          const dashboardPath = getDashboardPath(formData.subscriptionType as 'BROKER' | 'IMOBILIARIA' | 'CORRETOR')
          setTimeout(() => {
            window.location.href = dashboardPath
          }, 1500)
        } else {
          toast.success('Conta criada com sucesso! Verifique seu email para confirmar.')
          router.push('/auth/signin?message=check-email')
        }
      }
    } catch (error) {
      console.error('Erro ao criar conta:', error)
      toast.error('Erro ao criar conta. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const updateUserSubscriptionType = async (userId: string, subscriptionType: string) => {
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      
      if (!supabase) {
        console.warn('Supabase client não disponível')
        return
      }
      
      // Buscar o ID do tipo de assinatura
      const { data: subscriptionTypeData, error: subscriptionError } = await supabase
        .from('subscription_types')
        .select('id')
        .eq('type', subscriptionType as 'BROKER' | 'IMOBILIARIA' | 'CORRETOR')
        .single()

      console.log('Subscription type data:', { subscriptionTypeData, subscriptionError, subscriptionType })

      if (subscriptionError) {
        console.warn('Erro ao buscar tipo de assinatura:', subscriptionError)
        return // Continua sem quebrar
      }

      if (subscriptionTypeData) {
        // Atualizar usuário na tabela users com o tipo de assinatura
        // O usuário já foi criado automaticamente pelo trigger
        const { error: updateError } = await supabase
          .from('users')
          .update({
            subscription_type_id: subscriptionTypeData.id,
            subscription_status: 'ACTIVE',
          })
          .eq('id', userId)
        
        if (updateError) {
          console.warn('Erro ao atualizar usuário:', updateError)
        }

        // Criar organização para o usuário
        const orgSlug = `org-${userId.substring(0, 8)}-${Date.now()}`
        const { data: newOrg, error: orgError } = await supabase
          .from('organizations')
          .insert({
            name: formData.company || `Organização de ${formData.fullName}`,
            slug: orgSlug,
            created_by: userId,
            updated_by: userId,
          })
          .select('id, name')
          .single()

        if (orgError && !orgError.message.includes('duplicate key')) {
          console.warn('Erro ao criar organização:', orgError)
        } else if (newOrg) {
          console.log('✅ Organização criada com sucesso!', newOrg.id)
          
          // ✅ CRÍTICO: Criar membership vinculando usuário à organização
          const { error: membershipError } = await supabase
            .from('memberships')
            .insert({
              user_id: userId,
              organization_id: newOrg.id,
              role: 'OWNER',
              is_active: true,
              created_by: userId,
              updated_by: userId
            })

          if (membershipError) {
            console.warn('Erro ao criar membership:', membershipError)
          } else {
            console.log('✅ Membership criado com sucesso!')
          }

          // ✅ CRÍTICO: Atualizar primary_organization_id do usuário
          const { error: updateOrgIdError } = await supabase
            .from('users')
            .update({ primary_organization_id: newOrg.id })
            .eq('id', userId)

          if (updateOrgIdError) {
            console.warn('Erro ao atualizar primary_organization_id:', updateOrgIdError)
          } else {
            console.log('✅ primary_organization_id atualizado com sucesso!')
          }
        }
      }
    } catch (error) {
      console.warn('Erro geral ao atualizar tipo de assinatura:', error)
      // NÃO joga erro - continua o fluxo
    }
  }

  const getDashboardPath = (subscriptionType: string) => {
    switch (subscriptionType) {
      case 'BROKER':
        return '/dashboard/broker'
      case 'IMOBILIARIA':
        return '/dashboard/imobiliaria'
      case 'CORRETOR':
        return '/dashboard/corretor'
      default:
        return '/dashboard'
    }
  }

  const getPlanInfo = (subscriptionType: string) => {
    switch (subscriptionType) {
      case 'BROKER':
        return {
          name: 'Broker Premium',
          price: '€ 3.997',
          period: '/mês',
          description: 'Para brokers que gerenciam múltiplas imobiliárias na Europa',
          features: [
            'Até 1.000 usuários',
            '100.000 mensagens/mês',
            '1.000.000 tokens IA/mês',
            'Gestão de múltiplas imobiliárias',
            'Relatórios consolidados',
            'Console de proprietário',
            'Suporte dedicado em português',
            'Conformidade GDPR'
          ],
          color: 'yellow',
          icon: Crown
        }
      case 'IMOBILIARIA':
        return {
          name: 'Imobiliária',
          price: '€ 997',
          period: '/mês',
          description: 'Para imobiliárias europeias com grupos de liderança',
          features: [
            'Até 25 usuários',
            '10.000 mensagens/mês',
            '100.000 tokens IA/mês',
            'Grupos de liderança',
            'Gestão de usuários',
            'Todos os canais',
            'CRM completo',
            'Conformidade GDPR'
          ],
          color: 'blue',
          icon: Building
        }
      case 'CORRETOR':
      default:
        return {
          name: 'Corretor Independente',
          price: '€ 67',
          period: '/mês',
          description: 'Perfeito para corretores individuais na Europa',
          features: [
            '1 usuário',
            '1.000 mensagens/mês',
            '10.000 tokens IA/mês',
            'WhatsApp Cloud',
            'CRM básico',
            'Analytics básico',
            'Suporte em português',
            'Conformidade GDPR'
          ],
          color: 'green',
          icon: User
        }
    }
  }

  const selectedPlan = getPlanInfo(formData.subscriptionType)

  return (
    <div className="h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 overflow-hidden">
      <div className="h-full flex items-center justify-center px-4 sm:px-6 lg:px-8 py-4">
        <div className="w-full max-w-7xl grid lg:grid-cols-2 gap-4 lg:gap-6 h-full">
          {/* Left Side - Form */}
          <div className="flex items-center justify-center overflow-hidden">
            <div className="w-full max-w-2xl space-y-4">
              {/* Logo */}
              <div className="text-center">
                <Link href="/" className="flex items-center justify-center space-x-2 mb-2">
                  <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground font-bold text-lg">F</span>
                  </div>
                  <span className="text-xl font-bold gradient-text">Karla360</span>
                </Link>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Crie sua conta
                </h2>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  Comece seu teste grátis de 14 dias
                </p>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Cadastro</CardTitle>
                  <CardDescription className="text-xs">
                    Preencha os dados abaixo para criar sua conta
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <form onSubmit={handleSubmit} className="space-y-3">
                    {/* Seleção de Tipo de Assinatura */}
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Tipo de Assinatura</Label>
                      <div className="grid grid-cols-1 gap-2">
                        {/* Corretor */}
                        <div 
                          className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            formData.subscriptionType === 'CORRETOR' 
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                              : 'border-gray-200 hover:border-green-300'
                          }`}
                          onClick={() => handleSubscriptionTypeChange('CORRETOR')}
                        >
                          <div className="flex items-center space-x-2">
                            <div className={`p-1.5 rounded-full ${
                              formData.subscriptionType === 'CORRETOR' 
                                ? 'bg-green-500 text-white' 
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              <User className="h-3 w-3" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-medium text-xs text-gray-900 dark:text-white">Corretor Independente</h3>
                              <p className="text-xs text-gray-600 dark:text-gray-400">Para corretores individuais na Europa</p>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-bold text-green-600">€ 67</div>
                              <div className="text-xs text-gray-500">/mês</div>
                            </div>
                          </div>
                        </div>

                        {/* Imobiliária */}
                        <div 
                          className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            formData.subscriptionType === 'IMOBILIARIA' 
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                          onClick={() => handleSubscriptionTypeChange('IMOBILIARIA')}
                        >
                          <div className="flex items-center space-x-2">
                            <div className={`p-1.5 rounded-full ${
                              formData.subscriptionType === 'IMOBILIARIA' 
                                ? 'bg-blue-500 text-white' 
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              <Building className="h-3 w-3" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-medium text-xs text-gray-900 dark:text-white">Imobiliária</h3>
                              <p className="text-xs text-gray-600 dark:text-gray-400">Para imobiliárias europeias com grupos</p>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-bold text-blue-600">€ 997</div>
                              <div className="text-xs text-gray-500">/mês</div>
                            </div>
                          </div>
                        </div>

                        {/* Broker */}
                        <div 
                          className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            formData.subscriptionType === 'BROKER' 
                              ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' 
                              : 'border-gray-200 hover:border-yellow-300'
                          }`}
                          onClick={() => handleSubscriptionTypeChange('BROKER')}
                        >
                          <div className="flex items-center space-x-2">
                            <div className={`p-1.5 rounded-full ${
                              formData.subscriptionType === 'BROKER' 
                                ? 'bg-yellow-500 text-white' 
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              <Crown className="h-3 w-3" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-medium text-xs text-gray-900 dark:text-white">Broker Premium</h3>
                              <p className="text-xs text-gray-600 dark:text-gray-400">Para brokers europeus com múltiplas imobiliárias</p>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-bold text-yellow-600">€ 3.997</div>
                              <div className="text-xs text-gray-500">/mês</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="fullName" className="text-xs">Nome Completo</Label>
                        <Input
                          id="fullName"
                          name="fullName"
                          type="text"
                          placeholder="Seu nome completo"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          required
                          disabled={isLoading}
                          className="h-8 text-sm"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="email" className="text-xs">Email</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          placeholder="seu@email.com"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                          disabled={isLoading}
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="company" className="text-xs">Empresa/Imobiliária (Opcional)</Label>
                        <Input
                          id="company"
                          name="company"
                          type="text"
                          placeholder="Nome da sua empresa"
                          value={formData.company}
                          onChange={handleInputChange}
                          disabled={isLoading}
                          className="h-8 text-sm"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="phone" className="text-xs">Telefone (Opcional)</Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          placeholder="(11) 99999-9999"
                          value={formData.phone}
                          onChange={handleInputChange}
                          disabled={isLoading}
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="password" className="text-xs">Senha</Label>
                        <div className="relative">
                          <Input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Mínimo 6 caracteres"
                            value={formData.password}
                            onChange={handleInputChange}
                            required
                            disabled={isLoading}
                            className="h-8 pr-8 text-sm"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-8 px-1 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                            disabled={isLoading}
                          >
                            {showPassword ? (
                              <EyeOff className="h-3 w-3" />
                            ) : (
                              <Eye className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="confirmPassword" className="text-xs">Confirmar Senha</Label>
                        <div className="relative">
                          <Input
                            id="confirmPassword"
                            name="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            placeholder="Digite a senha novamente"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            required
                            disabled={isLoading}
                            className="h-8 pr-8 text-sm"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-8 px-1 hover:bg-transparent"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            disabled={isLoading}
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-3 w-3" />
                            ) : (
                              <Eye className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start space-x-2">
                      <input
                        id="terms"
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="h-3 w-3 text-primary focus:ring-primary border-gray-300 rounded mt-0.5"
                        required
                      />
                      <Label htmlFor="terms" className="text-xs leading-tight">
                        Eu aceito os{' '}
                        <Link href="/terms" className="text-primary hover:underline">
                          Termos de Uso
                        </Link>{' '}
                        e{' '}
                        <Link href="/privacy" className="text-primary hover:underline">
                          Política de Privacidade
                        </Link>
                      </Label>
                    </div>

                    <Button type="submit" className="w-full h-9 text-sm" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                          Criando conta...
                        </>
                      ) : (
                        'Criar conta grátis'
                      )}
                    </Button>
                  </form>

                  <div className="mt-2">
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300" />
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="px-2 bg-white dark:bg-gray-900 text-gray-500">
                          Ou continue com
                        </span>
                      </div>
                    </div>

                    <SocialLogin 
                      onSuccess={() => {
                        toast.success('Cadastro social realizado com sucesso!')
                      }}
                      onError={(error) => {
                        toast.error(`Erro no cadastro social: ${error}`)
                      }}
                      className="mt-2"
                    />
                  </div>

                  <p className="mt-2 text-center text-xs text-gray-600 dark:text-gray-400">
                    Já tem uma conta?{' '}
                    <Link href="/auth/signin" className="text-primary hover:underline">
                      Faça login
                    </Link>
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Side - Plan Info */}
          <div className="flex items-center justify-center overflow-hidden">
            <Card className="w-full max-w-sm">
              <CardHeader className="text-center pb-2">
                <div className={`mx-auto mb-2 h-12 w-12 rounded-full flex items-center justify-center ${
                  selectedPlan.color === 'yellow' ? 'bg-yellow-100 dark:bg-yellow-900/20' :
                  selectedPlan.color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/20' :
                  'bg-green-100 dark:bg-green-900/20'
                }`}>
                  <selectedPlan.icon className={`h-6 w-6 ${
                    selectedPlan.color === 'yellow' ? 'text-yellow-600' :
                    selectedPlan.color === 'blue' ? 'text-blue-600' :
                    'text-green-600'
                  }`} />
                </div>
                <CardTitle className="text-lg">{selectedPlan.name}</CardTitle>
                <CardDescription className="text-xs">
                  {selectedPlan.description}
                </CardDescription>
                <div className={`text-2xl font-bold ${
                  selectedPlan.color === 'yellow' ? 'text-yellow-600' :
                  selectedPlan.color === 'blue' ? 'text-blue-600' :
                  'text-green-600'
                }`}>
                  {selectedPlan.price}
                  <span className="text-sm text-gray-500 font-normal">
                    {selectedPlan.period}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2">
                  {selectedPlan.features.map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                      <span className="text-xs text-gray-600 dark:text-gray-300">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    <span className="text-xs font-medium text-green-800 dark:text-green-200">
                      Teste grátis de 14 dias
                    </span>
                  </div>
                  <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                    Sem cartão de crédito necessário
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}


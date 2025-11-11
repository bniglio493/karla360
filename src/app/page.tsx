"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  CheckCircle, 
  MessageSquare, 
  BarChart3, 
  Zap, 
  Users, 
  Shield, 
  Globe,
  Star,
  TrendingUp,
  Clock,
  Award,
  Target,
  ArrowRight,
  Play,
  ChevronDown,
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  Quote,
  CheckCircle2,
  X,
  Menu
} from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export default function MarketingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="border-b bg-white/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">F</span>
              </div>
              <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Karla360
              </span>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              <Link href="#features" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                Recursos
              </Link>
              <Link href="#testimonials" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                Depoimentos
              </Link>
              <Link href="#pricing" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                Preços
              </Link>
              <Link href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                Contato
              </Link>
            </nav>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" asChild className="hidden sm:flex">
                <Link href="/auth/signin">Entrar</Link>
              </Button>
              <Button asChild className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg">
                <Link href="/auth/signup">Teste Grátis 14 Dias</Link>
              </Button>
              
              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t pt-4">
              <nav className="flex flex-col space-y-4">
                <Link href="#features" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                  Recursos
                </Link>
                <Link href="#testimonials" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                  Depoimentos
                </Link>
                <Link href="#pricing" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                  Preços
                </Link>
                <Link href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
                  Contato
                </Link>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto text-center relative z-10">
          <div className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 mb-8 shadow-lg border">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold">A</div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold">B</div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold">C</div>
            </div>
            <span className="text-sm text-gray-600 font-medium">+2.847 corretores já aumentaram suas vendas</span>
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
            Aumente Suas Vendas
            <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              em 35% com IA
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
            A única plataforma europeia que <strong className="text-blue-600">qualifica leads automaticamente</strong>, 
            responde mensagens com <strong className="text-purple-600">IA inteligente</strong> e 
            <strong className="text-pink-600"> converte 3x mais</strong> que métodos tradicionais
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-3 bg-white/60 backdrop-blur-sm rounded-xl p-4 shadow-lg">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold text-gray-900">+35%</div>
                <div className="text-sm text-gray-600">Conversão</div>
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-3 bg-white/60 backdrop-blur-sm rounded-xl p-4 shadow-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold text-gray-900">24/7</div>
                <div className="text-sm text-gray-600">Atendimento</div>
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-3 bg-white/60 backdrop-blur-sm rounded-xl p-4 shadow-lg">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Zap className="h-6 w-6 text-purple-600" />
              </div>
              <div className="text-left">
                <div className="text-2xl font-bold text-gray-900">5min</div>
                <div className="text-sm text-gray-600">Setup</div>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button asChild size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg px-8 py-4 shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-200">
              <Link href="/auth/signup">
                🚀 Começar Teste Grátis Agora
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            
            <Button asChild variant="outline" size="lg" className="border-2 border-gray-300 hover:border-blue-600 text-gray-700 hover:text-blue-600 text-lg px-8 py-4 bg-white/80 backdrop-blur-sm">
              <Link href="#demo">
                <Play className="mr-2 h-5 w-5" />
                Ver Demo (2min)
              </Link>
            </Button>
          </div>
          
          <div className="space-y-4">
            <p className="text-sm text-gray-500 flex items-center justify-center space-x-4">
              <span className="flex items-center">
                <CheckCircle2 className="h-4 w-4 text-green-500 mr-1" />
                Sem cartão de crédito
              </span>
              <span className="flex items-center">
                <CheckCircle2 className="h-4 w-4 text-green-500 mr-1" />
                Teste de 14 dias grátis
              </span>
              <span className="flex items-center">
                <CheckCircle2 className="h-4 w-4 text-green-500 mr-1" />
                Suporte em português
              </span>
            </p>
            
            <div className="inline-flex items-center space-x-2 bg-red-50 border border-red-200 rounded-full px-4 py-2">
              <Clock className="h-4 w-4 text-red-500" />
              <span className="text-sm text-red-600 font-medium">
                ⚡ Oferta especial termina em: <strong>2 dias, 14 horas</strong>
              </span>
            </div>
          </div>
          
          <div className="mt-16 animate-bounce">
            <ChevronDown className="h-8 w-8 text-gray-400 mx-auto" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-blue-100 text-blue-800 hover:bg-blue-100">
              <Zap className="h-4 w-4 mr-1" />
              Tecnologia de Ponta
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Por Que Nossos Clientes Vendem
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                3x Mais?
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Descubra as funcionalidades exclusivas que fazem a diferença entre vendedores comuns e 
              <strong className="text-blue-600"> campeões de vendas</strong>
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="group hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-blue-50 to-blue-100">
              <CardHeader className="pb-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">
                  IA Qualifica Leads Automaticamente
                </CardTitle>
                <CardDescription className="text-sm text-gray-600">
                  <strong className="text-blue-600">+40% mais leads qualificados</strong> em tempo real
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Score de 0-100</span>
                    <Badge className="bg-green-100 text-green-800">Automático</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Análise de sentimento</span>
                    <Badge className="bg-blue-100 text-blue-800">IA Avançada</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Próximas ações</span>
                    <Badge className="bg-purple-100 text-purple-800">Sugeridas</Badge>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800 font-medium">
                    💡 <strong>Resultado:</strong> Foque apenas nos leads quentes e aumente sua conversão
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-green-50 to-emerald-100">
              <CardHeader className="pb-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <MessageSquare className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">
                  Atendimento 24/7 com IA
                </CardTitle>
                <CardDescription className="text-sm text-gray-600">
                  <strong className="text-green-600">+300% mais respostas</strong> em todos os canais
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">WhatsApp</span>
                    <Badge className="bg-green-100 text-green-800">Integrado</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Email</span>
                    <Badge className="bg-blue-100 text-blue-800">Automático</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Chat</span>
                    <Badge className="bg-purple-100 text-purple-800">IA Avançada</Badge>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-800 font-medium">
                    💡 <strong>Resultado:</strong> Nunca perca uma oportunidade, mesmo dormindo
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-purple-50 to-pink-100">
              <CardHeader className="pb-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">
                  Analytics Avançado
                </CardTitle>
                <CardDescription className="text-sm text-gray-600">
                  <strong className="text-purple-600">ROI 3x maior</strong> com dados em tempo real
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Conversões</span>
                    <Badge className="bg-green-100 text-green-800">Tempo Real</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">ROI</span>
                    <Badge className="bg-blue-100 text-blue-800">+300%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Relatórios</span>
                    <Badge className="bg-purple-100 text-purple-800">Automáticos</Badge>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-800 font-medium">
                    💡 <strong>Resultado:</strong> Tome decisões baseadas em dados, não em suposições
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Pronto para Aumentar Suas Vendas?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Junte-se a mais de 2.847 corretores que já transformaram seus negócios com o Karla360
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button asChild size="lg" className="bg-white text-blue-600 hover:bg-gray-100 text-xl px-12 py-6 shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-200 font-bold">
              <Link href="/auth/signup">
                🚀 COMEÇAR TESTE GRÁTIS AGORA
                <ArrowRight className="ml-3 h-6 w-6" />
              </Link>
            </Button>
            
            <Button asChild variant="outline" size="lg" className="border-2 border-white text-white hover:bg-white hover:text-blue-600 text-xl px-12 py-6 bg-transparent backdrop-blur-sm font-bold">
              <Link href="#contact">
                <Phone className="mr-3 h-6 w-6" />
                Falar com Especialista
              </Link>
            </Button>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-3">
              <CheckCircle2 className="h-6 w-6 text-green-300" />
              <span className="text-lg">14 dias grátis</span>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <CheckCircle2 className="h-6 w-6 text-green-300" />
              <span className="text-lg">Sem cartão de crédito</span>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <CheckCircle2 className="h-6 w-6 text-green-300" />
              <span className="text-lg">Garantia de 30 dias</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
                  <span className="text-white font-bold text-xl">F</span>
                </div>
                <span className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Karla360
                </span>
              </div>
              <p className="text-gray-400 mb-6 max-w-sm">
                A plataforma imobiliária mais avançada da Europa. Aumente suas vendas em 35% com IA inteligente.
              </p>
            </div>
            
            <div>
              <h3 className="font-bold text-lg mb-6">Produto</h3>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="#features" className="hover:text-white transition-colors">Recursos</Link></li>
                <li><Link href="#pricing" className="hover:text-white transition-colors">Preços</Link></li>
                <li><Link href="#contact" className="hover:text-white transition-colors">Contato</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-lg mb-6">Empresa</h3>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="#" className="hover:text-white transition-colors">Sobre Nós</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Carreiras</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-lg mb-6">Suporte</h3>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="#" className="hover:text-white transition-colors">Central de Ajuda</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Documentação</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Status</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-gray-400 text-sm">© 2024 Karla360. Todos os direitos reservados.</p>
              <div className="flex space-x-6 mt-4 md:mt-0">
                <Link href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Política de Privacidade</Link>
                <Link href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Termos de Serviço</Link>
                <Link href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Cookies</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

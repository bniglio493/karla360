'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  UserCheck, 
  Building, 
  Users, 
  Loader2,
  ArrowRight,
  MessageSquare,
  BarChart3
} from 'lucide-react';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [userType, setUserType] = useState<string>('corretor');
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      try {
        if (!supabase) return;
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session?.user) {
          router.push('/auth/signin');
          return;
        }

        setUser(session.user);
        
        // Verificar se é usuário admin primeiro
        const adminEmails = [
          'admin@fokus360.com', 
          'bruno@fokus360.com', 
          'dev@fokus360.com',
          'bruno.niglio@gmail.com',
          'admin@fokus360.pt'
        ];
        
        const email = session.user.email?.toLowerCase() || '';
        
        // Se for admin, redirecionar direto para o painel admin
        if (adminEmails.includes(email)) {
          router.push('/admin');
          return;
        }
        
        // Determinar tipo de usuário baseado no banco de dados
        try {
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('subscription_type_id')
            .eq('id', session.user.id)
            .single()

          if (userData?.subscription_type_id) {
            const { data: subTypeData, error: subTypeError } = await supabase
              .from('subscription_types')
              .select('type')
              .eq('id', userData.subscription_type_id)
              .single()

            if (subTypeData?.type) {
              switch (subTypeData.type) {
                case 'BROKER':
                  setUserType('broker');
                  break;
                case 'IMOBILIARIA':
                  setUserType('imobiliaria');
                  break;
                case 'CORRETOR':
                  setUserType('corretor');
                  break;
                default:
                  setUserType('corretor');
              }
            } else {
              setUserType('corretor'); // padrão
            }
          } else {
            setUserType('corretor'); // padrão
          }
        } catch (error) {
          console.error('Erro ao buscar tipo de usuário:', error);
          setUserType('corretor'); // padrão
        }
      } catch (error) {
        console.error('Error getting user:', error);
        router.push('/auth/signin');
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, [router, supabase]);

  const getDashboardInfo = (type: string) => {
    const dashboards = {
      corretor: {
        title: 'Dashboard Corretor',
        description: 'Foque nas suas vendas e relacionamento com clientes',
        icon: UserCheck,
        color: 'green',
        path: '/dashboard/corretor',
        features: ['Gestão de Leads', 'CRM Personalizado', 'Analytics de Vendas', 'Chat IA']
      },
      imobiliaria: {
        title: 'Dashboard Imobiliária',
        description: 'Gerencie sua imobiliária e equipe de corretores',
        icon: Building,
        color: 'blue',
        path: '/dashboard/imobiliaria',
        features: ['Gestão de Imóveis', 'Equipe de Corretores', 'Relatórios Gerenciais', 'Chat IA']
      },
      broker: {
        title: 'Dashboard Broker',
        description: 'Conecte-se e gerencie sua rede de relacionamentos',
        icon: Users,
        color: 'purple',
        path: '/dashboard/broker',
        features: ['Networking', 'Gestão de Contatos', 'Oportunidades', 'Chat IA']
      }
    };
    
    return dashboards[type as keyof typeof dashboards] || dashboards.corretor;
  };

  const handleRedirect = () => {
    const info = getDashboardInfo(userType);
    router.push(info.path);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span>Carregando dashboard...</span>
        </div>
      </div>
    );
  }

  const info = getDashboardInfo(userType);
  const IconComponent = info.icon;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6 max-w-6xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Bem-vindo ao Karla360
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Seu sistema completo para gestão imobiliária
          </p>
          <Badge variant="outline" className="text-lg px-4 py-2">
            {user?.email}
          </Badge>
        </div>

        {/* Dashboard Selection */}
        <div className="max-w-4xl mx-auto">
          <Card className="mb-8">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl flex items-center justify-center space-x-3">
                <IconComponent className={`h-8 w-8 text-${info.color}-600`} />
                <span>{info.title}</span>
              </CardTitle>
              <p className="text-gray-600">{info.description}</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {info.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className={`h-2 w-2 bg-${info.color}-500 rounded-full`}></div>
                    <span className="text-sm text-gray-600">{feature}</span>
                  </div>
                ))}
              </div>
              
              <div className="text-center">
                <Button 
                  onClick={handleRedirect}
                  className={`bg-${info.color}-600 hover:bg-${info.color}-700 text-white px-8 py-3 text-lg`}
                >
                  Acessar Dashboard
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/admin/support')}>
              <CardContent className="p-6 text-center">
                <MessageSquare className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Suporte IA</h3>
                <p className="text-sm text-gray-600">Chatbot de suporte 24/7</p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/admin/support')}>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Painel Admin</h3>
                <p className="text-sm text-gray-600">Gerencie tickets e configurações</p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push('/admin/support/knowledge-base')}>
              <CardContent className="p-6 text-center">
                <MessageSquare className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Base de Conhecimento</h3>
                <p className="text-sm text-gray-600">Gerencie artigos e informações</p>
              </CardContent>
            </Card>
          </div>

          {/* Info Card */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">💡</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">
                    Sistema de Suporte IA Disponível
                  </h3>
                  <p className="text-blue-700 mb-4">
                    O assistente IA está sempre disponível para ajudar com dúvidas sobre o sistema, 
                    problemas técnicos e orientações. Clique no ícone de chat no canto inferior direito!
                  </p>
                  <div className="flex space-x-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => router.push('/admin/support')}
                    >
                      Acessar Suporte
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => router.push('/admin/support')}
                    >
                      Gerenciar Suporte
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
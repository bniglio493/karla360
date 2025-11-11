import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, AlertTriangle, Home, ArrowLeft } from 'lucide-react'

export default function AdminAccessDeniedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-100">
      <Card className="w-96 shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <Shield className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl text-red-900">Acesso Negado</CardTitle>
          <CardDescription className="text-red-700">
            Você não tem permissão para acessar o painel administrativo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-md bg-red-50 p-4 border border-red-200">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
              <div className="text-sm text-red-800">
                <strong>Acesso Restrito</strong>
                <p className="mt-1">
                  Este painel é exclusivo para administradores do sistema Karla360.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-900">Emails autorizados:</h3>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• admin@karla360.com</li>
              <li>• bruno@karla360.com</li>
              <li>• dev@karla360.com</li>
              <li>• bruno.niglio@gmail.com</li>
              <li>• admin@karla360.pt</li>
            </ul>
          </div>
          
          <div className="flex flex-col space-y-2">
            <Button asChild className="w-full bg-blue-600 hover:bg-blue-700">
              <Link href="/admin/login">
                <Shield className="h-4 w-4 mr-2" />
                Tentar Login Admin
              </Link>
            </Button>
            <Button variant="outline" asChild className="w-full">
              <Link href="/dashboard">
                <Home className="h-4 w-4 mr-2" />
                Dashboard Principal
              </Link>
            </Button>
            <Button variant="ghost" asChild className="w-full">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Página Inicial
              </Link>
            </Button>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500">
              Se você é um administrador e não consegue acessar, 
              entre em contato com o suporte técnico.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

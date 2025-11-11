import type { Metadata } from 'next'
// import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
// import { NotificationProvider } from '@/components/notifications/notification-provider'
import { Toaster } from 'react-hot-toast'
import { StartupHealthCheck } from '@/components/system/startup-health-check'

// const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'),
  title: 'Karla360 - Hub Imobiliário IA-First',
  description: 'SaaS imobiliário completo com IA, CRM omnichannel, analytics e gamificação. Aumente sua taxa de conversão em 35% com automação inteligente.',
  keywords: ['imobiliário', 'CRM', 'IA', 'WhatsApp', 'automação', 'vendas'],
  authors: [{ name: 'Karla360' }],
  creator: 'Karla360',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://karla360.com',
    title: 'Karla360 - Hub Imobiliário IA-First',
    description: 'SaaS imobiliário completo com IA, CRM omnichannel, analytics e gamificação.',
    siteName: 'Karla360',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Karla360 - Hub Imobiliário IA-First',
    description: 'SaaS imobiliário completo com IA, CRM omnichannel, analytics e gamificação.',
    creator: '@karla360',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* <NotificationProvider> */}
            <StartupHealthCheck />
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: 'hsl(var(--card))',
                  color: 'hsl(var(--card-foreground))',
                  border: '1px solid hsl(var(--border))',
                },
              }}
            />
          {/* </NotificationProvider> */}
        </ThemeProvider>
      </body>
    </html>
  )
}

import { LeadershipHeader } from '@/components/layout/leadership-header'
import { LeadershipSidebar } from '@/components/layout/leadership-sidebar'
import { useLeadershipRedirect } from '@/hooks/use-subscription-redirect'

export default async function LeadershipDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Authentication and subscription type validation is handled by middleware
  // This layout provides the structure for leadership group dashboard

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <LeadershipHeader />
      <div className="flex">
        <LeadershipSidebar />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

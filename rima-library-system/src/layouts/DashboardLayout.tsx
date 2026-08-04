import { Outlet, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/store'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { NotificationToast } from '@/components/ui'

export function DashboardLayout() {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Sidebar />

      {/* Shift content right on desktop to account for the fixed sidebar */}
      <div className="md:mr-64 flex flex-col min-h-screen">
        <Topbar />

        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <Outlet key={window.location.pathname} />
          </AnimatePresence>
        </main>
      </div>

      <BottomNavigation />
      <NotificationToast />
    </div>
  )
}

import { Outlet, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store'

export function AuthLayout() {
  const { isAuthenticated } = useAuthStore()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 overflow-hidden relative" dir="rtl">
      {/* Ambient blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: 'rgba(176,0,74,0.07)' }} />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[100px] pointer-events-none"
        style={{ background: 'rgba(254,214,91,0.15)' }} />

      <div className="relative z-10 w-full">
        <Outlet />
      </div>

      {/* Gold shimmer line at bottom */}
      <div
        className="fixed bottom-0 left-0 right-0 h-0.5 pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, #735c00 0%, #fed65b 50%, #735c00 100%)',
          backgroundSize: '200% auto',
          animation: 'shimmer 3s linear infinite',
        }}
      />
    </div>
  )
}

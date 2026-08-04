import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Package, Warehouse, ShoppingCart,
  Users, Truck, BarChart2, Receipt, Shield, Settings,
  X, BookOpen, LogOut,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { useAuthStore, useUIStore } from '@/store'

const iconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard size={20} />,
  Package:         <Package size={20} />,
  Warehouse:       <Warehouse size={20} />,
  ShoppingCart:    <ShoppingCart size={20} />,
  Users:           <Users size={20} />,
  Truck:           <Truck size={20} />,
  BarChart2:       <BarChart2 size={20} />,
  Receipt:         <Receipt size={20} />,
  Shield:          <Shield size={20} />,
  Settings:        <Settings size={20} />,
}

const NAV_ITEMS = [
  { path: '/dashboard', labelAr: 'لوحة القيادة',   icon: 'LayoutDashboard' },
  { path: '/products',  labelAr: 'المنتجات',        icon: 'Package' },
  { path: '/inventory', labelAr: 'المخزون',         icon: 'Warehouse' },
  { path: '/sales',     labelAr: 'نقطة البيع',      icon: 'ShoppingCart' },
  { path: '/customers', labelAr: 'العملاء',         icon: 'Users' },
  { path: '/suppliers', labelAr: 'الموردون',        icon: 'Truck' },
  { path: '/reports',   labelAr: 'التقارير',        icon: 'BarChart2' },
  { path: '/invoices',  labelAr: 'الفواتير',        icon: 'Receipt' },
  { path: '/roles',     labelAr: 'الصلاحيات',       icon: 'Shield' },
  { path: '/settings',  labelAr: 'الإعدادات',       icon: 'Settings' },
]

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const { user, logout } = useAuthStore()

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-secondary-container flex items-center justify-center flex-shrink-0">
            <BookOpen size={18} className="text-secondary" />
          </div>
          <div>
            <h1 className="font-bold text-secondary-fixed leading-none text-base">مكتبة ريما</h1>
            <p className="text-[10px] text-white/60 mt-0.5">نظام الإدارة</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-white/70 transition-colors md:hidden"
            aria-label="إغلاق القائمة"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'flex flex-row-reverse items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-secondary-container text-secondary-on-container shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              )
            }
          >
            {iconMap[item.icon]}
            <span>{item.labelAr}</span>
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex flex-row-reverse items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-secondary font-bold text-sm flex-shrink-0">
            {user?.name?.charAt(0) ?? 'ر'}
          </div>
          <div className="text-right min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
            <p className="text-xs text-white/50 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex flex-row-reverse items-center gap-2 w-full px-3 py-2 rounded-xl text-xs text-white/60 hover:bg-white/10 hover:text-white transition-all"
        >
          <LogOut size={15} />
          تسجيل الخروج
        </button>
      </div>
    </div>
  )
}

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore()

  return (
    <>
      {/* Desktop */}
      <aside className="hidden md:flex flex-col fixed inset-y-0 right-0 w-64 bg-primary z-30 shadow-sidebar">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-72 bg-primary shadow-modal md:hidden"
            >
              <SidebarContent onClose={() => setSidebarOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

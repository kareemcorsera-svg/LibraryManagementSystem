import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingCart, Users, MoreHorizontal } from 'lucide-react'
import { cn } from '@/utils/cn'

const BOTTOM_NAV = [
  { path: '/dashboard', labelAr: 'الرئيسية', icon: <LayoutDashboard size={20} /> },
  { path: '/products',  labelAr: 'المنتجات',  icon: <Package size={20} /> },
  { path: '/sales',     labelAr: 'البيع',      icon: <ShoppingCart size={20} /> },
  { path: '/customers', labelAr: 'العملاء',    icon: <Users size={20} /> },
  { path: '/settings',  labelAr: 'المزيد',     icon: <MoreHorizontal size={20} /> },
]

export function BottomNavigation() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-surface-container-lowest border-t border-outline-variant flex items-center justify-around px-2">
      {BOTTOM_NAV.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all text-xs font-medium',
              isActive
                ? 'text-primary bg-primary-light'
                : 'text-outline hover:text-surface-on'
            )
          }
        >
          {item.icon}
          <span>{item.labelAr}</span>
        </NavLink>
      ))}
    </nav>
  )
}

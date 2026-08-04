import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react'
import { useUIStore } from '@/store'
import { cn } from '@/utils/cn'

const icons = {
  success: <CheckCircle2 size={18} className="text-green-600" />,
  error:   <AlertCircle  size={18} className="text-error" />,
  warning: <AlertTriangle size={18} className="text-secondary" />,
  info:    <Info size={18} className="text-blue-600" />,
}

const bgMap = {
  success: 'border-green-200 bg-green-50',
  error:   'border-error-container bg-error-container',
  warning: 'border-secondary-container bg-secondary-container/30',
  info:    'border-blue-200 bg-blue-50',
}

export function NotificationToast() {
  const { notifications, removeNotification } = useUIStore()

  return (
    <div className="fixed top-4 left-4 z-[100] flex flex-col gap-2 max-w-sm w-full">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: -40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40, scale: 0.95 }}
            className={cn(
              'flex items-start gap-3 px-4 py-3 rounded-2xl border shadow-card',
              bgMap[n.type]
            )}
          >
            {icons[n.type]}
            <p className="flex-1 text-sm text-surface-on font-medium">{n.message}</p>
            <button
              onClick={() => removeNotification(n.id)}
              className="text-outline hover:text-surface-on transition-colors mt-0.5"
              aria-label="إغلاق"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

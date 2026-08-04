import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { cn } from '@/utils/cn'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  side?: 'right' | 'left'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = { sm: 'max-w-xs', md: 'max-w-md', lg: 'max-w-xl' }

export function Drawer({ open, onClose, title, children, side = 'right', size = 'md', className }: DrawerProps) {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: side === 'right' ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: side === 'right' ? '100%' : '-100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className={cn(
              'fixed top-0 bottom-0 z-50 w-full bg-surface-container-lowest flex flex-col shadow-modal',
              side === 'right' ? 'right-0 rounded-l-3xl' : 'left-0 rounded-r-3xl',
              sizeMap[size], className
            )}
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant flex-shrink-0">
                <h2 className="text-lg font-bold text-surface-on">{title}</h2>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors text-outline"
                  aria-label="إغلاق"
                >
                  <X size={18} />
                </button>
              </div>
            )}
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

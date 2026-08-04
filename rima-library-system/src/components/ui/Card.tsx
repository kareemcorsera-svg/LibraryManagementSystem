import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  glass?: boolean
  onClick?: () => void
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingMap = { none: '', sm: 'p-3', md: 'p-5', lg: 'p-6' }

export function Card({ children, className, hover = false, glass = false, onClick, padding = 'md' }: CardProps) {
  const base = cn(
    'rounded-2xl border border-outline-variant',
    glass ? 'bg-white/80 backdrop-blur-md' : 'bg-surface-container-lowest',
    paddingMap[padding],
    hover && 'cursor-pointer transition-shadow duration-200',
    className
  )

  if (hover || onClick) {
    return (
      <motion.div
        className={base}
        whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
        onClick={onClick}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <div className={base} style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
      {children}
    </div>
  )
}

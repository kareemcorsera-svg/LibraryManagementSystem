import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/utils/cn'
import { slideUp } from '@/theme'

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  growth?: number
  variant?: 'default' | 'warning' | 'primary'
  className?: string
  delay?: number
}

export function StatCard({ title, value, icon, growth, variant = 'default', className, delay = 0 }: StatCardProps) {
  const isPositive = growth !== undefined && growth >= 0

  return (
    <motion.div
      variants={slideUp}
      initial="hidden"
      animate="visible"
      transition={{ delay }}
      whileHover={{ y: -3 }}
      className={cn(
        'rounded-2xl border p-5 flex flex-col justify-between gap-4',
        variant === 'default' && 'bg-white/80 backdrop-blur-sm border-outline-variant',
        variant === 'warning' && 'bg-error-container/20 border-error-container',
        variant === 'primary' && 'bg-primary text-white border-primary',
        className
      )}
      style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
    >
      <div className="flex items-start justify-between flex-row-reverse">
        <div className={cn(
          'p-2.5 rounded-xl',
          variant === 'default' && 'bg-primary-light text-primary',
          variant === 'warning' && 'bg-error-container text-error-on-container',
          variant === 'primary' && 'bg-white/20 text-white',
        )}>
          {icon}
        </div>
        {growth !== undefined && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full',
            isPositive ? 'bg-green-100 text-green-700' : 'bg-error-container text-error'
          )}>
            {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {Math.abs(growth)}%
          </div>
        )}
      </div>
      <div>
        <p className={cn('text-sm font-medium', variant === 'primary' ? 'text-white/80' : 'text-outline')}>
          {title}
        </p>
        <p className={cn(
          'text-2xl font-bold mt-0.5',
          variant === 'warning' && 'text-error',
          variant === 'primary' && 'text-white',
          variant === 'default' && 'text-surface-on',
        )}>
          {value}
        </p>
      </div>
    </motion.div>
  )
}

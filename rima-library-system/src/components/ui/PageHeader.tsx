import { motion } from 'framer-motion'
import { slideUp } from '@/theme'

interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <motion.div
      variants={slideUp}
      initial="hidden"
      animate="visible"
      className="flex flex-col sm:flex-row-reverse sm:items-center justify-between gap-4 mb-6"
    >
      <div className="text-right">
        <h1 className="text-2xl font-bold text-surface-on">{title}</h1>
        {subtitle && <p className="text-sm text-outline mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </motion.div>
  )
}

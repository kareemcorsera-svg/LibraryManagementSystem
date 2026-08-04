import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

interface SwitchProps {
  checked: boolean
  onChange: (v: boolean) => void
  label?: string
  disabled?: boolean
  className?: string
}

export function Switch({ checked, onChange, label, disabled, className }: SwitchProps) {
  return (
    <label className={cn('flex items-center gap-3 cursor-pointer select-none', disabled && 'opacity-50 cursor-not-allowed', className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          'relative h-6 w-11 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
          checked ? 'bg-primary' : 'bg-outline'
        )}
      >
        <motion.span
          layout
          className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm"
          initial={false}
          animate={{ right: checked ? '2px' : 'calc(100% - 22px)' }}
          transition={{ type: 'spring', stiffness: 500, damping: 35 }}
        />
      </button>
      {label && <span className="text-sm text-surface-on">{label}</span>}
    </label>
  )
}

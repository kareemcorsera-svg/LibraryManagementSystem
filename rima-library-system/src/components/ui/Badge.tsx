import { cn } from '@/utils/cn'

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'primary' | 'secondary' | 'neutral'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
  dot?: boolean
}

const variantMap: Record<BadgeVariant, string> = {
  success:   'bg-green-100 text-green-800',
  warning:   'bg-secondary-container text-secondary-on-container',
  error:     'bg-error-container text-error-on-container',
  info:      'bg-blue-100 text-blue-800',
  primary:   'bg-primary-light text-primary',
  secondary: 'bg-secondary-container text-secondary-on-container',
  neutral:   'bg-surface-container-highest text-surface-on-variant',
}

export function Badge({ variant = 'neutral', children, className, dot }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        variantMap[variant],
        className
      )}
    >
      {dot && (
        <span className={cn(
          'h-1.5 w-1.5 rounded-full',
          variant === 'success'   && 'bg-green-600',
          variant === 'warning'   && 'bg-secondary',
          variant === 'error'     && 'bg-error',
          variant === 'info'      && 'bg-blue-600',
          variant === 'primary'   && 'bg-primary',
          (variant === 'secondary' || variant === 'neutral') && 'bg-outline'
        )} />
      )}
      {children}
    </span>
  )
}

export function StockBadge({ stock, minStock }: { stock: number; minStock: number }) {
  if (stock === 0)          return <Badge variant="error">غير متوفر</Badge>
  if (stock <= minStock)    return <Badge variant="warning">مخزون منخفض</Badge>
  return                           <Badge variant="success">متوفر</Badge>
}

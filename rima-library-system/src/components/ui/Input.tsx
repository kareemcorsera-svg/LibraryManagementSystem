import { type InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  icon?: React.ReactNode
  iconPosition?: 'right' | 'left'
  fullWidth?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, icon, iconPosition = 'right', fullWidth = true, className, id, ...props }, ref) => {
    const inputId = id ?? label

    return (
      <div className={cn('flex flex-col gap-1.5', fullWidth && 'w-full')}>
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-surface-on-variant">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && iconPosition === 'right' && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'h-11 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4',
              'text-sm text-surface-on placeholder:text-outline',
              'transition-all duration-200 outline-none',
              'focus:border-primary focus:ring-2 focus:ring-primary/20',
              'disabled:bg-surface-container-high disabled:cursor-not-allowed',
              error && 'border-error focus:ring-error/20',
              (icon && iconPosition === 'right') ? 'pr-10' : '',
              (icon && iconPosition === 'left') ? 'pl-10' : '',
              className
            )}
            {...props}
          />
          {icon && iconPosition === 'left' && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none">
              {icon}
            </span>
          )}
        </div>
        {error && <p className="text-xs text-error">{error}</p>}
        {hint && !error && <p className="text-xs text-outline">{hint}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'

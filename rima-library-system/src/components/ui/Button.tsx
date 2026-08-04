import { motion } from 'framer-motion'
import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold'
type Size    = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:      Variant
  size?:         Size
  loading?:      boolean
  icon?:         React.ReactNode
  iconPosition?: 'right' | 'left'
  fullWidth?:    boolean
}

const variantClasses: Record<Variant, string> = {
  primary:   'bg-primary text-white shadow-md hover:bg-primary-container active:opacity-90 focus-visible:ring-primary/40',
  secondary: 'bg-secondary-container text-secondary-on-container hover:opacity-90 focus-visible:ring-secondary/40',
  outline:   'border-2 border-primary text-primary bg-transparent hover:bg-primary-light focus-visible:ring-primary/40',
  ghost:     'text-primary bg-transparent hover:bg-primary-light focus-visible:ring-primary/30',
  danger:    'bg-error text-white hover:opacity-90 focus-visible:ring-error/40',
  gold:      'bg-secondary text-white shadow-md hover:opacity-90 focus-visible:ring-secondary/40',
}

const sizeClasses: Record<Size, string> = {
  sm: 'h-8  px-3 text-xs  rounded-lg  gap-1.5',
  md: 'h-10 px-5 text-sm  rounded-xl  gap-2',
  lg: 'h-12 px-6 text-base rounded-xl gap-2',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant      = 'primary',
      size         = 'md',
      loading      = false,
      icon,
      iconPosition = 'right',
      fullWidth    = false,
      className,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        whileHover={{ scale: isDisabled ? 1 : 1.01 }}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          className
        )}
        disabled={isDisabled}
        {...(props as React.ComponentProps<typeof motion.button>)}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {!loading && icon && iconPosition === 'right' && icon}
        {children}
        {!loading && icon && iconPosition === 'left' && icon}
      </motion.button>
    )
  }
)
Button.displayName = 'Button'

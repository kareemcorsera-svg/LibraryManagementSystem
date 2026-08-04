import { Search, X } from 'lucide-react'
import { cn } from '@/utils/cn'

interface SearchInputProps {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  className?: string
}

export function SearchInput({ value, onChange, placeholder = 'بحث...', className }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border border-outline-variant bg-surface-container-low
          pr-9 pl-9 text-sm text-surface-on placeholder:text-outline
          outline-none transition-all duration-200
          focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-outline hover:text-surface-on transition-colors"
          aria-label="مسح البحث"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}

import { PackageOpen } from 'lucide-react'
import { Button } from './Button'

interface EmptyStateProps {
  title?: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  icon?: React.ReactNode
}

export function EmptyState({ title = 'لا توجد بيانات', description = 'لم يتم العثور على أي نتائج.', actionLabel, onAction, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
      <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center text-outline">
        {icon ?? <PackageOpen size={32} />}
      </div>
      <div>
        <p className="font-semibold text-surface-on text-base">{title}</p>
        <p className="text-sm text-outline mt-1">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction}>{actionLabel}</Button>
      )}
    </div>
  )
}

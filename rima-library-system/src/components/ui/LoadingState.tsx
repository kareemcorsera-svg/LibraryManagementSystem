import { Loader2 } from 'lucide-react'

interface LoadingStateProps {
  text?: string
  fullPage?: boolean
}

export function LoadingState({ text = 'جاري التحميل...', fullPage = false }: LoadingStateProps) {
  if (fullPage) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-background gap-4 z-50">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-glow-primary">
          <span className="text-2xl font-black text-white">ر</span>
        </div>
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <p className="text-sm text-outline">{text}</p>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <p className="text-sm text-outline">{text}</p>
    </div>
  )
}

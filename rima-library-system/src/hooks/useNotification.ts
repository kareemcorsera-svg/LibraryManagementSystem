import { useUIStore } from '@/store'

export function useNotification() {
  const { addNotification } = useUIStore()

  return {
    success: (message: string) => addNotification({ type: 'success', message }),
    error: (message: string) => addNotification({ type: 'error', message }),
    warning: (message: string) => addNotification({ type: 'warning', message }),
    info: (message: string) => addNotification({ type: 'info', message }),
  }
}

import { useState, useCallback } from 'react'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

let toastId = 0
let addToastCallback: ((toast: Toast) => void) | null = null

export const showToast = (message: string, type: Toast['type'] = 'info') => {
  if (addToastCallback) {
    addToastCallback({
      id: `toast-${++toastId}`,
      message,
      type,
    })
  }
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((toast: Toast) => {
    setToasts((prev) => [...prev, toast])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id))
    }, 3000)
  }, [])

  addToastCallback = addToast

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  const icons = {
    success: <CheckCircle className="w-4 h-4 text-green-500" />,
    error: <XCircle className="w-4 h-4 text-accent-error" />,
    info: <Info className="w-4 h-4 text-accent-primary" />,
  }

  const bgColors = {
    success: 'bg-green-500/10 border-green-500/20',
    error: 'bg-accent-error/10 border-accent-error/20',
    info: 'bg-accent-primary/10 border-accent-primary/20',
  }

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-xl border ${bgColors[toast.type]} backdrop-blur-sm transition-all duration-300 transform translate-y-0 opacity-100`}
        >
          {icons[toast.type]}
          <span className="text-sm flex-1">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            className="p-1 hover:bg-white/10 rounded"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  )
}

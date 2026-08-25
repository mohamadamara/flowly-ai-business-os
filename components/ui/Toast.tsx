'use client'
import { useEffect } from 'react'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'

interface ToastProps {
  message: string
  type: 'success' | 'error' | 'info'
  onClose: () => void
}

export default function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  const styles = {
    success: 'border-green-500/30 text-green-400',
    error: 'border-red-500/30 text-red-400',
    info: 'border-[#C15F2B]/30 text-[#C15F2B]',
  }

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
  }

  const Icon = icons[type]

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 z-toast flex items-center gap-3 bg-surface border ${styles[type]} rounded-xl px-5 py-3 shadow-elevated animate-slide-up`}
    >
      <Icon size={16} />
      <span className="text-white text-sm">{message}</span>
      <button onClick={onClose} aria-label="Dismiss notification" className="-m-2 ml-0 rounded-lg p-2 text-white/30 transition-colors hover:text-white">
        <X size={14} />
      </button>
    </div>
  )
}

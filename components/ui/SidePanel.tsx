'use client'
import { useEffect } from 'react'
import { X } from 'lucide-react'

interface SidePanelProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}

export default function SidePanel({ isOpen, onClose, title, children }: SidePanelProps) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/40 z-30 md:hidden" onClick={onClose} />}
      <div
        role="dialog"
        aria-label={title}
        aria-hidden={!isOpen}
        className={`fixed right-0 top-0 bottom-0 w-full md:w-[420px] bg-[#0E0E1A] border-l border-white/8 z-drawer transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'} overflow-y-auto`}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/8">
          <h2 className="font-syne font-bold text-white text-lg">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className="-m-2 rounded-lg p-2 text-white/30 transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </>
  )
}

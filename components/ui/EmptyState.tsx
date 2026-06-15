import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border border-line bg-surface px-6 py-14 text-center">
      {icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.04] text-white/40">
          {icon}
        </div>
      )}
      <p className="text-sm font-medium text-white/80">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs text-white/40">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

import { clsx } from 'clsx'
import type { ReactNode } from 'react'

interface SectionProps {
  title?: string
  description?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}

export default function Section({ title, description, action, className, children }: SectionProps) {
  return (
    <section className={clsx('space-y-4', className)}>
      {(title || action) && (
        <div className="flex items-end justify-between gap-4">
          <div>
            {title && (
              <h2 className="font-syne text-section-title text-white">{title}</h2>
            )}
            {description && <p className="mt-0.5 text-meta text-white/45">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

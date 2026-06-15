import { clsx } from 'clsx'
import type { ReactNode } from 'react'

type BadgeVariant = 'neutral' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'

interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
  /** UPPERCASE + letter-spacing for status pills */
  uppercase?: boolean
}

const variants: Record<BadgeVariant, string> = {
  neutral: 'bg-white/10 text-white/60',
  primary: 'bg-primary/15 text-primary',
  secondary: 'bg-secondary/15 text-[#b794ff]',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-danger/15 text-danger',
  info: 'bg-blue-500/15 text-blue-400',
}

export default function Badge({ variant = 'neutral', children, className, uppercase }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
        uppercase && 'uppercase tracking-wide',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

import { clsx } from 'clsx'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'gradient' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  fullWidth?: boolean
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-control font-semibold transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none'

const variants: Record<Variant, string> = {
  // Solid accent — the standard primary action
  primary: 'bg-primary text-white hover:bg-primary/90',
  // Gradient — reserved for a single focal CTA per view
  gradient: 'text-white hover:opacity-90 bg-gradient-to-r from-primary to-secondary',
  // Surface button with border
  secondary: 'bg-surface text-white/80 border border-line hover:border-line-strong hover:text-white',
  // Transparent
  ghost: 'text-white/60 hover:text-white hover:bg-white/[0.05]',
  // Destructive
  danger: 'bg-danger/15 text-danger border border-danger/20 hover:bg-danger/25',
}

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 size={size === 'sm' ? 13 : 15} className="animate-spin" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  )
}

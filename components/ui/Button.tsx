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
  'inline-flex items-center justify-center gap-2 rounded-control font-medium tracking-[-0.01em] transition-colors duration-150 select-none disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-0'

// Premium, flat aesthetic — one confident solid accent, no neon gradients.
const variants: Record<Variant, string> = {
  // Standard primary action — solid accent with a hairline edge for definition
  primary: 'bg-primary text-[#191918] border border-black/10 hover:bg-[#D97740] active:bg-[#A94E22]',
  // Kept as the brand primary; intentionally flat (not a gradient) for a designed, Linear-like feel
  gradient: 'bg-primary text-[#191918] border border-black/10 hover:bg-[#D97740] active:bg-[#A94E22]',
  // Surface button with hairline border
  secondary: 'bg-surface text-white/80 border border-line hover:border-line-strong hover:bg-surface-hover hover:text-white',
  // Quiet, text-first action
  ghost: 'text-white/55 hover:text-white hover:bg-white/[0.05]',
  // Destructive
  danger: 'bg-danger/15 text-danger border border-danger/25 hover:bg-danger/25',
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

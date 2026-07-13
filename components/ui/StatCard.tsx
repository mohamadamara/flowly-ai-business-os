import { clsx } from 'clsx'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

type DeltaTone = 'up' | 'down' | 'neutral'

interface StatCardProps {
  label: string
  value: ReactNode
  delta?: string
  deltaTone?: DeltaTone
  icon?: ReactNode
  /** small accent dot/icon color, e.g. 'var(--color-primary)' */
  accent?: string
}

export default function StatCard({ label, value, delta, deltaTone = 'neutral', icon, accent }: StatCardProps) {
  const a = accent || 'rgba(255,255,255,0.6)'
  return (
    <div className="group relative overflow-hidden rounded-card border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-elevated">
      {/* Accent hairline — revealed on hover */}
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `linear-gradient(90deg, transparent, ${a}, transparent)` }}
      />
      {/* Soft accent glow in the corner */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-[0.14]"
        style={{ background: a }}
      />
      <div className="relative flex items-center justify-between">
        <span className="text-meta text-white/45">{label}</span>
        {icon && (
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110"
            style={{ background: accent ? `${accent}1A` : 'rgba(255,255,255,0.05)', color: a }}
          >
            {icon}
          </span>
        )}
      </div>
      <div className="relative mt-3 font-syne text-3xl font-bold tabular-nums tracking-tight text-white">{value}</div>
      {delta && (
        <div
          className={clsx(
            'relative mt-2 inline-flex items-center gap-1 text-xs',
            deltaTone === 'up' && 'text-success',
            deltaTone === 'down' && 'text-danger',
            deltaTone === 'neutral' && 'text-white/40'
          )}
        >
          {deltaTone === 'up' && <ArrowUpRight size={13} />}
          {deltaTone === 'down' && <ArrowDownRight size={13} />}
          {delta}
        </div>
      )}
    </div>
  )
}

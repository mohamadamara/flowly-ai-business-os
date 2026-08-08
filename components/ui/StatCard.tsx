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
    <div className="group surface-elevated relative overflow-hidden rounded-card border border-line p-5 transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-elevated">
      {/* Accent hairline — always faintly present, brightens on hover */}
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-40 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `linear-gradient(90deg, transparent, ${a}, transparent)` }}
      />
      {/* Soft accent glow in the corner — alive at rest, blooms on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-[0.07] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.18]"
        style={{ background: a }}
      />
      <div className="relative flex items-center justify-between">
        <span className="text-meta font-medium text-white/50">{label}</span>
        {icon && (
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl ring-1 ring-inset ring-white/10 transition-all duration-300 group-hover:scale-110"
            style={{ background: accent ? `${accent}1F` : 'rgba(255,255,255,0.05)', color: a, boxShadow: accent ? `0 0 0 1px ${accent}22, 0 6px 16px -8px ${accent}66` : undefined }}
          >
            {icon}
          </span>
        )}
      </div>
      <div className="relative mt-3.5 font-syne text-[32px] font-bold leading-none tabular-nums tracking-tight text-white">{value}</div>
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

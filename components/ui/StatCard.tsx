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
  return (
    <div className="rounded-card border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <span className="text-meta text-white/45">{label}</span>
        {icon && (
          <span
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg"
            style={{ background: accent ? `${accent}1A` : 'rgba(255,255,255,0.05)', color: accent || 'rgba(255,255,255,0.6)' }}
          >
            {icon}
          </span>
        )}
      </div>
      <div className="mt-3 font-syne text-3xl font-bold tabular-nums tracking-tight text-white">{value}</div>
      {delta && (
        <div
          className={clsx(
            'mt-2 inline-flex items-center gap-1 text-xs',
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

'use client'

import { useMemo, useState } from 'react'

// Series colors validated for the dark surface (#111118):
// lightness band, chroma, CVD separation and 3:1 contrast all pass.
const COLOR_IN = '#19A951'
const COLOR_OUT = '#E93D72'

export type MonthPoint = {
  /** short label for the x-axis, e.g. "Feb" */
  label: string
  /** full label for the tooltip, e.g. "February 2026" */
  fullLabel: string
  moneyIn: number
  moneyOut: number
}

function formatFull(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

function formatCompact(value: number) {
  if (value >= 1000) {
    const k = value / 1000
    return `$${k % 1 === 0 ? k : k.toFixed(1)}k`
  }
  return `$${value}`
}

/** Round up to a friendly axis maximum (1/2/2.5/5 × 10^n). */
function niceCeil(value: number) {
  if (value <= 0) return 100
  const exp = Math.floor(Math.log10(value))
  const base = Math.pow(10, exp)
  for (const m of [1, 2, 2.5, 5, 10]) {
    if (value <= m * base) return m * base
  }
  return 10 * base
}

export default function MoneyFlowChart({ data }: { data: MonthPoint[] }) {
  const [active, setActive] = useState<number | null>(null)

  const max = useMemo(
    () => niceCeil(Math.max(...data.map((d) => Math.max(d.moneyIn, d.moneyOut)), 1)),
    [data]
  )
  const ticks = [1, 0.75, 0.5, 0.25, 0] // fraction of max, top → baseline

  return (
    <div className="rounded-card border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-white">Money flow — last 6 months</h2>
        {/* Legend — identity lives in the dot, text stays in ink */}
        <div className="flex items-center gap-4 text-xs text-white/55">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLOR_IN }} aria-hidden />
            Money in
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLOR_OUT }} aria-hidden />
            Money out
          </span>
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        {/* Y-axis labels */}
        <div className="flex h-52 w-12 flex-col justify-between text-right">
          {ticks.map((f) => (
            <span key={f} className="-translate-y-1/2 text-[10px] tabular-nums text-white/35 first:translate-y-0 last:translate-y-0">
              {formatCompact(max * f)}
            </span>
          ))}
        </div>

        {/* Plot area */}
        <div className="relative h-52 flex-1">
          {/* Recessive gridlines */}
          {ticks.map((f) => (
            <span
              key={f}
              aria-hidden
              className="absolute inset-x-0 h-px"
              style={{ top: `${(1 - f) * 100}%`, background: f === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)' }}
            />
          ))}

          {/* Bar groups */}
          <div className="absolute inset-0 flex items-end">
            {data.map((d, i) => {
              const hIn = (d.moneyIn / max) * 100
              const hOut = (d.moneyOut / max) * 100
              const isActive = active === i
              return (
                <div
                  key={d.fullLabel}
                  tabIndex={0}
                  aria-label={`${d.fullLabel}: money in ${formatFull(d.moneyIn)}, money out ${formatFull(d.moneyOut)}`}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="relative flex h-full flex-1 items-end justify-center outline-none"
                >
                  {/* Hover wash — hit target is the whole column */}
                  <span
                    aria-hidden
                    className="absolute inset-y-0 inset-x-1 rounded-lg transition-opacity duration-150"
                    style={{ background: 'rgba(255,255,255,0.04)', opacity: isActive ? 1 : 0 }}
                  />
                  <div className="relative flex h-full w-full max-w-[44px] items-end justify-center gap-0.5 px-1.5">
                    <span
                      className="w-1/2 rounded-t"
                      style={{ height: `${hIn}%`, minHeight: d.moneyIn > 0 ? 3 : 0, background: COLOR_IN }}
                    />
                    <span
                      className="w-1/2 rounded-t"
                      style={{ height: `${hOut}%`, minHeight: d.moneyOut > 0 ? 3 : 0, background: COLOR_OUT }}
                    />
                  </div>

                  {/* Tooltip */}
                  {isActive && (
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line-strong bg-surface-2 px-3 py-2 text-xs shadow-elevated"
                    >
                      <p className="font-medium text-white">{d.fullLabel}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-white/70">
                        <span className="h-2 w-2 rounded-full" style={{ background: COLOR_IN }} aria-hidden />
                        In <span className="ml-auto pl-3 tabular-nums text-white">{formatFull(d.moneyIn)}</span>
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-white/70">
                        <span className="h-2 w-2 rounded-full" style={{ background: COLOR_OUT }} aria-hidden />
                        Out <span className="ml-auto pl-3 tabular-nums text-white">{formatFull(d.moneyOut)}</span>
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* X-axis labels */}
      <div className="mt-2 flex gap-3">
        <div className="w-12" aria-hidden />
        <div className="flex flex-1">
          {data.map((d) => (
            <span key={d.fullLabel} className="flex-1 text-center text-[10px] text-white/35">
              {d.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

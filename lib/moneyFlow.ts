import type { MonthPoint } from '@/components/charts/MoneyFlowChart'

type MoneyInRow = { amount: number | null; paid_at?: string | null; created_at: string }
type MoneyOutRow = { amount: number | null; spent_at?: string | null; created_at: string }

/**
 * Aggregate paid invoices (money in) and expenses (money out) into the
 * last 6 calendar months, oldest → newest. Shared by the Finance page
 * and the dashboard chart so both always tell the same story.
 */
export function buildMonthPoints(invoices: MoneyInRow[], expenses: MoneyOutRow[]): MonthPoint[] {
  const now = new Date()
  const months: MonthPoint[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({
      label: d.toLocaleDateString('en-US', { month: 'short' }),
      fullLabel: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      moneyIn: 0,
      moneyOut: 0,
    })
  }
  const indexOf = (dateStr: string) => {
    const d = new Date(dateStr)
    const diff = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth())
    return diff >= 0 && diff <= 5 ? 5 - diff : -1
  }
  for (const inv of invoices) {
    const idx = indexOf(inv.paid_at || inv.created_at)
    if (idx >= 0) months[idx].moneyIn += Number(inv.amount) || 0
  }
  for (const exp of expenses) {
    const idx = indexOf(exp.spent_at || exp.created_at)
    if (idx >= 0) months[idx].moneyOut += Number(exp.amount) || 0
  }
  return months
}

/** True when at least one month has any money movement worth charting. */
export function hasMoneyFlow(points: MonthPoint[]) {
  return points.some((p) => p.moneyIn > 0 || p.moneyOut > 0)
}

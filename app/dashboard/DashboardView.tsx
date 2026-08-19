'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useT } from '@/lib/i18n'
import { hasMoneyFlow } from '@/lib/moneyFlow'
import type { MonthPoint } from '@/components/charts/MoneyFlowChart'
import type { CustomerTag } from '@/types'

export type PriorityTask = {
  id: string
  title: string
  priority: 'low' | 'medium' | 'high'
  due_date: string | null
  projectName: string | null
}
export type EventRow = { id: string; type: string; title: string; meta: string | null; created_at: string }
export type CustomerRow = { id: string; name: string; tag: CustomerTag; total_spent: number; last_visit: string | null; created_at: string }
export type BookingRow = { id: string; scheduled_at: string; status: string; service_name: string | null; customer?: { name: string } | { name: string }[] | null }

interface DashboardViewProps {
  businessName: string
  revenueMonth: number
  revenueDelta: number | null
  activeClients: number
  openProjects: number
  inProgressProjects: number
  tasksDueToday: number
  priorities: PriorityTask[]
  events: EventRow[]
  moneyFlow: MonthPoint[]
  customers: CustomerRow[]
  bookings: BookingRow[]
  outstanding: number
  outstandingCount: number
}

const C = {
  panel: 'var(--fl-panel)', panel2: 'var(--fl-panel2)', line: 'var(--fl-line)', line2: 'var(--fl-line2)',
  text: 'var(--fl-text)', sec: 'var(--fl-sec)', mut: 'var(--fl-mut)', dim: 'var(--fl-dim)',
  rust: 'var(--fl-rust)', rust2: 'var(--fl-rust2)', amber: 'var(--fl-amber)', olive: 'var(--fl-olive)',
}
const MONO = "'JetBrains Mono', ui-monospace, monospace"
const mono = (extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: MONO, ...extra })
const card: React.CSSProperties = { border: `1px solid ${C.line}`, borderRadius: 7, background: C.panel }

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
}
function tagStyle(tag: CustomerTag): { label: string; dot: string; col: string } {
  switch (tag) {
    case 'vip': return { label: 'VIP', dot: C.olive, col: C.text }
    case 'new': return { label: 'NEW', dot: C.rust, col: C.text }
    case 'regular': return { label: 'REGULAR', dot: C.amber, col: C.sec }
    case 'lapsed': return { label: 'LAPSED', dot: C.dim, col: C.mut }
    case 'at-risk': return { label: 'AT RISK', dot: C.amber, col: C.sec }
    default: return { label: String(tag).toUpperCase(), dot: C.dim, col: C.sec }
  }
}
function nameOf(b: BookingRow) {
  const c = Array.isArray(b.customer) ? b.customer[0] : b.customer
  return c?.name || 'Available'
}

function SectionHead({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 border-b px-[18px] py-[15px]" style={{ borderColor: C.line }}>
      <h2 className="m-0 text-[14.5px] font-semibold" style={{ fontFamily: 'Archivo, sans-serif', letterSpacing: '-0.015em', color: C.text }}>{title}</h2>
      {right}
    </div>
  )
}

export default function DashboardView(props: DashboardViewProps) {
  const { businessName, revenueMonth, revenueDelta, activeClients, openProjects, inProgressProjects, tasksDueToday, priorities, events, moneyFlow, customers, bookings, outstanding, outstandingCount } = props
  const { t, locale } = useT()
  const intlLocale = locale === 'ar' ? 'ar' : 'en-US'
  const supabase = useMemo(() => createClient(), [])

  const [hover, setHover] = useState<number | null>(null)
  const [openIns, setOpenIns] = useState<Record<number, boolean>>({})
  const [doneIds, setDoneIds] = useState<string[]>([])

  const money = (v: number) => new Intl.NumberFormat(intlLocale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)
  const hour = new Date().getHours()
  const greeting = (hour < 12 ? t('dash.morning') : hour < 18 ? t('dash.afternoon') : t('dash.evening')) + `, ${businessName}`

  function timeAgo(iso: string) {
    const diff = Date.now() - new Date(iso).getTime()
    const m = Math.floor(diff / 60000), h = Math.floor(diff / 3600000), d = Math.floor(diff / 86400000)
    if (m < 1) return 'now'
    if (m < 60) return `${m}m`
    if (h < 24) return `${h}h`
    if (d < 7) return `${d}d`
    return new Date(iso).toLocaleDateString(intlLocale, { month: 'short', day: 'numeric' })
  }
  function clockOf(iso: string) {
    return new Date(iso).toLocaleTimeString(intlLocale, { hour: '2-digit', minute: '2-digit', hour12: false })
  }

  async function toggleTask(id: string) {
    const nowDone = !doneIds.includes(id)
    setDoneIds((s) => (nowDone ? [...s, id] : s.filter((x) => x !== id)))
    await supabase.from('tasks').update({ status: nowDone ? 'done' : 'todo' }).eq('id', id)
  }

  /* ── revenue chart from money flow ── */
  const chart = useMemo(() => {
    const vals = moneyFlow.map((m) => m.moneyIn)
    const prev = moneyFlow.map((m) => m.moneyOut)
    const W = 800, H = 210
    const max = Math.max(...vals, ...prev, 1) * 1.12
    const X = (i: number) => (vals.length <= 1 ? 0 : (i / (vals.length - 1)) * W)
    const Y = (v: number) => H - (v / max) * (H - 14)
    const line = (arr: number[]) => arr.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ')
    return { vals, prev, W, H, X, pathD: line(vals), prevD: line(prev), areaD: line(vals) + ` L${W} ${H} L0 ${H} Z` }
  }, [moneyFlow])
  const totalRevenue = chart.vals.reduce((s, v) => s + v, 0)
  const showChart = hasMoneyFlow(moneyFlow)

  const metrics = [
    { label: 'REVENUE', value: money(revenueMonth), delta: revenueDelta == null ? '' : `${revenueDelta >= 0 ? '+' : ''}${revenueDelta}%`, deltaCol: C.rust, sub: 'THIS MONTH' },
    { label: 'CLIENTS', value: String(activeClients), delta: '', deltaCol: C.sec, sub: 'TOTAL' },
    { label: 'PROJECTS', value: String(openProjects), delta: '', deltaCol: C.sec, sub: `${inProgressProjects} IN PROGRESS` },
    { label: 'OUTSTANDING', value: money(outstanding), delta: '', deltaCol: C.sec, sub: `${outstandingCount} INVOICES` },
  ]

  const insights = [
    { n: '01', title: 'Follow-up opportunity', body: `${tasksDueToday || 'A few'} task${tasksDueToday === 1 ? '' : 's'} need attention today — clear them before they slip.`, impact: 'TODAY', cta: 'Review tasks', href: '/dashboard/tasks', detail: [['DUE TODAY', String(tasksDueToday)], ['SUGGESTED', 'START WITH HIGH PRIORITY']] },
    { n: '02', title: 'Outstanding revenue', body: `${outstandingCount} invoice${outstandingCount === 1 ? '' : 's'} still open, worth ${money(outstanding)}.`, impact: money(outstanding), cta: 'View invoices', href: '/dashboard/finance?tab=invoices', detail: [['OPEN', String(outstandingCount)], ['SUGGESTED', 'SEND REMINDERS']] },
    { n: '03', title: 'Grow your base', body: `${activeClients} client${activeClients === 1 ? '' : 's'} in your book — reactivate the quiet ones for repeat revenue.`, impact: `${activeClients} CLIENTS`, cta: 'Open CRM', href: '/dashboard/customers', detail: [['CLIENTS', String(activeClients)], ['SUGGESTED', 'WIN-BACK OUTREACH']] },
  ]

  const topCustomers = [...customers].sort((a, b) => (b.total_spent || 0) - (a.total_spent || 0)).slice(0, 3)

  return (
    <div className="flex flex-col gap-5" style={{ color: C.text }}>
      {/* Greeting */}
      <div className="flex flex-wrap items-end gap-5">
        <div className="min-w-0">
          <h1 className="m-0 mb-1.5 text-[26px] font-semibold" style={{ fontFamily: 'Archivo, sans-serif', letterSpacing: '-0.028em', lineHeight: 1.15 }}>{greeting}</h1>
          <p className="m-0 text-[13.5px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.sec }}>Everything important, in one place.</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Link href="/dashboard/tasks" className="rounded-md border px-[13px] py-[9px] font-mono text-[12px] transition-colors" style={{ borderColor: C.line, background: C.panel2, color: C.sec }}>Quick Action</Link>
          <Link href="/dashboard/customers" className="flex items-center gap-1.5 rounded-md px-3.5 py-[9px] text-[12.5px] font-medium transition-colors" style={{ fontFamily: 'Archivo, sans-serif', background: C.rust, color: '#191918' }}><span className="font-mono">+</span> New Lead</Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 overflow-hidden lg:grid-cols-4" style={{ ...card }}>
        {metrics.map((m, i) => (
          <div key={m.label} className="p-[16px_18px] px-[18px] py-4" style={{ borderLeft: i === 0 ? 'none' : `1px solid ${C.line}` }}>
            <div style={mono({ fontSize: 9, letterSpacing: '.14em', color: C.mut })}>{m.label}</div>
            <div className="mt-[11px] flex items-baseline gap-2.5">
              <span className="text-[27px] font-semibold tabular-nums" style={{ fontFamily: 'Archivo, sans-serif', letterSpacing: '-0.03em' }}>{m.value}</span>
              {m.delta && <span style={mono({ fontSize: 11, color: m.deltaCol })}>{m.delta}</span>}
            </div>
            <div className="mt-[9px]" style={mono({ fontSize: 9.5, letterSpacing: '.11em', color: C.mut })}>{m.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.55fr_1fr]">
        {/* LEFT column */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* Revenue chart */}
          <section style={card}>
            <SectionHead title="Revenue performance" right={<span className="ml-auto" style={mono({ fontSize: 9.5, letterSpacing: '.1em', color: C.mut })}>LAST 6 MONTHS</span>} />
            {showChart ? (
              <>
                <div className="relative px-[18px] pt-5">
                  <svg viewBox="0 0 800 210" width="100%" height="210" preserveAspectRatio="none" style={{ display: 'block', overflow: 'visible' }}>
                    <path d="M0 26H800M0 72H800M0 118H800M0 164H800" stroke="var(--fl-grid)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                    <path d="M0 210H800" stroke={C.line} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                    <path d={chart.areaD} fill="rgba(193,95,43,.08)" stroke="none" />
                    <path d={chart.prevD} fill="none" stroke="var(--fl-dim)" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
                    <path d={chart.pathD} fill="none" stroke={C.rust} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                    {hover != null && <path d={`M${chart.X(hover).toFixed(1)} 0V210`} stroke={C.mut} strokeWidth="1" vectorEffect="non-scaling-stroke" />}
                    {chart.vals.map((_, i) => (
                      <rect key={i} x={(chart.X(i) - chart.W / chart.vals.length / 2).toFixed(1)} y={0} width={(chart.W / chart.vals.length).toFixed(1)} height={210} fill="transparent" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />
                    ))}
                  </svg>
                  {hover != null && (
                    <div className="pointer-events-none absolute" style={{ left: `${((chart.X(hover) / chart.W) * 100).toFixed(2)}%`, top: 10, transform: 'translateX(-50%)', background: 'var(--fl-pop)', border: `1px solid ${C.line}`, borderRadius: 6, padding: '8px 10px', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-elevated)' }}>
                      <div style={mono({ fontSize: 9, letterSpacing: '.11em', color: C.mut })}>{moneyFlow[hover].fullLabel}</div>
                      <div className="mt-1.5 text-[14px] font-semibold tabular-nums" style={{ fontFamily: 'Archivo, sans-serif' }}>{money(moneyFlow[hover].moneyIn)}</div>
                    </div>
                  )}
                  <div className="flex justify-between pt-2">
                    {moneyFlow.map((m) => <span key={m.label} style={mono({ fontSize: 9, letterSpacing: '.09em', color: C.mut })}>{m.label.toUpperCase()}</span>)}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-6 border-t px-[18px] py-4" style={{ borderColor: C.line }}>
                  <div>
                    <div style={mono({ fontSize: 9, letterSpacing: '.14em', color: C.mut })}>TOTAL REVENUE</div>
                    <div className="mt-[9px] flex items-baseline gap-2.5">
                      <span className="text-[24px] font-semibold tabular-nums" style={{ fontFamily: 'Archivo, sans-serif', letterSpacing: '-0.03em' }}>{money(totalRevenue)}</span>
                      {revenueDelta != null && <span style={mono({ fontSize: 10.5, color: C.rust })}>{revenueDelta >= 0 ? '+' : ''}{revenueDelta}% THIS MONTH</span>}
                    </div>
                  </div>
                  <div className="ml-auto flex flex-wrap gap-5">
                    {[['MONEY IN', C.rust], ['MONEY OUT', C.dim]].map(([l, col]) => (
                      <div key={l} className="flex items-center gap-2">
                        <span style={{ width: 6, height: 6, background: col, borderRadius: 1 }} />
                        <span style={mono({ fontSize: 9.5, letterSpacing: '.09em', color: C.sec })}>{l}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="px-[18px] py-14 text-center">
                <p className="m-0 text-[13px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.sec }}>Not enough revenue data yet. Mark an invoice paid to start the chart.</p>
              </div>
            )}
          </section>

          {/* AI insights */}
          <section style={card}>
            <div className="flex items-center gap-3 border-b px-[18px] py-[15px]" style={{ borderColor: C.line }}>
              <div className="flex items-center gap-2 rounded-[5px] px-2 py-1" style={{ border: '1px solid var(--fl-aibd)', background: 'var(--fl-aibg)' }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: C.rust }} />
                <span style={mono({ fontSize: 9, letterSpacing: '.13em', color: 'var(--fl-aitx)' })}>FLOWLY AI / BUSINESS INTELLIGENCE</span>
              </div>
            </div>
            <div className="px-[18px] pb-1 pt-4">
              <h2 className="m-0 mb-0.5 text-[16px] font-semibold" style={{ fontFamily: 'Archivo, sans-serif', letterSpacing: '-0.02em' }}>What needs your attention</h2>
              <p className="m-0 text-[12.5px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.sec }}>A few opportunities worth acting on this week.</p>
            </div>
            <div className="flex flex-col gap-2.5 px-[18px] pb-[18px] pt-3.5">
              {insights.map((ins) => {
                const open = !!openIns[Number(ins.n)]
                return (
                  <div key={ins.n} onClick={() => setOpenIns((s) => ({ ...s, [Number(ins.n)]: !s[Number(ins.n)] }))} className="cursor-pointer rounded-md p-[14px_15px] px-[15px] py-3.5" style={{ border: `1px solid ${C.line}`, background: C.panel2 }}>
                    <div className="flex items-start gap-3.5">
                      <span className="flex-none" style={mono({ fontSize: 10, lineHeight: '1.6', color: C.mut })}>{ins.n}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-medium" style={{ fontFamily: 'Archivo, sans-serif' }}>{ins.title}</div>
                        <div className="mt-1.5 text-[12.5px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.sec }}>{ins.body}</div>
                        {open && (
                          <div className="mt-2.5 flex flex-wrap gap-4 border-t pt-2.5" style={{ borderColor: C.line }}>
                            {ins.detail.map(([k, v]) => (
                              <div key={k}>
                                <div style={mono({ fontSize: 9, letterSpacing: '.12em', color: C.mut })}>{k}</div>
                                <div className="mt-1.5" style={mono({ fontSize: 11.5, color: C.text })}>{v}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-none flex-col items-end gap-2.5">
                        <span style={mono({ fontSize: 10.5, letterSpacing: '.06em', color: C.rust, whiteSpace: 'nowrap' })}>{ins.impact}</span>
                        <Link href={ins.href} onClick={(e) => e.stopPropagation()} style={mono({ fontSize: 11.5, color: C.sec, whiteSpace: 'nowrap' })}>{ins.cta} →</Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Leads / recent customers */}
          <section className="overflow-hidden" style={card}>
            <SectionHead title="Recent customers" right={<Link href="/dashboard/customers" className="ml-auto" style={mono({ fontSize: 11.5, color: C.sec })}>View all →</Link>} />
            <div className="overflow-x-auto">
              <table className="w-full border-collapse" style={{ minWidth: 560 }}>
                <thead>
                  <tr>
                    {['CUSTOMER', 'STATUS', 'VALUE', 'LAST ACTIVITY', ''].map((h, i) => (
                      <th key={h + i} className="border-b px-[18px] py-2.5" style={{ borderColor: C.line, textAlign: i >= 2 ? 'right' : 'left', ...mono({ fontSize: 9, letterSpacing: '.14em', color: C.mut, fontWeight: 500 }) }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {customers.length === 0 ? (
                    <tr><td colSpan={5} className="px-[18px] py-10 text-center text-[13px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.mut }}>No customers yet.</td></tr>
                  ) : customers.slice(0, 5).map((c) => {
                    const ts = tagStyle(c.tag)
                    return (
                      <tr key={c.id}>
                        <td className="border-b px-[18px] py-[13px]" style={{ borderColor: C.line2 }}>
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-[5px] border" style={{ borderColor: C.line, background: C.panel2, ...mono({ fontSize: 9.5, color: C.sec }) }}>{initials(c.name)}</span>
                            <span className="text-[12.5px] font-medium" style={{ fontFamily: 'Archivo, sans-serif' }}>{c.name}</span>
                          </div>
                        </td>
                        <td className="border-b px-[18px] py-[13px]" style={{ borderColor: C.line2 }}>
                          <span className="inline-flex items-center gap-1.5">
                            <span style={{ width: 5, height: 5, borderRadius: '50%', background: ts.dot }} />
                            <span style={mono({ fontSize: 10.5, letterSpacing: '.09em', color: ts.col })}>{ts.label}</span>
                          </span>
                        </td>
                        <td className="border-b px-[18px] py-[13px] text-right tabular-nums" style={{ borderColor: C.line2, ...mono({ fontSize: 12, color: C.text }) }}>{money(c.total_spent || 0)}</td>
                        <td className="border-b px-[18px] py-[13px] text-right" style={{ borderColor: C.line2, ...mono({ fontSize: 10.5, color: C.mut }) }}>{timeAgo(c.last_visit || c.created_at)}</td>
                        <td className="border-b px-[18px] py-[13px] text-right" style={{ borderColor: C.line2 }}>
                          <Link href="/dashboard/customers" style={mono({ fontSize: 11, color: C.sec })}>Open</Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* RIGHT column */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* Live activity */}
          <section style={card}>
            <SectionHead title="Live workflow" right={<span className="ml-auto inline-flex items-center gap-1.5"><span style={{ width: 5, height: 5, borderRadius: '50%', background: C.rust, animation: 'pulse-glow 2.4s ease-in-out infinite' }} /><span style={mono({ fontSize: 9, letterSpacing: '.12em', color: C.mut })}>LIVE</span></span>} />
            <div className="px-[18px] py-4">
              {events.length === 0 ? (
                <p className="m-0 text-[12.5px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.mut }}>No recent activity yet.</p>
              ) : events.slice(0, 5).map((e, i, arr) => (
                <div key={e.id} className="flex gap-3.5">
                  <span className="flex-none pt-[3px]" style={{ width: 34, ...mono({ fontSize: 10, color: C.mut }) }}>{timeAgo(e.created_at)}</span>
                  <div className="flex flex-none flex-col items-center" style={{ width: 9 }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', border: `1.5px solid ${i === 0 ? C.rust : C.dim}`, background: i === 0 ? C.rust : 'transparent', marginTop: 2 }} />
                    {i < arr.length - 1 && <span style={{ flex: 1, width: 1, background: C.line, minHeight: 10 }} />}
                  </div>
                  <div className="min-w-0" style={{ paddingBottom: i < arr.length - 1 ? 20 : 0 }}>
                    <div className="text-[12.5px] font-medium" style={{ fontFamily: 'Archivo, sans-serif' }}>{e.title}</div>
                    {e.meta && <div className="mt-1 text-[12px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.sec }}>{e.meta}</div>}
                    <div className="mt-2" style={mono({ fontSize: 9.5, letterSpacing: '.11em', color: i === 0 ? C.rust : C.sec })}>{String(e.type).toUpperCase().replace(/_/g, ' ')}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Today's schedule */}
          <section style={card}>
            <SectionHead title="Today's schedule" right={<span className="ml-auto" style={mono({ fontSize: 9.5, letterSpacing: '.1em', color: C.mut })}>{bookings.length} SLOTS</span>} />
            <div>
              {bookings.length === 0 ? (
                <div className="px-[18px] py-8 text-center text-[12.5px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.mut }}>No bookings scheduled.</div>
              ) : bookings.slice(0, 4).map((b) => {
                const open = nameOf(b) === 'Available' || b.status === 'cancelled'
                return (
                  <div key={b.id} className="flex items-center gap-3.5 border-b px-[18px] py-3.5" style={{ borderColor: C.line2 }}>
                    <span className="flex-none" style={{ width: 42, ...mono({ fontSize: 11, color: open ? C.rust : C.text }) }}>{clockOf(b.scheduled_at)}</span>
                    <span className="flex-none self-stretch" style={{ width: 1, background: open ? C.rust : C.dim }} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-medium" style={{ fontFamily: 'Archivo, sans-serif', color: open ? C.sec : C.text }}>{nameOf(b)}</div>
                      <div className="mt-1 text-[11.5px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.sec }}>{b.service_name || 'Appointment'}</div>
                    </div>
                    <span className="flex-none" style={mono({ fontSize: 9.5, letterSpacing: '.11em', color: b.status === 'confirmed' ? C.sec : C.mut })}>{String(b.status).toUpperCase()}</span>
                  </div>
                )
              })}
              <div className="px-[18px] py-[13px]">
                <Link href="/dashboard/bookings" style={mono({ fontSize: 11, letterSpacing: '.06em', color: C.rust })}>Manage schedule →</Link>
              </div>
            </div>
          </section>

          {/* Tasks */}
          <section style={card}>
            <SectionHead title="Tasks" right={<span className="ml-auto" style={mono({ fontSize: 9.5, letterSpacing: '.1em', color: C.mut })}>{priorities.filter((p) => !doneIds.includes(p.id)).length} OPEN</span>} />
            <div>
              {priorities.length === 0 ? (
                <div className="px-[18px] py-8 text-center text-[12.5px]" style={{ fontFamily: 'Archivo, sans-serif', color: C.mut }}>You&apos;re all caught up.</div>
              ) : priorities.map((tk) => {
                const done = doneIds.includes(tk.id)
                const priCol = tk.priority === 'high' && !done ? C.rust : C.mut
                return (
                  <button key={tk.id} onClick={() => toggleTask(tk.id)} className="flex w-full items-center gap-3 border-b px-[18px] py-3 text-left" style={{ borderColor: C.line2 }}>
                    <span className="flex h-3.5 w-3.5 flex-none items-center justify-center rounded-[3px] border" style={{ borderColor: done ? C.rust : C.dim, background: done ? C.rust : 'transparent' }}>
                      <svg width="9" height="9" viewBox="0 0 10 10" fill="none" stroke="#191918" strokeWidth="1.7" strokeLinecap="round" style={{ opacity: done ? 1 : 0 }}><path d="M2 5.2l2 2L8 3" /></svg>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px]" style={{ fontFamily: 'Archivo, sans-serif', color: done ? C.mut : C.text, textDecoration: done ? 'line-through' : 'none' }}>{tk.title}</div>
                      <div className="mt-1 flex gap-2.5">
                        <span style={mono({ fontSize: 9.5, letterSpacing: '.09em', color: priCol })}>{tk.priority.toUpperCase()}</span>
                        {tk.projectName && <span style={mono({ fontSize: 9.5, letterSpacing: '.09em', color: C.mut })}>{tk.projectName}</span>}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Top customers */}
          {topCustomers.length > 0 && (
            <section style={card}>
              <SectionHead title="Top customers" right={<span className="ml-auto" style={mono({ fontSize: 9.5, letterSpacing: '.1em', color: C.mut })}>BY LIFETIME</span>} />
              <div>
                {topCustomers.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 border-b px-[18px] py-[13px]" style={{ borderColor: C.line2 }}>
                    <span className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-[5px] border" style={{ borderColor: C.line, background: C.panel2, ...mono({ fontSize: 9.5, color: C.sec }) }}>{initials(c.name)}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-medium" style={{ fontFamily: 'Archivo, sans-serif' }}>{c.name}</div>
                      <div className="mt-1.5" style={mono({ fontSize: 9.5, letterSpacing: '.09em', color: C.mut })}>{money(c.total_spent || 0)} LIFETIME</div>
                    </div>
                    <div className="flex flex-none items-end gap-0.5" style={{ height: 18 }}>
                      {[6, 9, 7, 12, 10, 16].map((h, i) => <span key={i} style={{ width: 3, height: h, background: i === 5 ? C.rust : C.dim, borderRadius: 1 }} />)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

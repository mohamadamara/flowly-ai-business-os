'use client'
/* eslint-disable @next/next/no-img-element */

import Link from 'next/link'
import { useEffect, useState } from 'react'

/* ── Palette (from "Flowly Landing v2" design) ── */
const C = {
  bg: '#191918',
  panel: '#222220',
  panel2: '#1e1d1c',
  panel3: '#1d1c1b',
  panel4: '#252423',
  footer: '#1c1b1a',
  text: '#efeae2',
  text2: '#d8d2c9',
  muted: '#a49d94',
  muted2: '#9c968d',
  dim: '#6f6a63',
  dim2: '#8f8a82',
  border: '#3a3935',
  border2: '#2f2e2b',
  border3: '#2b2a28',
  rust: '#b9502c',
  rustHover: '#c9603a',
  rustDim: '#8f6a55',
  green: '#8b9c7d',
}
const MONO = "'JetBrains Mono', ui-monospace, monospace"
const mono = (extra: React.CSSProperties = {}): React.CSSProperties => ({ fontFamily: MONO, ...extra })

/* Buttons → real routes (functionality preserved) */
const R = {
  signup: '/signup',
  login: '/login',
  // "Talk to us" opens the visitor's email client addressed straight to the owner
  sales: 'mailto:mohamadaamara545@gmail.com?subject=Flowly%20-%20Talk%20to%20us',
  phone: 'tel:+972527009593',
  instagram: 'https://www.instagram.com/flowly_tp1?igsh=YXp1d2FnN2dsNXBn&igsi=YXp1d2FnN2dsNXBn&utm_source=qr',
}
const PHONE_DISPLAY = '+972 52-700-9593'

/* ══════════════════════════════════════════════════════════════
   INTERACTIVE DEMO DASHBOARD — the hero mockup, now live.
   Sidebar switches views, the period dropdown works, and the
   in-panel buttons respond (dismiss / navigate / toast).
   ══════════════════════════════════════════════════════════════ */
type NavKey = 'dashboard' | 'leads' | 'bookings' | 'invoices' | 'tasks' | 'conversations'
const NAV: { key: NavKey; label: string; count?: string; badge?: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'leads', label: 'Leads', count: '34' },
  { key: 'bookings', label: 'Bookings', count: '47' },
  { key: 'invoices', label: 'Invoices' },
  { key: 'tasks', label: 'Tasks', badge: '12' },
  { key: 'conversations', label: 'Conversations' },
]
const PERIODS = ['THIS MONTH', 'LAST MONTH', 'THIS WEEK'] as const
type Period = (typeof PERIODS)[number]
const STATS: Record<Period, { rev: string; revd: string; leads: string; book: string; tasks: string }> = {
  'THIS MONTH': { rev: '$18,420', revd: '+14.8% THIS MONTH', leads: '128', book: '47', tasks: '12' },
  'LAST MONTH': { rev: '$16,040', revd: '+8.2% VS PRIOR', leads: '112', book: '41', tasks: '9' },
  'THIS WEEK': { rev: '$4,860', revd: '+3.1% THIS WEEK', leads: '34', book: '12', tasks: '5' },
}
const LEADS = [
  { in: 'DW', name: 'Dana Whitlock', src: 'Website form', score: 82, status: 'HIGH INTENT', sc: C.green },
  { in: 'TS', name: 'Theo Sandberg', src: 'Referral', score: 64, status: 'WARM', sc: C.rustHover },
  { in: 'MP', name: 'Maple Co.', src: 'Instagram DM', score: 48, status: 'NEW', sc: C.muted2 },
  { in: 'RA', name: 'R. Alvarez', src: 'Missed call', score: 71, status: 'WARM', sc: C.rustHover },
  { in: 'PL', name: 'Priya Lang', src: 'Website form', score: 55, status: 'NEW', sc: C.muted2 },
]
const BOOKINGS = [
  { time: 'TODAY 3:30', name: 'Site visit — R. Alvarez', meta: 'CONFIRMED / 45 MIN', c: C.green, active: true },
  { time: 'TODAY 5:00', name: 'Intro call — Maple Co.', meta: 'PENDING REPLY', c: C.muted2 },
  { time: 'TUE 10:00', name: 'Consultation — Dana W.', meta: 'CONFIRMED / 30 MIN', c: C.green },
  { time: 'TUE 2:00', name: 'Open slot', meta: 'AVAILABLE', c: C.dim, dashed: true },
  { time: 'WED 11:00', name: 'Follow-up — Theo S.', meta: 'CONFIRMED', c: C.green },
]
const INVOICES = [
  { id: '#1109', label: 'Northline retainer', amt: '$2,150', status: 'PAID', c: C.green },
  { id: '#1110', label: 'Site build — phase 1', amt: '$6,400', status: 'DUE 3D', c: C.rustHover },
  { id: '#1111', label: 'Maple Co. deposit', amt: '$1,200', status: 'DRAFT', c: C.muted2 },
  { id: '#1112', label: 'Brand refresh', amt: '$3,800', status: 'SENT', c: C.text2 },
  { id: '#1108', label: 'July retainer', amt: '$2,150', status: 'PAID', c: C.green },
]
const TASKS = [
  { id: 't1', label: 'Send follow-up to Dana Whitlock', due: 'DUE TODAY', urgent: true },
  { id: 't2', label: 'Prepare quote #2215 for Maple Co.', due: 'DUE TODAY', urgent: true },
  { id: 't3', label: 'Confirm Tuesday site visit', due: 'DUE TODAY', urgent: true },
  { id: 't4', label: 'Review invoice #1110', due: 'AUG 17', urgent: false },
  { id: 't5', label: 'Update Northline project board', due: 'AUG 18', urgent: false },
  { id: 't6', label: 'Send August summary to owner', due: 'AUG 20', urgent: false },
]
const CONVOS = [
  { in: 'DW', name: 'Dana Whitlock', msg: 'Looks good — can we start Sept 2?', unread: true },
  { in: 'TS', name: 'Theo Sandberg', msg: 'Sending the deposit today.', unread: true },
  { in: 'MP', name: 'Maple Co.', msg: 'Does 5pm still work for you?', unread: true },
  { in: 'RA', name: 'R. Alvarez', msg: 'Thanks — see you Tuesday.', unread: false },
  { in: 'PL', name: 'Priya Lang', msg: 'Can you send the brochure?', unread: false },
]

function panelHead(left: React.ReactNode, right?: React.ReactNode) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 13px', borderBottom: `1px solid ${C.border2}`, ...mono({ fontSize: 10, letterSpacing: '.08em', color: C.dim }) }}>
      <span>{left}</span>{right != null && <span>{right}</span>}
    </div>
  )
}

function DemoDashboard() {
  const [nav, setNav] = useState<NavKey>('dashboard')
  const [period, setPeriod] = useState<Period>('THIS MONTH')
  const [periodOpen, setPeriodOpen] = useState(false)
  const [dismissed, setDismissed] = useState<string[]>([])
  const [done, setDone] = useState<string[]>([])
  const [toast, setToast] = useState<string | null>(null)

  const flash = (msg: string) => { setToast(msg); window.clearTimeout((flash as any)._t); (flash as any)._t = window.setTimeout(() => setToast(null), 2200) }
  const s = STATS[period]
  const title = NAV.find((n) => n.key === nav)!.label

  const navItem = (item: (typeof NAV)[number]) => {
    const active = nav === item.key
    return (
      <button
        key={item.key}
        onClick={() => { setNav(item.key); setPeriodOpen(false) }}
        aria-current={active ? 'page' : undefined}
        style={{
          display: 'flex', alignItems: 'center', gap: 9, padding: '7px 6px', borderRadius: 4, width: '100%', textAlign: 'left', cursor: 'pointer',
          background: active ? '#292927' : 'transparent', color: active ? '#f1ece4' : C.muted2, border: 'none', ...mono({ fontSize: 11.5 }), transition: 'background .15s ease, color .15s ease',
        }}
        onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background = '#252423'; e.currentTarget.style.color = C.text } }}
        onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.muted2 } }}
      >
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: active ? C.rustHover : C.border, flex: 'none' }} />
        {item.label}
        <span style={{ flex: 1 }} />
        {item.count && <span style={{ color: C.dim }}>{item.count}</span>}
        {item.badge && <span style={{ background: C.rust, color: '#f8f3ec', borderRadius: 3, padding: '1px 5px', fontSize: 9.5 }}>{item.badge}</span>}
      </button>
    )
  }

  const miniBtn = (label: string, onClick: () => void, primary = false): React.ReactNode => (
    <button onClick={onClick} style={{ cursor: 'pointer', ...mono({ fontSize: 10.5, letterSpacing: '.06em' }), borderRadius: 4, padding: '6px 10px', ...(primary ? { background: C.rust, color: '#f8f3ec', border: '1px solid rgba(255,255,255,.16)' } : { color: C.muted, background: 'transparent', border: `1px solid ${C.border}` }) }}>{label}</button>
  )

  /* ── per-view content ── */
  function renderMain() {
    if (nav === 'dashboard') {
      return (
        <>
          {/* KPIs (react to the period dropdown) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', borderBottom: `1px solid ${C.border}` }}>
            {[
              ['REVENUE', s.rev, s.revd, C.green],
              ['LEADS', s.leads, '34 NEW THIS WEEK', C.muted2],
              ['BOOKINGS', s.book, '82% CONFIRMED', C.muted2],
              ['TASKS', s.tasks, '3 DUE TODAY', C.rustHover],
            ].map(([label, value, sub, subc], i) => (
              <div key={label} style={{ padding: '18px 22px', borderRight: i < 3 ? `1px solid ${C.border}` : undefined }}>
                <div style={mono({ fontSize: 10, letterSpacing: '.1em', color: C.dim })}>{label}</div>
                <div style={mono({ fontSize: 26, fontWeight: 500, marginTop: 10, letterSpacing: '-.02em' })}>{value}{label === 'TASKS' && <span style={{ fontSize: 13, color: C.dim }}> OPEN</span>}</div>
                <div style={mono({ fontSize: 10, letterSpacing: '.06em', color: subc, marginTop: 7 })}>{sub}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.25fr) minmax(0,1fr)' }}>
            {/* left: AI ops + activity */}
            <div style={{ borderRight: `1px solid ${C.border}` }}>
              <div style={{ padding: '16px 22px 18px', borderBottom: `1px solid ${C.border}` }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <div style={mono({ fontSize: 10, letterSpacing: '.1em', color: C.dim })}>FLOWLY AI / OPERATIONS</div>
                  <div style={mono({ fontSize: 10, color: C.dim })}>{2 - dismissed.length} RECOMMENDATIONS</div>
                </div>
                {!dismissed.includes('rec1') && (
                  <div style={{ marginTop: 14, border: `1px solid ${C.border}`, borderLeft: `1px solid ${C.rust}`, borderRadius: 5, background: C.panel4, padding: '13px 15px' }}>
                    <div style={{ fontSize: 13.5, lineHeight: 1.5, color: C.text }}>3 leads have not received a follow-up in the last 24 hours.</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      {miniBtn('FOLLOW UP', () => { setDismissed((d) => [...d, 'rec1']); flash('Follow-up sequence sent to 3 leads') }, true)}
                      {miniBtn('VIEW LEADS', () => setNav('leads'))}
                    </div>
                  </div>
                )}
                {!dismissed.includes('rec2') && (
                  <div style={{ marginTop: 10, border: `1px solid ${C.border}`, borderRadius: 5, background: C.panel4, padding: '13px 15px' }}>
                    <div style={{ fontSize: 13.5, lineHeight: 1.5, color: C.text2 }}>Your Tuesday schedule has 2 unused appointment slots.</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
                      {miniBtn('FILL SLOTS', () => { setNav('bookings'); flash('Opening the booking calendar') })}
                      <button onClick={() => setDismissed((d) => [...d, 'rec2'])} style={{ cursor: 'pointer', ...mono({ fontSize: 10.5, letterSpacing: '.06em', color: C.dim }), background: 'transparent', border: 'none', padding: '6px 4px' }}>DISMISS</button>
                    </div>
                  </div>
                )}
                {dismissed.length === 2 && (
                  <div style={{ marginTop: 14, ...mono({ fontSize: 11, color: C.dim }) }}>● ALL CAUGHT UP / NO OPEN RECOMMENDATIONS</div>
                )}
              </div>
              <div style={{ padding: '16px 22px 20px' }}>
                <div style={mono({ fontSize: 10, letterSpacing: '.1em', color: C.dim, marginBottom: 12 })}>CUSTOMER ACTIVITY</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {[
                    ['02:41 PM', 'Dana Whitlock replied to quote #2214', 'RESPONDED', C.green],
                    ['01:58 PM', 'Follow-up sequence sent to 6 leads', 'AI ACTION', C.rustHover],
                    ['12:20 PM', 'Invoice #1109 paid — $2,150', 'SETTLED', C.green],
                    ['11:02 AM', 'New lead from website form', 'CAPTURED', C.muted2],
                  ].map(([time, text, tag, tagc], i, arr) => (
                    <div key={i as number} style={{ display: 'grid', gridTemplateColumns: '76px minmax(0,1fr) 96px', gap: 12, padding: '9px 0', borderBottom: i < arr.length - 1 ? `1px solid ${C.border3}` : undefined, ...mono({ fontSize: 11 }), alignItems: 'center' }}>
                      <span style={{ color: C.dim }}>{time}</span>
                      <span style={{ color: C.text2, fontFamily: 'Archivo, sans-serif', fontSize: 13 }}>{text}</span>
                      <span style={{ color: tagc, textAlign: 'right' }}>{tag}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* right: bookings + conversations */}
            <div>
              <div style={{ padding: '16px 22px 18px', borderBottom: `1px solid ${C.border}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', ...mono({ fontSize: 10, letterSpacing: '.1em', color: C.dim, marginBottom: 12 }) }}><span>UPCOMING BOOKINGS</span><button onClick={() => setNav('bookings')} style={{ cursor: 'pointer', background: 'transparent', border: 'none', ...mono({ fontSize: 10, letterSpacing: '.1em', color: C.rustHover }) }}>VIEW ALL →</button></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {BOOKINGS.slice(0, 3).map((b) => (
                    <div key={b.time} style={{ display: 'flex', alignItems: 'center', gap: 11, border: b.dashed ? `1px dashed ${C.border}` : `1px solid ${C.border}`, borderRadius: 5, padding: '10px 12px', background: b.active ? C.panel4 : 'transparent' }}>
                      <span style={mono({ fontSize: 11, color: b.c })}>{b.time.replace('TODAY ', '')}</span>
                      <div style={{ minWidth: 0 }}><div style={{ fontSize: 12.5, color: C.text }}>{b.name}</div><div style={mono({ fontSize: 10, color: C.dim, marginTop: 3 })}>{b.meta}</div></div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ padding: '16px 22px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', ...mono({ fontSize: 10, letterSpacing: '.1em', color: C.dim, marginBottom: 12 }) }}><span>RECENT CONVERSATIONS</span><span style={{ color: C.rustHover }}>3 UNREAD</span></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                  {CONVOS.slice(0, 3).map((c) => (
                    <button key={c.name} onClick={() => setNav('conversations')} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0 }}>
                      <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#2f2d2b', border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono({ fontSize: 9.5, color: '#c2bcb3' }), flex: 'none' }}>{c.in}</span>
                      <div style={{ minWidth: 0 }}><div style={{ fontSize: 12.5, color: C.text }}>{c.name}</div><div style={{ fontSize: 12, color: C.dim2, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.msg}</div></div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )
    }

    if (nav === 'leads') {
      return (
        <div style={{ padding: 22 }}>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, background: C.panel }}>
            {panelHead('ALL LEADS / SCORED', '34 NEW')}
            {LEADS.map((l, i) => (
              <div key={l.name} style={{ display: 'grid', gridTemplateColumns: '26px minmax(0,1.2fr) minmax(0,1fr) 96px', gap: 12, alignItems: 'center', padding: '12px 14px', borderBottom: i < LEADS.length - 1 ? `1px solid ${C.border2}` : undefined }}>
                <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#2f2d2b', border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono({ fontSize: 9.5, color: '#c2bcb3' }) }}>{l.in}</span>
                <div style={{ minWidth: 0 }}><div style={{ fontSize: 13, color: C.text }}>{l.name}</div><div style={mono({ fontSize: 10, color: C.dim, marginTop: 2 })}>{l.src.toUpperCase()}</div></div>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ flex: 1, height: 3, background: C.border2, borderRadius: 2 }}><span style={{ display: 'block', height: 3, width: `${l.score}%`, background: l.score > 70 ? C.rust : '#7f7a72', borderRadius: 2 }} /></span><span style={mono({ fontSize: 10.5, color: C.muted2 })}>{l.score}</span></span>
                <span style={mono({ fontSize: 10, letterSpacing: '.06em', color: l.sc, textAlign: 'right' })}>{l.status}</span>
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (nav === 'bookings') {
      return (
        <div style={{ padding: 22 }}>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, background: C.panel }}>
            {panelHead('SCHEDULE / THIS WEEK', '47 TOTAL')}
            <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {BOOKINGS.map((b) => (
                <div key={b.time} style={{ display: 'flex', alignItems: 'center', gap: 14, border: b.dashed ? `1px dashed ${C.border}` : `1px solid ${C.border}`, borderRadius: 5, padding: '12px 14px', background: b.active ? C.panel4 : 'transparent' }}>
                  <span style={mono({ fontSize: 11, color: b.c, width: 92 })}>{b.time}</span>
                  <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: 13, color: C.text }}>{b.name}</div><div style={mono({ fontSize: 10, color: C.dim, marginTop: 3 })}>{b.meta}</div></div>
                  {b.dashed && miniBtn('FILL', () => flash('Slot offered to waitlist'))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    }

    if (nav === 'invoices') {
      return (
        <div style={{ padding: 22 }}>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, background: C.panel }}>
            {panelHead('INVOICES / AUGUST', s.rev)}
            {INVOICES.map((inv, i) => (
              <div key={inv.id} style={{ display: 'grid', gridTemplateColumns: '74px minmax(0,1fr) 90px 84px', gap: 10, padding: '13px 14px', borderBottom: i < INVOICES.length - 1 ? `1px solid ${C.border2}` : undefined, ...mono({ fontSize: 11 }), alignItems: 'center' }}>
                <span style={{ color: C.dim }}>{inv.id}</span>
                <span style={{ color: C.text2, fontFamily: 'Archivo, sans-serif', fontSize: 13 }}>{inv.label}</span>
                <span style={{ color: C.text, textAlign: 'right' }}>{inv.amt}</span>
                <span style={{ color: inv.c, textAlign: 'right' }}>{inv.status}</span>
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (nav === 'tasks') {
      return (
        <div style={{ padding: 22 }}>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, background: C.panel }}>
            {panelHead('TASKS / OPEN', `${TASKS.length - done.length} REMAINING`)}
            {TASKS.map((tk, i) => {
              const isDone = done.includes(tk.id)
              return (
                <button key={tk.id} onClick={() => setDone((d) => (d.includes(tk.id) ? d.filter((x) => x !== tk.id) : [...d, tk.id]))} style={{ width: '100%', textAlign: 'left', cursor: 'pointer', background: 'transparent', border: 'none', display: 'grid', gridTemplateColumns: '20px minmax(0,1fr) 92px', gap: 12, alignItems: 'center', padding: '13px 14px', borderBottom: i < TASKS.length - 1 ? `1px solid ${C.border2}` : undefined }}>
                  <span style={{ width: 16, height: 16, borderRadius: 4, border: `1px solid ${isDone ? C.green : C.border}`, background: isDone ? C.green : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#191918', fontSize: 11, fontWeight: 700 }}>{isDone ? '✓' : ''}</span>
                  <span style={{ fontSize: 13, color: isDone ? C.dim : C.text, textDecoration: isDone ? 'line-through' : 'none' }}>{tk.label}</span>
                  <span style={mono({ fontSize: 10, letterSpacing: '.06em', color: isDone ? C.dim : tk.urgent ? C.rustHover : C.muted2, textAlign: 'right' })}>{isDone ? 'DONE' : tk.due}</span>
                </button>
              )
            })}
          </div>
        </div>
      )
    }

    // conversations
    return (
      <div style={{ padding: 22 }}>
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, background: C.panel }}>
          {panelHead('CONVERSATIONS', <span style={{ color: C.rustHover }}>3 UNREAD</span>)}
          <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {CONVOS.map((c) => (
              <div key={c.name} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ width: 30, height: 30, borderRadius: '50%', background: '#2f2d2b', border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono({ fontSize: 10, color: '#c2bcb3' }), flex: 'none' }}>{c.in}</span>
                <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontSize: 13, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>{c.name}{c.unread && <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.rustHover }} />}</div><div style={{ fontSize: 12.5, color: C.dim2, marginTop: 2 }}>{c.msg}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-12 lg:mt-[72px]" style={{ position: 'relative', border: `1px solid ${C.border}`, borderRadius: 8, background: C.panel, overflow: 'hidden' }}>
      {/* browser chrome */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: `1px solid ${C.border}`, ...mono({ fontSize: 10.5, letterSpacing: '.06em', color: C.dim }) }}>
        <span style={{ display: 'flex', gap: 5 }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: C.border, display: 'block' }} />)}</span>
        <span style={{ marginLeft: 8 }}>app.flowly.com/{nav}</span>
        <span style={{ flex: 1 }} />
        <span className="hidden sm:inline">SYNCED 02:41 AGO</span>
        <span style={{ color: C.green }}>● AI STATUS / ACTIVE</span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '196px minmax(0,1fr)', minWidth: 900 }}>
          {/* sidebar */}
          <aside style={{ borderRight: `1px solid ${C.border}`, padding: '18px 14px', background: C.panel2, minHeight: 520 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '0 6px 16px', borderBottom: `1px solid ${C.border2}`, marginBottom: 14 }}>
              <img src="/flowly-mark-rust.png" alt="" style={{ height: 15, width: 'auto', display: 'block', flex: 'none' }} />
              <div style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '.02em' }}>Northline Studio</div>
            </div>
            <div style={mono({ fontSize: 9.5, letterSpacing: '.12em', color: C.dim, padding: '0 6px 9px' })}>WORKSPACE</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{NAV.map(navItem)}</div>
            <div style={mono({ fontSize: 9.5, letterSpacing: '.12em', color: C.dim, padding: '22px 6px 9px' })}>AUTOMATIONS</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, ...mono({ fontSize: 11.5, color: C.muted2 }) }}>
              <button onClick={() => flash('Follow-up engine is running')} style={{ textAlign: 'left', cursor: 'pointer', background: 'transparent', border: 'none', color: C.muted2, padding: '7px 6px', ...mono({ fontSize: 11.5 }) }}>Follow-up engine</button>
              <button onClick={() => flash('Booking reminders active')} style={{ textAlign: 'left', cursor: 'pointer', background: 'transparent', border: 'none', color: C.muted2, padding: '7px 6px', ...mono({ fontSize: 11.5 }) }}>Booking reminders</button>
              <div style={{ padding: '7px 6px', color: C.dim }}>+ New workflow</div>
            </div>
          </aside>

          {/* main */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 22px', borderBottom: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '-.01em' }}>{title}</div>
              <div style={mono({ fontSize: 10.5, color: C.dim, letterSpacing: '.06em' })}>AUG 15 / WEEK 33</div>
              <span style={{ flex: 1 }} />
              <div style={{ position: 'relative' }}>
                <button onClick={() => setPeriodOpen((o) => !o)} aria-expanded={periodOpen} style={{ cursor: 'pointer', ...mono({ fontSize: 10.5, color: C.muted2 }), background: 'transparent', border: `1px solid ${C.border}`, borderRadius: 4, padding: '5px 9px' }}>{period} ▾</button>
                {periodOpen && (
                  <div style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 5, minWidth: 130, border: `1px solid ${C.border}`, borderRadius: 5, background: C.panel4, boxShadow: '0 8px 24px rgba(0,0,0,.4)', overflow: 'hidden' }}>
                    {PERIODS.map((p) => (
                      <button key={p} onClick={() => { setPeriod(p); setPeriodOpen(false) }} style={{ display: 'block', width: '100%', textAlign: 'left', cursor: 'pointer', background: p === period ? '#2f2d2b' : 'transparent', border: 'none', color: p === period ? C.text : C.muted2, padding: '8px 11px', ...mono({ fontSize: 10.5, letterSpacing: '.04em' }) }}>{p}</button>
                    ))}
                  </div>
                )}
              </div>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: '#2f2d2b', border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono({ fontSize: 9.5, color: '#c2bcb3' }) }}>MR</span>
            </div>
            {renderMain()}
          </div>
        </div>
      </div>

      {/* toast */}
      {toast && (
        <div style={{ position: 'absolute', bottom: 16, right: 16, zIndex: 10, display: 'flex', alignItems: 'center', gap: 9, background: C.panel4, border: `1px solid ${C.border}`, borderLeft: `2px solid ${C.rust}`, borderRadius: 6, padding: '10px 14px', boxShadow: '0 10px 30px rgba(0,0,0,.45)', ...mono({ fontSize: 11, letterSpacing: '.02em', color: C.text }) }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.green, flex: 'none' }} />{toast}
        </div>
      )}
    </div>
  )
}

/* Primary + secondary CTA button (rendered as Link) */
function CTA({ href, children, variant = 'primary' }: { href: string; children: React.ReactNode; variant?: 'primary' | 'ghost' }) {
  const base: React.CSSProperties = {
    fontFamily: MONO, fontSize: 12.5, letterSpacing: '.04em', borderRadius: 6, padding: '13px 20px',
    display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'all .18s ease', whiteSpace: 'nowrap',
  }
  const style: React.CSSProperties = variant === 'primary'
    ? { ...base, fontWeight: 500, color: '#f8f3ec', background: C.rust, border: '1px solid rgba(255,255,255,.2)' }
    : { ...base, color: C.text2, background: 'transparent', border: `1px solid ${C.border}` }
  return (
    <Link
      href={href}
      style={style}
      onMouseEnter={(e) => { if (variant === 'primary') e.currentTarget.style.background = C.rustHover; else e.currentTarget.style.borderColor = '#5a5852' }}
      onMouseLeave={(e) => { if (variant === 'primary') e.currentTarget.style.background = C.rust; else e.currentTarget.style.borderColor = C.border }}
    >
      {children}
    </Link>
  )
}

/* ── Workflow graph data ── */
const NODES = [
  { num: '01', label: 'NEW LEAD', kind: 'TRIGGER', meta: '11:02 AM' },
  { num: '02', label: 'AI QUALIFIES', kind: 'AI ACTION', meta: '0.4s' },
  { num: '03', label: 'FOLLOW-UP', kind: 'AUTOMATION', meta: '6 SENT' },
  { num: '04', label: 'BOOKING', kind: 'USER ACTION', meta: 'TUE 3:30' },
  { num: '05', label: 'CUSTOMER', kind: 'COMPLETED', meta: 'ONBOARDED' },
  { num: '06', label: 'INVOICE', kind: 'AUTOMATION', meta: '#1109' },
  { num: '07', label: 'REVENUE', kind: 'COMPLETED', meta: '$2,150' },
]
const STATUS = [
  'LEAD CAPTURED / WEBSITE FORM',
  'AI PROCESSING / SCORING INTENT',
  'AI ACTION COMPLETE / FOLLOW-UP SENT',
  'BOOKING CONFIRMED / TUE 3:30 PM',
  'CUSTOMER ACTIVE / ACCOUNT OPEN',
  'INVOICE ISSUED / AWAITING PAYMENT',
  'PAYMENT SETTLED / WORKFLOW COMPLETE',
]
type RoleCard = { initials: string; name: string; role: string }
const TOP: Record<number, RoleCard> = { 0: { initials: 'OW', name: 'Owner', role: 'NORTHLINE' }, 3: { initials: 'TS', name: 'Theo S.', role: 'SALES' } }
const BOT: Record<number, RoleCard> = { 1: { initials: 'AI', name: 'Flowly AI', role: 'AUTOMATION' }, 4: { initials: 'DW', name: 'Dana W.', role: 'CUSTOMER' }, 6: { initials: 'PL', name: 'Priya L.', role: 'OPS / FINANCE' } }

function WorkflowGraph() {
  const [active, setActive] = useState(2)
  const [paused, setPaused] = useState(false)
  const accent = C.rustHover

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setActive((a) => (a + 1) % NODES.length), 2400)
    return () => clearInterval(t)
  }, [paused])

  const roleCard = (r: RoleCard) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9, border: `1px solid ${C.border}`, borderRadius: 5, padding: '8px 10px', background: C.panel }}>
      <span style={{ width: 24, height: 24, borderRadius: '50%', background: '#2f2d2b', border: '1px solid #45433e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 9.5, color: '#c2bcb3', flex: 'none' }}>{r.initials}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 11.5, fontWeight: 500, color: '#e6e1d9' }}>{r.name}</div>
        <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: '.06em', color: C.dim }}>{r.role}</div>
      </div>
    </div>
  )

  return (
    <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, background: C.panel3, padding: '26px 26px 22px', overflowX: 'auto' }} onMouseLeave={() => setPaused(false)}>
      <div style={{ minWidth: 1140 }}>
        {/* top role row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 14, marginBottom: 16 }}>
          {NODES.map((_, i) => (
            <div key={i} style={{ minHeight: 56 }}>
              {TOP[i] && (
                <>
                  {roleCard(TOP[i])}
                  <div style={{ height: 14, width: 1, background: C.border, margin: '0 auto' }} />
                </>
              )}
            </div>
          ))}
        </div>

        {/* node row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 14, alignItems: 'stretch' }}>
          {NODES.map((n, i) => {
            const isDone = i < active, on = i === active
            const border = on ? 'rgba(201,96,58,.6)' : isDone ? '#45433e' : '#32302d'
            const bg = on ? '#262321' : C.panel
            const fg = on ? '#f4efe7' : isDone ? '#ded8cf' : '#8d887f'
            const kindFg = on ? accent : isDone ? C.green : C.dim
            const dot = on ? accent : isDone ? C.green : C.border
            const line = i === 6 ? 'transparent' : isDone ? '#4a4843' : on ? accent : C.border2
            return (
              <div key={i} onMouseEnter={() => { setActive(i); setPaused(true) }} style={{ position: 'relative', border: `1px solid ${border}`, borderRadius: 6, background: bg, padding: '13px 12px 14px', cursor: 'default', transition: 'all .3s ease' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: '.1em', color: C.dim }}>{n.num}</span>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot, transition: 'background .3s ease' }} />
                </div>
                <div style={{ fontFamily: MONO, fontSize: 12, letterSpacing: '.04em', color: fg, lineHeight: 1.35 }}>{n.label}</div>
                <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: '.06em', color: kindFg, marginTop: 12 }}>{n.kind}</div>
                <div style={{ fontFamily: MONO, fontSize: 9.5, color: '#5f5b55', marginTop: 5 }}>{n.meta}</div>
                <div style={{ position: 'absolute', top: '50%', right: -15, width: 14, height: 1, background: line }} />
                <div style={{ position: 'absolute', top: '50%', right: -15, width: 4, height: 4, borderTop: `1px solid ${line}`, borderRight: `1px solid ${line}`, transform: 'translate(9px,-2.5px) rotate(45deg)' }} />
              </div>
            )
          })}
        </div>

        {/* bottom role row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 14, marginTop: 16 }}>
          {NODES.map((_, i) => (
            <div key={i} style={{ minHeight: 52 }}>
              {BOT[i] && (
                <>
                  <div style={{ height: 14, width: 1, background: C.border, margin: '0 auto' }} />
                  {roleCard(BOT[i])}
                </>
              )}
            </div>
          ))}
        </div>

        {/* legend + status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: 24, paddingTop: 16, borderTop: `1px solid ${C.border2}`, fontFamily: MONO, fontSize: 10, letterSpacing: '.08em', color: C.dim }}>
          <span style={{ color: accent }}>● {STATUS[active]}</span>
          <span style={{ flex: 1 }} />
          <span>COMPLETED</span><span style={{ width: 16, height: 1, background: '#4a4843' }} />
          <span>IN PROGRESS</span><span style={{ width: 16, height: 1, background: C.rust }} />
          <span>PENDING</span><span style={{ width: 16, height: 1, background: C.border2 }} />
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div style={{ background: C.bg, color: C.text, fontFamily: 'Archivo, Helvetica, sans-serif', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* ── HEADER ── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 30, background: C.bg, borderBottom: `1px solid ${C.border}` }}>
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-5 lg:gap-11 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/flowly-mark-cream.png" alt="Flowly" style={{ height: 19, width: 'auto', display: 'block' }} />
            <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: '.14em' }}>FLOWLY</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex" style={mono({ fontSize: 11.5, letterSpacing: '.06em', color: C.muted2 })}>
            <a href="#product" style={{ color: C.muted2 }}>PRODUCT</a>
            <a href="#solutions" style={{ color: C.muted2 }}>SOLUTIONS</a>
            <a href="#pricing" style={{ color: C.muted2 }}>PRICING</a>
            <a href="#resources" style={{ color: C.muted2 }}>RESOURCES</a>
          </nav>
          <div style={{ flex: 1 }} />
          <div className="hidden items-center gap-1.5 lg:flex" style={mono({ fontSize: 10.5, color: C.dim, border: `1px solid ${C.border}`, borderRadius: 4, padding: '5px 9px' })}>⌘ K<span style={{ letterSpacing: '.06em' }}>SEARCH</span></div>
          <Link href={R.login} className="hidden sm:inline" style={mono({ fontSize: 11.5, letterSpacing: '.06em', color: C.muted2 })}>LOG IN</Link>
          <CTA href={R.signup}>GET STARTED</CTA>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="mx-auto max-w-[1280px] px-5 lg:px-10">
        <div className="grid grid-cols-1 gap-6 pt-16 lg:grid-cols-12 lg:gap-6 lg:pt-[104px]">
          <div className="lg:col-span-8">
            <h1 className="text-[46px] leading-[0.96] sm:text-[64px] lg:text-[86px] lg:leading-[.94]" style={{ margin: 0, fontWeight: 700, letterSpacing: '-.04em', textWrap: 'balance' }}>
              Run your business.<br /><span style={{ color: '#a49d94' }}>Let Flowly handle the flow.</span>
            </h1>
          </div>
          <div className="self-end pb-2 lg:col-span-4 lg:col-start-9">
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: C.muted }}>Flowly brings leads, customers, bookings, tasks, invoices, and follow-ups into one intelligent workspace.</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <CTA href={R.signup}>START WITH FLOWLY →</CTA>
            </div>
            <div className="mt-5" style={mono({ fontSize: 10.5, letterSpacing: '.08em', color: C.dim, lineHeight: 1.9 })}>BUILT FOR SMALL TEAMS / ZERO COMPLEXITY /<br />ONE WORKSPACE</div>
          </div>
        </div>

        {/* interactive demo dashboard */}
        <DemoDashboard />
      </section>

      {/* ── SOLUTIONS / WORKFLOW ── */}
      <section id="solutions" className="mx-auto max-w-[1280px] px-5 py-24 lg:px-10 lg:pb-24 lg:pt-[104px]">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="text-[32px] sm:text-[44px]" style={{ margin: 0, fontWeight: 700, letterSpacing: '-.035em' }}>From first message to money in.</h2>
          <span style={mono({ fontSize: 10.5, letterSpacing: '.1em', color: C.dim })}>WORKFLOW / LIVE VIEW</span>
        </div>
        <p style={{ margin: '0 0 40px', fontSize: 15.5, color: C.muted, maxWidth: '60ch' }}>One graph runs the whole business: Flowly triggers on real events, decides what happens next, and hands each step to the right person.</p>
        <WorkflowGraph />
      </section>

      {/* ── PRODUCT / CORE CAPABILITIES ── */}
      <section id="product" style={{ borderTop: `1px solid ${C.border}` }}>
        <div className="mx-auto max-w-[1280px] px-5 lg:px-10">
          <div className="grid grid-cols-1 gap-6 pt-16 lg:grid-cols-12 lg:pb-6 lg:pt-20">
            <div className="lg:col-span-5">
              <div style={mono({ fontSize: 11, letterSpacing: '.14em', color: C.rustDim, marginBottom: 22 })}>CORE CAPABILITIES / 02</div>
              <h2 className="text-[32px] sm:text-[44px]" style={{ margin: 0, lineHeight: 1.02, fontWeight: 700, letterSpacing: '-.035em' }}>Four moves. Nothing decorative.</h2>
            </div>
            <div className="self-end lg:col-span-5 lg:col-start-8">
              <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.6, color: C.muted }}>Every capability ships as working surface area — not a promise. Below each one is the exact fragment of Flowly that does the job.</p>
            </div>
          </div>

          <div style={{ borderTop: `1px solid ${C.border}` }}>
            {[
              {
                n: '01', title: 'Capture', desc: 'Capture leads from forms, messages, calls, and other channels — deduplicated and attributed on arrival.',
                panel: (
                  <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, background: C.panel }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 13px', borderBottom: `1px solid ${C.border2}`, ...mono({ fontSize: 10, letterSpacing: '.08em', color: C.dim }) }}><span>INBOX / SOURCES</span><span>34 NEW</span></div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 1, background: C.border2 }}>
                      {[['Website form', '18'], ['Missed calls', '7'], ['Instagram DM', '6'], ['Referrals', '3']].map(([src, c]) => (
                        <div key={src} style={{ background: C.panel, padding: '11px 13px', ...mono({ fontSize: 11, color: C.text2 }), display: 'flex', justifyContent: 'space-between' }}><span>{src}</span><span style={{ color: C.dim }}>{c}</span></div>
                      ))}
                    </div>
                  </div>
                ),
              },
              {
                n: '02', title: 'Understand', desc: 'Flowly analyzes customer activity and identifies opportunities — with the reasoning shown, not hidden.',
                panel: (
                  <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, background: C.panel }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 13px', borderBottom: `1px solid ${C.border2}`, ...mono({ fontSize: 10, letterSpacing: '.08em', color: C.dim }) }}><span>LEAD SCORE / D. WHITLOCK</span><span style={{ color: C.green }}>HIGH INTENT</span></div>
                    <div style={{ padding: 13 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, ...mono({ fontSize: 10.5, color: C.muted2 }) }}>
                        {[['QUOTE VIEWED 3×', '82%', C.rust], ['REPLY SPEED', '64%', '#7f7a72'], ['BUDGET FIT', '48%', '#7f7a72']].map(([l, w, col]) => (
                          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ width: 112 }}>{l}</span><span style={{ flex: 1, height: 3, background: C.border2, borderRadius: 2 }}><span style={{ display: 'block', height: 3, width: w as string, background: col as string, borderRadius: 2 }} /></span></div>
                        ))}
                      </div>
                      <div style={{ marginTop: 13, paddingTop: 11, borderTop: `1px solid ${C.border2}`, ...mono({ fontSize: 10, color: C.dim }) }}>WHY / OPENED QUOTE TWICE AFTER HOURS</div>
                    </div>
                  </div>
                ),
              },
              {
                n: '03', title: 'Automate', desc: 'Automate follow-ups, reminders, bookings, and repetitive tasks — with a plain-language rule you can read back.',
                panel: (
                  <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, background: C.panel }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 13px', borderBottom: `1px solid ${C.border2}`, ...mono({ fontSize: 10, letterSpacing: '.08em', color: C.dim }) }}><span>FOLLOW-UP ENGINE</span><span style={{ color: C.green }}>● RUNNING</span></div>
                    <div style={{ padding: 13, ...mono({ fontSize: 11, lineHeight: 1.9, color: C.muted }) }}>
                      <div>WHEN <span style={{ color: C.text2 }}>lead has no reply in 24h</span></div>
                      <div>THEN <span style={{ color: '#d8825f' }}>send follow-up #1</span></div>
                      <div>IF STILL QUIET <span style={{ color: C.text2 }}>assign to Theo</span></div>
                      <div style={{ marginTop: 11, paddingTop: 10, borderTop: `1px solid ${C.border2}`, color: C.dim }}>LAST RUN 01:58 PM / 6 SENT / 0 FAILED</div>
                    </div>
                  </div>
                ),
              },
              {
                n: '04', title: 'Convert', desc: 'Turn conversations into customers and customers into revenue, with invoices and payment state in the same place.', last: true,
                panel: (
                  <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, background: C.panel }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 13px', borderBottom: `1px solid ${C.border2}`, ...mono({ fontSize: 10, letterSpacing: '.08em', color: C.dim }) }}><span>INVOICES / AUGUST</span><span>$18,420</span></div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {[['#1109', 'Northline retainer', 'PAID', C.green], ['#1110', 'Site build — phase 1', 'DUE 3D', C.rustHover], ['#1111', 'Maple Co. deposit', 'DRAFT', C.muted2]].map(([id, label, tag, tagc], i, arr) => (
                        <div key={id} style={{ display: 'grid', gridTemplateColumns: '74px minmax(0,1fr) 84px', gap: 10, padding: '10px 13px', borderBottom: i < arr.length - 1 ? `1px solid ${C.border2}` : undefined, ...mono({ fontSize: 11 }) }}><span style={{ color: C.dim }}>{id}</span><span style={{ color: C.text2 }}>{label}</span><span style={{ color: tagc, textAlign: 'right' }}>{tag}</span></div>
                      ))}
                    </div>
                  </div>
                ),
              },
            ].map((row) => (
              <div key={row.n} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[88px_minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-8" style={{ padding: '34px 0', borderBottom: row.last ? undefined : `1px solid ${C.border2}` }}>
                <div style={mono({ fontSize: 11, letterSpacing: '.1em', color: C.rustDim })}>{row.n}</div>
                <div>
                  <h3 style={{ margin: '0 0 10px', fontSize: 26, fontWeight: 600, letterSpacing: '-.025em' }}>{row.title}</h3>
                  <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: C.muted, maxWidth: '44ch' }}>{row.desc}</p>
                </div>
                {row.panel}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING / CTA ── */}
      <section id="pricing" style={{ borderTop: `1px solid ${C.border}` }}>
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-end gap-8 px-5 py-20 lg:grid-cols-12 lg:px-10 lg:py-24">
          <div className="lg:col-span-7">
            <h2 className="text-[38px] sm:text-[52px]" style={{ margin: 0, lineHeight: 1, fontWeight: 700, letterSpacing: '-.04em' }}>Less busywork.<br />More business.</h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <div style={mono({ fontSize: 10.5, letterSpacing: '.08em', color: C.dim, lineHeight: 1.9, marginBottom: 20 })}>FREE FOR 14 DAYS / NO CARD /<br />SETUP IN ONE AFTERNOON</div>
            <div className="flex flex-wrap gap-2.5">
              <CTA href={R.signup}>START WITH FLOWLY →</CTA>
              <CTA href={R.sales} variant="ghost">TALK TO US</CTA>
            </div>
            <div style={mono({ fontSize: 10.5, letterSpacing: '.06em', color: C.dim, marginTop: 14 })}>
              OR CALL{' '}
              <a href={R.phone} style={{ color: C.text2 }} onMouseEnter={(e) => (e.currentTarget.style.color = C.rustHover)} onMouseLeave={(e) => (e.currentTarget.style.color = C.text2)}>{PHONE_DISPLAY}</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer id="resources" style={{ borderTop: `1px solid ${C.border}`, background: C.footer }}>
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-5 py-11 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-4">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img src="/flowly-mark-cream.png" alt="Flowly" style={{ height: 22, width: 'auto', display: 'block' }} />
              <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: '.14em' }}>FLOWLY</span>
            </div>
            <div style={{ fontSize: 14, color: C.dim2, marginTop: 12 }}>Less busywork. More business.</div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 lg:col-span-7 lg:col-start-6" style={mono({ fontSize: 11, letterSpacing: '.06em', color: C.muted2 })}>
            <a href="#product" style={{ color: C.muted2 }}>PRODUCT</a>
            <a href="#solutions" style={{ color: C.muted2 }}>SOLUTIONS</a>
            <a href="#pricing" style={{ color: C.muted2 }}>PRICING</a>
            <a href="#resources" style={{ color: C.muted2 }}>RESOURCES</a>
            <a href={R.instagram} target="_blank" rel="noopener noreferrer" style={{ color: C.muted2 }}>COMPANY</a>
          </div>
          <div className="lg:col-span-12" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, paddingTop: 16, borderTop: `1px solid ${C.border2}`, ...mono({ fontSize: 10, letterSpacing: '.08em', color: C.dim }) }}>
            <span>© 2026 FLOWLY</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: C.green, display: 'inline-block' }} />SYSTEM STATUS / OPERATIONAL</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

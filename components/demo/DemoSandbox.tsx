'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  DollarSign, Users, FolderKanban, CheckSquare, Search, Check, Plus, X, CalendarDays,
  FileText, FileSpreadsheet, FileImage, Presentation, Paperclip,
} from 'lucide-react'

const C = { card: '#0D1326', primary: '#5B7CFF', secondary: '#8A5BFF', accent: '#00D4FF', sub: '#B4BBD0', success: '#22C55E', border: 'rgba(255,255,255,0.08)' }
const BRAND = 'linear-gradient(120deg, #5B7CFF 0%, #8A5BFF 55%, #00D4FF 120%)'
const EASE = [0.16, 1, 0.3, 1] as const

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border p-4" style={{ borderColor: C.border, background: 'rgba(5,8,22,0.55)' }}>{children}</div>
}

/* ── Dashboard: tick tasks off and watch the "Tasks due" stat react ── */
function SandboxDashboard() {
  const [tasks, setTasks] = useState([
    { t: 'Send proposal', c: '#EF4444', done: false },
    { t: 'Review assets', c: '#F59E0B', done: false },
    { t: 'Invoice follow-up', c: '#22C55E', done: false },
  ])
  const due = tasks.filter((x) => !x.done).length

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        {[
          { l: 'Revenue', v: '$12.4k', a: '#8A5BFF', I: DollarSign },
          { l: 'Clients', v: '28', a: '#5B7CFF', I: Users },
          { l: 'Tasks due', v: String(due), a: '#00D4FF', I: CheckSquare },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border p-3" style={{ borderColor: C.border, background: C.card }}>
            <div className="flex items-center justify-between"><span className="text-[11px]" style={{ color: C.sub }}>{s.l}</span><s.I size={14} style={{ color: s.a }} /></div>
            <p className="mt-1.5 font-syne text-lg font-bold tabular-nums">{s.v}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Panel>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(180,187,208,0.6)' }}>Today&apos;s tasks</p>
          {tasks.map((x, i) => (
            <button
              key={x.t}
              onClick={() => setTasks((arr) => arr.map((v, k) => (k === i ? { ...v, done: !v.done } : v)))}
              className="flex w-full items-center gap-2 rounded-md px-1 py-1.5 text-left transition-colors hover:bg-white/[0.04]"
            >
              <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-colors" style={x.done ? { background: C.success, borderColor: C.success } : { borderColor: 'rgba(255,255,255,0.25)' }}>
                {x.done && <Check size={11} className="text-white" />}
              </span>
              <span className={`text-xs ${x.done ? 'line-through' : ''}`} style={{ color: x.done ? 'rgba(180,187,208,0.5)' : C.sub }}>{x.t}</span>
              <span className="ms-auto h-1.5 w-1.5 flex-shrink-0 rounded-full" style={{ background: x.c, opacity: x.done ? 0.3 : 1 }} />
            </button>
          ))}
        </Panel>
        <Panel>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(180,187,208,0.6)' }}>Revenue</p>
          <div className="flex h-16 items-end gap-1.5">
            {[40, 60, 50, 75, 65, 90, 80].map((h, i) => (
              <div key={i} title={`$${(h * 40).toLocaleString()}`} className="flex-1 rounded-t transition-all hover:brightness-150" style={{ height: `${h}%`, background: i === 5 ? C.accent : 'rgba(91,124,255,0.5)' }} />
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}

/* ── Clients: add your own client, remove one ── */
function SandboxClients() {
  const [clients, setClients] = useState([
    { n: 'Acme Studio', e: 'jane@acme.co', t: 'VIP', r: '$4,200' },
    { n: 'Northwind Co.', e: 'ops@northwind.io', t: 'Regular', r: '$1,800' },
    { n: 'Beta Labs', e: 'hi@betalabs.com', t: 'New', r: '$600' },
  ])
  const [name, setName] = useState('')

  const add = (e: React.FormEvent) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) return
    const slug = n.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'client'
    setClients((arr) => [...arr, { n, e: `hello@${slug.slice(0, 12)}.com`, t: 'New', r: '$0' }])
    setName('')
  }

  return (
    <div className="space-y-2.5">
      <form onSubmit={add} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Type a client name…"
          aria-label="New client name"
          maxLength={32}
          className="min-w-0 flex-1 rounded-lg border bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-white/30 focus:border-[#5B7CFF]"
          style={{ borderColor: C.border, color: '#fff' }}
        />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90" style={{ background: BRAND }}>
          <Plus size={14} /> Add
        </button>
      </form>
      <AnimatePresence initial={false}>
        {clients.map((c, i) => (
          <motion.div
            key={`${c.n}-${i}`}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="group flex items-center gap-3 rounded-xl border p-3"
            style={{ borderColor: C.border, background: C.card }}
          >
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: BRAND }}>{c.n[0].toUpperCase()}</span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{c.n}</p><p className="truncate text-xs" style={{ color: C.sub }}>{c.e}</p></div>
            <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: 'rgba(91,124,255,0.15)', color: C.primary }}>{c.t}</span>
            <span className="text-xs font-semibold">{c.r}</span>
            <button
              onClick={() => setClients((arr) => arr.filter((_, k) => k !== i))}
              aria-label={`Remove ${c.n}`}
              className="flex h-7 w-7 items-center justify-center rounded-md text-white/30 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <X size={13} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/* ── Projects: click a card to move it along the board ── */
const COLS = [
  { t: 'Planned', c: 'rgba(255,255,255,0.4)' },
  { t: 'In Progress', c: '#5B7CFF' },
  { t: 'Review', c: '#8A5BFF' },
  { t: 'Done', c: '#22C55E' },
]
function SandboxProjects() {
  const [cards, setCards] = useState([
    { id: 1, t: 'Website rebrand', p: 'High', pc: '#EF4444', col: 0 },
    { id: 2, t: 'Logo refresh', p: 'Med', pc: '#F59E0B', col: 1 },
    { id: 3, t: 'Ad campaign', p: 'Low', pc: '#5B7CFF', col: 1 },
    { id: 4, t: 'Client onboarding', p: 'Med', pc: '#F59E0B', col: 2 },
    { id: 5, t: 'Q2 invoicing', p: 'High', pc: '#EF4444', col: 3 },
  ])

  const advance = (id: number) =>
    setCards((arr) => arr.map((c) => (c.id === id ? { ...c, col: c.col === 3 ? 0 : c.col + 1 } : c)))

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {COLS.map((col, ci) => (
        <div key={col.t}>
          <div className="mb-2 flex items-center gap-1.5 text-[11px]" style={{ color: C.sub }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: col.c }} />{col.t}
            <span className="ms-auto tabular-nums" style={{ color: 'rgba(180,187,208,0.45)' }}>{cards.filter((c) => c.col === ci).length}</span>
          </div>
          <div className="min-h-[64px] space-y-2">
            <AnimatePresence initial={false}>
              {cards.filter((c) => c.col === ci).map((card) => (
                <motion.button
                  key={card.id}
                  layout
                  layoutId={`demo-card-${card.id}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  onClick={() => advance(card.id)}
                  title={ci === 3 ? 'Send back to Planned' : `Move to ${COLS[ci + 1].t}`}
                  className="block w-full rounded-lg border p-2.5 text-left transition-colors hover:border-[rgba(91,124,255,0.5)]"
                  style={{ borderColor: C.border, background: C.card }}
                >
                  <p className="truncate text-[11px] font-medium text-white">{card.t}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="rounded px-1.5 py-0.5 text-[8px] font-semibold" style={{ background: `${card.pc}1f`, color: card.pc }}>{card.p}</span>
                    <CalendarDays size={10} style={{ color: C.sub }} />
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Tasks: real tabs, add a task, check it off ── */
type TaskStatus = 'today' | 'upcoming' | 'completed'
function SandboxTasks() {
  const [tab, setTab] = useState<TaskStatus>('today')
  const [items, setItems] = useState([
    { id: 1, t: 'Send proposal to Northwind', s: 'today' as TaskStatus },
    { id: 2, t: 'Review brand assets', s: 'today' as TaskStatus },
    { id: 3, t: 'Plan Q3 campaign', s: 'upcoming' as TaskStatus },
    { id: 4, t: 'Draft contract', s: 'completed' as TaskStatus },
  ])
  const [text, setText] = useState('')
  const [nextId, setNextId] = useState(5)

  const toggle = (id: number) =>
    setItems((arr) => arr.map((x) => (x.id === id ? { ...x, s: x.s === 'completed' ? 'today' : 'completed' } : x)))

  const add = (e: React.FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    setItems((arr) => [...arr, { id: nextId, t, s: tab === 'completed' ? 'today' : tab }])
    setNextId((n) => n + 1)
    setText('')
  }

  const visible = items.filter((x) => x.s === tab)
  const count = (s: TaskStatus) => items.filter((x) => x.s === s).length

  return (
    <div>
      <div className="mb-3 flex gap-2">
        {(['today', 'upcoming', 'completed'] as TaskStatus[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
            className="rounded-full px-3 py-1.5 text-xs capitalize transition"
            style={tab === t ? { background: BRAND, color: '#fff' } : { border: `1px solid ${C.border}`, color: C.sub }}
          >
            {t} <span className="tabular-nums opacity-70">({count(t)})</span>
          </button>
        ))}
      </div>
      {tab !== 'completed' && (
        <form onSubmit={add} className="mb-3 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Add a task to ${tab}…`}
            aria-label="New task"
            maxLength={48}
            className="min-w-0 flex-1 rounded-lg border bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-white/30 focus:border-[#5B7CFF]"
            style={{ borderColor: C.border, color: '#fff' }}
          />
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90" style={{ background: BRAND }}>
            <Plus size={14} /> Add
          </button>
        </form>
      )}
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {visible.map((x) => (
            <motion.button
              key={x.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25, ease: EASE }}
              onClick={() => toggle(x.id)}
              className="flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors hover:border-[rgba(91,124,255,0.4)]"
              style={{ borderColor: C.border, background: C.card }}
            >
              <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border transition-colors" style={x.s === 'completed' ? { background: C.success, borderColor: C.success } : { borderColor: 'rgba(255,255,255,0.25)' }}>
                {x.s === 'completed' && <Check size={12} className="text-white" />}
              </span>
              <span className={`text-sm ${x.s === 'completed' ? 'line-through' : ''}`} style={{ color: x.s === 'completed' ? 'rgba(180,187,208,0.5)' : '#fff' }}>{x.t}</span>
            </motion.button>
          ))}
        </AnimatePresence>
        {visible.length === 0 && (
          <p className="rounded-xl border border-dashed p-4 text-center text-xs" style={{ borderColor: C.border, color: 'rgba(180,187,208,0.5)' }}>
            {tab === 'completed' ? 'Nothing completed yet — go check something off!' : 'All clear here. Add a task above.'}
          </p>
        )}
      </div>
    </div>
  )
}

/* ── Documents: search actually filters ── */
const FILES = [
  { n: 'NDA.pdf', I: FileText, c: '#5B7CFF' },
  { n: 'Q2.xlsx', I: FileSpreadsheet, c: '#22C55E' },
  { n: 'Brief.doc', I: FileText, c: '#8A5BFF' },
  { n: 'Logo.png', I: FileImage, c: '#00D4FF' },
  { n: 'Deck.pdf', I: Presentation, c: '#F59E0B' },
  { n: 'Notes', I: Paperclip, c: '#B4BBD0' },
]
function SandboxDocuments() {
  const [q, setQ] = useState('')
  const filtered = FILES.filter((f) => f.n.toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <div>
      <div className="mb-3 flex items-center gap-2 rounded-lg border px-3 py-2" style={{ borderColor: C.border }}>
        <Search size={13} style={{ color: C.sub }} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search documents…"
          aria-label="Search documents"
          className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-white/30"
          style={{ color: '#fff' }}
        />
        {q && (
          <button onClick={() => setQ('')} aria-label="Clear search" className="text-white/30 transition-colors hover:text-white"><X size={13} /></button>
        )}
      </div>
      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-xs" style={{ borderColor: C.border, color: 'rgba(180,187,208,0.5)' }}>
          No files match “{q.trim()}”
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          <AnimatePresence initial={false}>
            {filtered.map((f) => (
              <motion.div
                key={f.n}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="rounded-xl border p-3"
                style={{ borderColor: C.border, background: C.card }}
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${f.c}1f`, color: f.c }}><f.I size={16} /></span>
                <p className="mt-2 truncate text-xs">{f.n}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

/* ── Invoices: click a status to change it, totals recalculate ── */
const INV_STATUSES = [
  { l: 'Paid', c: '#22C55E' },
  { l: 'Pending', c: '#F59E0B' },
  { l: 'Overdue', c: '#EF4444' },
]
function fmt(n: number) {
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n}`
}
function SandboxInvoices() {
  const [invs, setInvs] = useState([
    { id: 'INV-1042', client: 'Acme', amt: 1200, s: 0 },
    { id: 'INV-1043', client: 'Northwind', amt: 800, s: 1 },
    { id: 'INV-1044', client: 'Beta', amt: 600, s: 2 },
  ])

  const cycle = (id: string) => setInvs((arr) => arr.map((v) => (v.id === id ? { ...v, s: (v.s + 1) % 3 } : v)))
  const sum = (s: number) => invs.filter((v) => v.s === s).reduce((a, v) => a + v.amt, 0)
  const total = invs.reduce((a, v) => a + v.amt, 0)

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {[
          ['Paid', fmt(sum(0)), C.success],
          ['Pending', fmt(sum(1)), '#F59E0B'],
          ['Overdue', fmt(sum(2)), '#EF4444'],
          ['Total', fmt(total), C.accent],
        ].map(([l, v, c]) => (
          <div key={l as string} className="rounded-xl border p-3" style={{ borderColor: C.border, background: C.card }}>
            <p className="text-[11px]" style={{ color: C.sub }}>{l}</p>
            <p className="mt-1 font-syne text-base font-bold tabular-nums" style={{ color: c as string }}>{v}</p>
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-xl border" style={{ borderColor: C.border }}>
        {invs.map((r, i) => {
          const st = INV_STATUSES[r.s]
          return (
            <div key={r.id} className="grid grid-cols-4 items-center gap-2 px-3 py-2.5 text-xs" style={{ background: i % 2 ? 'rgba(5,8,22,0.4)' : 'transparent' }}>
              <span>{r.id}</span><span style={{ color: C.sub }}>{r.client}</span><span className="font-semibold">${r.amt.toLocaleString()}</span>
              <button
                onClick={() => cycle(r.id)}
                title="Click to change status"
                className="justify-self-end rounded-full px-2 py-1 text-[10px] font-semibold transition hover:brightness-125"
                style={{ background: `${st.c}1f`, color: st.c }}
              >
                {st.l}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export const sandboxPreviews: Record<string, () => JSX.Element> = {
  dashboard: SandboxDashboard,
  clients: SandboxClients,
  projects: SandboxProjects,
  tasks: SandboxTasks,
  documents: SandboxDocuments,
  invoices: SandboxInvoices,
}

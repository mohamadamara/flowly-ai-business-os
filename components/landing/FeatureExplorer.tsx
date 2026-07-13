'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, FolderKanban, CheckSquare, FileText, Receipt, Activity, Settings,
  DollarSign, CalendarDays, Search, Check, Building, CreditCard, Lock,
  FileSpreadsheet, FileImage, Presentation, Paperclip,
} from 'lucide-react'

const C = { card: '#0D1326', primary: '#5B7CFF', secondary: '#8A5BFF', accent: '#00D4FF', sub: '#B4BBD0', success: '#22C55E', border: 'rgba(255,255,255,0.08)' }
const BRAND = 'linear-gradient(120deg, #5B7CFF 0%, #8A5BFF 55%, #00D4FF 120%)'
const EASE = [0.16, 1, 0.3, 1] as const

const tabs = [
  { key: 'dashboard', label: 'Dashboard', desc: 'A live overview of your business', Icon: LayoutDashboard },
  { key: 'clients', label: 'Clients', desc: 'Your CRM, beautifully organized', Icon: Users },
  { key: 'projects', label: 'Projects', desc: 'Linear-style Kanban boards', Icon: FolderKanban },
  { key: 'tasks', label: 'Tasks', desc: 'Today, Upcoming & Completed', Icon: CheckSquare },
  { key: 'documents', label: 'Documents', desc: 'A secure file vault', Icon: FileText },
  { key: 'invoices', label: 'Invoices', desc: 'Track what you are owed', Icon: Receipt },
  { key: 'activity', label: 'Activity', desc: 'Everything that happened', Icon: Activity },
  { key: 'workspace', label: 'Workspace', desc: 'Settings & billing', Icon: Settings },
]

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border p-4" style={{ borderColor: C.border, background: 'rgba(5,8,22,0.55)' }}>{children}</div>
}

function PreviewDashboard() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        {[{ l: 'Revenue', v: '$12.4k', a: '#8A5BFF', I: DollarSign }, { l: 'Clients', v: '28', a: '#5B7CFF', I: Users }, { l: 'Projects', v: '6', a: '#00D4FF', I: FolderKanban }].map((s) => (
          <div key={s.l} className="rounded-xl border p-3" style={{ borderColor: C.border, background: C.card }}>
            <div className="flex items-center justify-between"><span className="text-[11px]" style={{ color: C.sub }}>{s.l}</span><s.I size={14} style={{ color: s.a }} /></div>
            <p className="mt-1.5 font-syne text-lg font-bold tabular-nums">{s.v}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Panel>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(180,187,208,0.6)' }}>Today's tasks</p>
          {[['Send proposal', '#EF4444'], ['Review assets', '#F59E0B'], ['Invoice follow-up', '#22C55E']].map(([t, c]) => (
            <div key={t} className="flex items-center gap-2 py-1"><span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} /><span className="text-xs" style={{ color: C.sub }}>{t}</span></div>
          ))}
        </Panel>
        <Panel>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(180,187,208,0.6)' }}>Revenue</p>
          <div className="flex h-16 items-end gap-1.5">{[40, 60, 50, 75, 65, 90, 80].map((h, i) => <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: i === 5 ? C.accent : 'rgba(91,124,255,0.5)' }} />)}</div>
        </Panel>
      </div>
    </div>
  )
}

function PreviewClients() {
  return (
    <div className="space-y-2.5">
      {[{ n: 'Acme Studio', e: 'jane@acme.co', t: 'VIP', r: '$4,200' }, { n: 'Northwind Co.', e: 'ops@northwind.io', t: 'Regular', r: '$1,800' }, { n: 'Beta Labs', e: 'hi@betalabs.com', t: 'New', r: '$600' }].map((c) => (
        <div key={c.n} className="flex items-center gap-3 rounded-xl border p-3" style={{ borderColor: C.border, background: C.card }}>
          <span className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: BRAND }}>{c.n[0]}</span>
          <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{c.n}</p><p className="truncate text-xs" style={{ color: C.sub }}>{c.e}</p></div>
          <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: 'rgba(91,124,255,0.15)', color: C.primary }}>{c.t}</span>
          <span className="text-xs font-semibold">{c.r}</span>
        </div>
      ))}
    </div>
  )
}

function PreviewProjects() {
  const cols = [{ t: 'Planned', c: 'rgba(255,255,255,0.4)', n: 1 }, { t: 'In Progress', c: '#5B7CFF', n: 2 }, { t: 'Review', c: '#8A5BFF', n: 1 }, { t: 'Done', c: '#22C55E', n: 1 }]
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cols.map((col) => (
        <div key={col.t}>
          <div className="mb-2 flex items-center gap-1.5 text-[11px]" style={{ color: C.sub }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: col.c }} />{col.t}</div>
          <div className="space-y-2">
            {Array.from({ length: col.n }).map((_, k) => (
              <div key={k} className="rounded-lg border p-2.5" style={{ borderColor: C.border, background: C.card }}>
                <div className="h-1.5 w-3/4 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }} />
                <div className="mt-2 flex items-center justify-between"><span className="rounded px-1.5 py-0.5 text-[8px]" style={{ background: 'rgba(91,124,255,0.15)', color: C.primary }}>High</span><CalendarDays size={10} style={{ color: C.sub }} /></div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function PreviewTasks() {
  return (
    <div>
      <div className="mb-3 flex gap-2">{['Today', 'Upcoming', 'Completed'].map((t, i) => <span key={t} className="rounded-full px-3 py-1 text-xs" style={i === 0 ? { background: BRAND, color: '#fff' } : { border: `1px solid ${C.border}`, color: C.sub }}>{t}</span>)}</div>
      <div className="space-y-2">
        {[{ t: 'Send proposal to Northwind', d: false }, { t: 'Review brand assets', d: false }, { t: 'Draft contract', d: true }].map((x) => (
          <div key={x.t} className="flex items-center gap-3 rounded-xl border p-3" style={{ borderColor: C.border, background: C.card }}>
            <span className="flex h-5 w-5 items-center justify-center rounded-md border" style={x.d ? { background: C.success, borderColor: C.success } : { borderColor: 'rgba(255,255,255,0.25)' }}>{x.d && <Check size={12} className="text-white" />}</span>
            <span className={`text-sm ${x.d ? 'line-through' : ''}`} style={{ color: x.d ? 'rgba(180,187,208,0.5)' : '#fff' }}>{x.t}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function PreviewDocuments() {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs" style={{ borderColor: C.border, color: C.sub }}><Search size={13} /> Search documents…</div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { n: 'NDA.pdf', I: FileText, c: '#5B7CFF' },
          { n: 'Q2.xlsx', I: FileSpreadsheet, c: '#22C55E' },
          { n: 'Brief.doc', I: FileText, c: '#8A5BFF' },
          { n: 'Logo.png', I: FileImage, c: '#00D4FF' },
          { n: 'Deck.pdf', I: Presentation, c: '#F59E0B' },
          { n: 'Notes', I: Paperclip, c: '#B4BBD0' },
        ].map((f) => (
          <div key={f.n} className="rounded-xl border p-3" style={{ borderColor: C.border, background: C.card }}>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${f.c}1f`, color: f.c }}><f.I size={16} /></span>
            <p className="mt-2 truncate text-xs">{f.n}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function PreviewInvoices() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {[['Paid', '$8.2k', C.success], ['Pending', '$2.4k', '#F59E0B'], ['Overdue', '$600', '#EF4444'], ['Total', '$11.2k', C.accent]].map(([l, v, c]) => (
          <div key={l as string} className="rounded-xl border p-3" style={{ borderColor: C.border, background: C.card }}><p className="text-[11px]" style={{ color: C.sub }}>{l}</p><p className="mt-1 font-syne text-base font-bold tabular-nums" style={{ color: c as string }}>{v}</p></div>
        ))}
      </div>
      <div className="overflow-hidden rounded-xl border" style={{ borderColor: C.border }}>
        {[['INV-1042', 'Acme', '$1,200', 'Paid', C.success], ['INV-1043', 'Northwind', '$800', 'Pending', '#F59E0B'], ['INV-1044', 'Beta', '$600', 'Overdue', '#EF4444']].map((r, i) => (
          <div key={r[0] as string} className="grid grid-cols-4 items-center gap-2 px-3 py-2.5 text-xs" style={{ background: i % 2 ? 'rgba(5,8,22,0.4)' : 'transparent' }}>
            <span>{r[0]}</span><span style={{ color: C.sub }}>{r[1]}</span><span className="font-semibold">{r[2]}</span>
            <span className="justify-self-end rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: `${r[4]}1f`, color: r[4] as string }}>{r[3]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function PreviewActivity() {
  const items = [{ I: Users, t: 'Client added', s: 'Acme Studio', tm: '2m', c: '#5B7CFF' }, { I: FolderKanban, t: 'Project created', s: 'Website Rebrand', tm: '1h', c: '#8A5BFF' }, { I: Receipt, t: 'Invoice paid', s: 'INV-1042 · $1,200', tm: '3h', c: '#22C55E' }, { I: FileText, t: 'Document uploaded', s: 'Contract.pdf', tm: '1d', c: '#00D4FF' }]
  return (
    <div className="space-y-4 pl-1">
      {items.map((a, idx) => (
        <div key={idx} className="relative flex gap-3">
          {idx < items.length - 1 && <span className="absolute left-[15px] top-9 h-full w-px" style={{ background: C.border }} />}
          <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full" style={{ background: `${a.c}1f`, color: a.c }}><a.I size={15} /></span>
          <div className="flex-1"><p className="text-sm"><span style={{ color: C.sub }}>{a.t}:</span> <span className="font-medium">{a.s}</span></p></div>
          <span className="text-xs" style={{ color: 'rgba(180,187,208,0.55)' }}>{a.tm}</span>
        </div>
      ))}
    </div>
  )
}

function PreviewWorkspace() {
  return (
    <div className="space-y-3">
      <div className="flex gap-2">{[{ I: Building, t: 'Workspace' }, { I: CreditCard, t: 'Billing' }, { I: Lock, t: 'Security' }].map((x, i) => <span key={x.t} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs" style={i === 0 ? { background: BRAND, color: '#fff' } : { border: `1px solid ${C.border}`, color: C.sub }}><x.I size={12} />{x.t}</span>)}</div>
      <Panel>
        {[['Business name', 'Northwind Studio'], ['Category', 'Agency'], ['Plan', 'Pro']].map(([l, v]) => (
          <div key={l} className="flex items-center justify-between border-b py-2.5 last:border-0" style={{ borderColor: C.border }}><span className="text-xs" style={{ color: C.sub }}>{l}</span><span className="text-sm font-medium">{v}</span></div>
        ))}
      </Panel>
    </div>
  )
}

const previews: Record<string, () => JSX.Element> = {
  dashboard: PreviewDashboard, clients: PreviewClients, projects: PreviewProjects, tasks: PreviewTasks,
  documents: PreviewDocuments, invoices: PreviewInvoices, activity: PreviewActivity, workspace: PreviewWorkspace,
}

// Reused by the /demo guided tour
export { previews as featurePreviews }

export default function FeatureExplorer() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  // Gently auto-advance so the section feels alive; stops for good once the user picks a tab.
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setActive((i) => (i + 1) % tabs.length), 4200)
    return () => clearInterval(id)
  }, [paused])

  const tab = tabs[active]
  const Preview = previews[tab.key]

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* Left nav */}
      <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
        {tabs.map((t, i) => {
          const isActive = i === active
          return (
            <button key={t.key} onClick={() => { setPaused(true); setActive(i) }} aria-pressed={isActive} className="relative flex flex-shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left transition-colors lg:flex-shrink">
              {isActive && <motion.span layoutId="feature-active" className="absolute inset-0 rounded-xl border" style={{ borderColor: 'rgba(91,124,255,0.4)', background: 'rgba(91,124,255,0.08)' }} transition={{ duration: 0.4, ease: EASE }} />}
              <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-lg" style={isActive ? { background: BRAND, color: '#fff' } : { background: 'rgba(255,255,255,0.04)', color: C.sub }}><t.Icon size={17} /></span>
              <span className="relative z-10 hidden lg:block">
                <span className={`block text-sm font-semibold ${isActive ? 'text-white' : ''}`} style={!isActive ? { color: C.sub } : {}}>{t.label}</span>
                <span className="block text-[11px]" style={{ color: 'rgba(180,187,208,0.55)' }}>{t.desc}</span>
              </span>
              <span className="relative z-10 text-sm font-medium lg:hidden" style={isActive ? {} : { color: C.sub }}>{t.label}</span>
            </button>
          )
        })}
      </div>

      {/* Right preview */}
      <div className="rounded-2xl border p-4 lg:p-6" style={{ borderColor: C.border, background: 'rgba(13,19,38,0.7)', backdropFilter: 'blur(12px)', boxShadow: '0 40px 120px -40px rgba(91,124,255,0.4)' }}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2"><tab.Icon size={16} style={{ color: C.accent }} /><span className="text-sm font-semibold">{tab.label}</span></div>
          <div className="flex gap-1.5">{['#5B7CFF', '#8A5BFF', '#00D4FF'].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c, opacity: 0.7 }} />)}</div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tab.key} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.4, ease: EASE }}>
            <Preview />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

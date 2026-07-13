'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, Sparkles, Check, RotateCcw, MousePointerClick,
  LayoutDashboard, Users, FolderKanban, CheckSquare, FileText, Receipt,
} from 'lucide-react'
import Logo from '@/components/ui/Logo'
import { sandboxPreviews } from '@/components/demo/DemoSandbox'

const C = { card: '#0D1326', primary: '#5B7CFF', secondary: '#8A5BFF', accent: '#00D4FF', sub: '#B4BBD0', border: 'rgba(255,255,255,0.08)' }
const BRAND = 'linear-gradient(120deg, #5B7CFF 0%, #8A5BFF 55%, #00D4FF 120%)'
const EASE = [0.16, 1, 0.3, 1] as const

const steps = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    Icon: LayoutDashboard,
    title: 'Start your day with clarity',
    desc: 'The moment you open Flowly, you see revenue, active clients, open projects and the tasks that need you today — no digging, no switching tabs.',
    points: ['Live revenue & activity overview', 'Today’s priorities up front', 'Everything one click away'],
    hint: 'Tick a task and watch “Tasks due” update',
  },
  {
    key: 'clients',
    label: 'Clients',
    Icon: Users,
    title: 'Every client, one organized place',
    desc: 'Add a client in seconds. Contact details, tags, revenue and full history live together in your built-in CRM — so nothing about a relationship gets lost.',
    points: ['Built-in CRM, zero setup', 'Tags like VIP, Regular, New', 'Revenue per client at a glance'],
    hint: 'Add your own client — type a name and hit Add',
  },
  {
    key: 'projects',
    label: 'Projects',
    Icon: FolderKanban,
    title: 'Run projects on beautiful boards',
    desc: 'Plan work on a Linear-style Kanban board. Move cards from Planned to In Progress to Done, and always know exactly where every project stands.',
    points: ['Kanban inspired by Linear', 'Priorities & due dates on cards', 'Status clear at a glance'],
    hint: 'Click a card to move it along the board',
  },
  {
    key: 'tasks',
    label: 'Tasks',
    Icon: CheckSquare,
    title: 'Focus on what matters today',
    desc: 'Today, Upcoming and Completed views keep your day realistic. Check things off, watch the list shrink, and end the day knowing nothing slipped.',
    points: ['Today / Upcoming / Completed', 'One-tap check-off', 'Tasks linked to projects'],
    hint: 'Add a task, then check it off',
  },
  {
    key: 'documents',
    label: 'Documents',
    Icon: FileText,
    title: 'Contracts and files, secured',
    desc: 'Proposals, contracts, invoices and brand assets live in a private vault with instant search — only your workspace can access them.',
    points: ['Private per-business storage', 'Instant search', 'Upload anything, find it fast'],
    hint: 'Try searching for “NDA”',
  },
  {
    key: 'invoices',
    label: 'Invoices',
    Icon: Receipt,
    title: 'Know exactly what you’re owed',
    desc: 'Paid, Pending and Overdue — tracked automatically and totaled for you, so you can follow up before anything slips through the cracks.',
    points: ['Paid / Pending / Overdue at a glance', 'Totals calculated for you', 'Follow up before it’s late'],
    hint: 'Click an invoice status — totals recalculate',
  },
]

export default function DemoPage() {
  const [step, setStep] = useState(0)
  const [resetKey, setResetKey] = useState(0)
  const total = steps.length
  const s = steps[step]
  const Preview = sandboxPreviews[s.key]
  const isLast = step === total - 1

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Don't steal arrow keys while the visitor is typing in a sandbox input
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.key === 'ArrowRight') setStep((v) => Math.min(v + 1, total - 1))
      if (e.key === 'ArrowLeft') setStep((v) => Math.max(v - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  return (
    <div data-theme="dark" dir="ltr" className="min-h-screen overflow-x-hidden bg-black text-white">
      {/* Ambient brand glow */}
      <div className="pointer-events-none fixed left-1/2 top-0 h-[480px] w-[820px] -translate-x-1/2 rounded-full opacity-30 blur-[160px]" style={{ background: 'radial-gradient(ellipse, rgba(91,124,255,0.5) 0%, rgba(138,91,255,0.3) 50%, transparent 72%)' }} />

      {/* ════ NAV ════ */}
      <nav className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo className="h-8 w-8" />
          <span className="font-syne text-lg font-bold">Flowly</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/" className="hidden items-center gap-2 px-3 py-2 text-sm transition-colors hover:text-white sm:inline-flex" style={{ color: C.sub }}>
            <ArrowLeft size={15} /> Back to home
          </Link>
          <Link href="/signup" className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90" style={{ background: BRAND }}>Get Started</Link>
        </div>
      </nav>

      {/* ════ TOUR ════ */}
      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-10 lg:px-8 lg:pt-16">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs" style={{ borderColor: C.border, background: 'rgba(255,255,255,0.04)', color: C.sub }}>
            <Sparkles size={13} style={{ color: C.accent }} /> Product Tour
          </div>
          <h1 className="font-syne text-4xl font-extrabold leading-tight sm:text-5xl">
            See how <span style={{ background: BRAND, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>Flowly</span> works
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base" style={{ color: C.sub }}>
            Six steps through a real working day — from your morning overview to getting paid.
          </p>
        </motion.div>

        {/* Progress */}
        <div className="mx-auto mt-10 max-w-3xl">
          <div className="mb-2 flex items-center justify-between text-xs" style={{ color: C.sub }}>
            <span>Step {step + 1} of {total}</span>
            <span>{s.label}</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${((step + 1) / total) * 100}%`, background: BRAND }} />
          </div>
          {/* Step dots */}
          <div className="mt-4 flex justify-center gap-2">
            {steps.map((st, i) => (
              <button
                key={st.key}
                onClick={() => setStep(i)}
                aria-label={`Go to step ${i + 1}: ${st.label}`}
                aria-current={i === step}
                className="flex h-11 w-11 items-center justify-center rounded-xl transition-all"
                style={i === step ? { background: BRAND, color: '#fff' } : { background: 'rgba(255,255,255,0.04)', color: C.sub, border: `1px solid ${C.border}` }}
              >
                <st.Icon size={17} />
              </button>
            ))}
          </div>
        </div>

        {/* Step content */}
        <div className="mt-10 grid items-center gap-8 lg:mt-14 lg:grid-cols-[380px_1fr] lg:gap-12">
          <AnimatePresence mode="wait">
            <motion.div key={`copy-${s.key}`} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35, ease: EASE }}>
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: BRAND, boxShadow: '0 8px 24px -6px rgba(91,124,255,0.6)' }}>
                <s.Icon size={22} className="text-white" />
              </div>
              <h2 className="font-syne text-2xl font-bold sm:text-3xl">{s.title}</h2>
              <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: C.sub }}>{s.desc}</p>
              <ul className="mt-5 space-y-2.5">
                {s.points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm" style={{ color: C.sub }}>
                    <Check size={15} className="mt-0.5 flex-shrink-0" style={{ color: C.accent }} />{p}
                  </li>
                ))}
              </ul>

              {/* Controls */}
              <div className="mt-8 flex items-center gap-3">
                <button
                  onClick={() => setStep((v) => Math.max(v - 1, 0))}
                  disabled={step === 0}
                  className="inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium transition disabled:cursor-default disabled:opacity-40"
                  style={{ borderColor: C.border, color: '#fff', background: 'rgba(255,255,255,0.03)' }}
                >
                  <ArrowLeft size={15} /> Back
                </button>
                {isLast ? (
                  <Link href="/signup" className="inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90" style={{ background: BRAND, boxShadow: '0 12px 40px -12px rgba(91,124,255,0.7)' }}>
                    Start Free <ArrowRight size={15} />
                  </Link>
                ) : (
                  <button
                    onClick={() => setStep((v) => Math.min(v + 1, total - 1))}
                    className="inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                    style={{ background: BRAND, boxShadow: '0 12px 40px -12px rgba(91,124,255,0.7)' }}
                  >
                    Next <ArrowRight size={15} />
                  </button>
                )}
              </div>
              <p className="mt-3 hidden text-xs lg:block" style={{ color: 'rgba(180,187,208,0.5)' }}>Tip: use ← → arrow keys to move between steps</p>
            </motion.div>
          </AnimatePresence>

          {/* Preview panel — live sandbox */}
          <div>
            <div className="rounded-2xl border p-4 lg:p-6" style={{ borderColor: C.border, background: 'rgba(13,19,38,0.7)', backdropFilter: 'blur(12px)', boxShadow: '0 40px 120px -40px rgba(91,124,255,0.4)' }}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2"><s.Icon size={16} style={{ color: C.accent }} /><span className="text-sm font-semibold">{s.label}</span></div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setResetKey((k) => k + 1)}
                    aria-label="Reset this demo"
                    title="Reset this demo"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs transition-colors hover:text-white"
                    style={{ borderColor: C.border, color: C.sub }}
                  >
                    <RotateCcw size={12} /> Reset
                  </button>
                  <div className="flex gap-1.5">{['#5B7CFF', '#8A5BFF', '#00D4FF'].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c, opacity: 0.7 }} />)}</div>
                </div>
              </div>
              {/* Try-it hint */}
              <div className="mb-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs" style={{ borderColor: 'rgba(0,212,255,0.25)', background: 'rgba(0,212,255,0.06)', color: C.accent }}>
                <MousePointerClick size={13} className="flex-shrink-0" />
                <span>Try it: {s.hint}</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={`preview-${s.key}-${resetKey}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.4, ease: EASE }}>
                  <Preview />
                </motion.div>
              </AnimatePresence>
            </div>
            <p className="mt-3 text-center text-xs" style={{ color: 'rgba(180,187,208,0.5)' }}>
              Live sandbox — click around and try things. Nothing you do here is saved.
            </p>
          </div>
        </div>

        {/* ════ CLOSING CTA ════ */}
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE }} className="relative mx-auto mt-24 max-w-3xl overflow-hidden rounded-3xl p-10 text-center">
          <div className="absolute inset-0 rounded-3xl border" style={{ background: 'linear-gradient(135deg, rgba(91,124,255,0.14), rgba(138,91,255,0.10), rgba(0,212,255,0.08))', borderColor: 'rgba(91,124,255,0.3)' }} />
          <div className="relative">
            <h2 className="font-syne text-3xl font-bold">Liked what you saw?</h2>
            <p className="mx-auto mt-3 max-w-md text-sm" style={{ color: C.sub }}>Set up your workspace in minutes and run your whole business from one place — free to start.</p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3 text-base font-semibold text-white transition hover:opacity-90" style={{ background: BRAND, boxShadow: '0 12px 48px -12px rgba(91,124,255,0.7)' }}>
                Start Free <ArrowRight size={16} />
              </Link>
              <Link href="/" className="inline-flex items-center justify-center gap-2 rounded-xl border px-7 py-3 text-base font-medium transition-colors hover:text-white" style={{ borderColor: C.border, color: C.sub, background: 'rgba(255,255,255,0.03)' }}>
                <ArrowLeft size={15} /> Back to home
              </Link>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  )
}

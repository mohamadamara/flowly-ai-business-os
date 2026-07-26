'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Menu, X, ArrowRight, Check, ChevronDown, Play, Sparkles, Sun, Moon,
  LayoutDashboard, Users, FolderKanban, CheckSquare, FileText, Receipt, Activity, Settings,
  DollarSign, UserPlus, CheckCircle2,
} from 'lucide-react'
import Logo from '@/components/ui/Logo'
import FeatureExplorer from '@/components/landing/FeatureExplorer'
import { ContainerScroll } from '@/components/ui/container-scroll-animation'
import RotatingEarth from '@/components/ui/wireframe-dotted-globe'

const C = { card: 'var(--l-card)', primary: '#5B7CFF', secondary: '#8A5BFF', accent: '#00D4FF', sub: 'var(--l-sub)', success: '#22C55E', border: 'var(--l-border)' }
const BRAND = 'linear-gradient(120deg, #5B7CFF 0%, #8A5BFF 55%, #00D4FF 120%)'
const EASE = [0.16, 1, 0.3, 1] as const

const features = [
  { Icon: LayoutDashboard, title: 'Business Dashboard', desc: 'A live overview of revenue, projects, tasks, and activity.' },
  { Icon: Users, title: 'Client CRM', desc: 'Manage every customer relationship from one organized place.' },
  { Icon: FolderKanban, title: 'Project Management', desc: 'Beautiful Kanban boards inspired by Linear.' },
  { Icon: CheckSquare, title: 'Task Management', desc: 'Stay focused with Today, Upcoming, and Completed views.' },
  { Icon: FileText, title: 'Document Center', desc: 'Store contracts, proposals, invoices, and files securely.' },
  { Icon: Receipt, title: 'Invoice Tracking', desc: 'Monitor Paid, Pending, and Overdue invoices at a glance.' },
  { Icon: Activity, title: 'Activity Timeline', desc: 'Track everything happening inside your business.' },
  { Icon: Settings, title: 'Workspace Settings', desc: 'Manage your business, billing, and preferences.' },
]
const steps = [
  { n: '01', title: 'Create your workspace', desc: 'Set up your business in minutes — no messy onboarding.' },
  { n: '02', title: 'Add clients & projects', desc: 'Bring in clients and spin up projects with tasks and deadlines.' },
  { n: '03', title: 'Run everything in one place', desc: 'Manage tasks, documents, invoices, and your whole business.' },
]
const pricing = [
  { name: 'Pro', price: '₪250', original: '₪350', period: '/mo', desc: 'For growing businesses', features: ['Unlimited clients', 'Unlimited projects & tasks', 'Document storage', 'Invoice tracking', 'Revenue dashboard', 'Activity timeline'], highlighted: true, cta: 'Get Started' },
  { name: 'Team', price: '₪400', original: '₪550', period: '/mo', desc: 'For teams & agencies', features: ['Everything in Pro', 'Team workspaces', 'Roles & permissions', 'Advanced reporting', 'Priority support'], highlighted: false, cta: 'Get Started' },
]
const faqs = [
  { q: 'How does Flowly work?', a: 'Flowly brings your clients, projects, tasks, documents, and invoices into one workspace, so you can run your whole business without switching between tools.' },
  { q: 'Can I manage multiple clients?', a: 'Yes. Add unlimited clients (on Pro and above), each with their own profile, projects, documents, and invoices.' },
  { q: 'How are documents stored?', a: 'Files are stored securely in private, per-business storage — only your workspace can access them, with upload, search, and tagging built in.' },
  { q: 'Can my team collaborate?', a: 'On the Team plan you can invite team members into shared workspaces with roles and permissions.' },
  { q: 'How secure is my data?', a: 'Every record is isolated per business with row-level security, so your data is never visible to anyone outside your workspace.' },
]
const tickerItems = ['Agencies', 'Consultants', 'Freelancers', 'Startups', 'Studios', 'Real Estate', 'Construction', 'Healthcare', 'Education', 'Retail']

function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.7, ease: EASE, delay }}>
      {children}
    </motion.div>
  )
}

function FloatCard({ icon, title, sub, accent, className = '', delay = '0s' }: { icon: React.ReactNode; title: string; sub: string; accent: string; className?: string; delay?: string }) {
  return (
    <div className={`absolute z-20 animate-float ${className}`} style={{ animationDelay: delay }}>
      <div className="flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-2xl" style={{ background: 'var(--l-card-solid)', borderColor: C.border, backdropFilter: 'blur(12px)' }}>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `${accent}1f`, color: accent }}>{icon}</span>
        <div><p className="text-sm font-semibold text-white">{title}</p><p className="text-[11px]" style={{ color: C.sub }}>{sub}</p></div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    const saved = localStorage.getItem('flowly-landing-theme')
    if (saved === 'light' || saved === 'dark') setTheme(saved)
  }, [])

  const toggleTheme = () =>
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      localStorage.setItem('flowly-landing-theme', next)
      return next
    })

  return (
    <div data-theme={theme} dir="ltr" className="min-h-screen overflow-x-hidden text-white transition-colors duration-300" style={{ background: 'var(--l-bg)' }}>

      {/* ════ NAV ════ */}
      <nav className="fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl" style={{ borderColor: C.border, background: 'var(--l-nav)' }}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5"><Logo className="h-8 w-8" /><span className="font-syne text-lg font-bold">Flowly</span></Link>
          <div className="hidden items-center gap-8 md:flex">
            {['Features', 'How it works', 'Pricing', 'FAQ'].map((i) => <a key={i} href={`#${i.toLowerCase().replace(/ /g, '-')}`} className="text-sm transition-colors hover:text-white" style={{ color: C.sub }}>{i}</a>)}
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <button onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} className="flex h-10 w-10 items-center justify-center rounded-xl border transition-opacity hover:opacity-80" style={{ borderColor: C.border, color: C.sub }}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link href="/login" className="px-4 py-2 text-sm transition-colors hover:text-white" style={{ color: C.sub }}>Sign in</Link>
            <Link href="/signup" className="rounded-xl px-5 py-2.5 text-sm font-semibold text-[#fff] transition hover:opacity-90" style={{ background: BRAND }}>Get Started</Link>
          </div>
          <div className="flex items-center gap-1 md:hidden">
            <button onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} className="flex h-11 w-11 items-center justify-center" style={{ color: C.sub }}>
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="flex h-11 w-11 items-center justify-center" style={{ color: C.sub }} onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
        </div>
        {/* Brand hairline under the nav */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px" style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(91,124,255,0.5), rgba(138,91,255,0.4), rgba(0,212,255,0.45), transparent 95%)' }} />
        {menuOpen && (
          <div className="space-y-3 border-t px-5 py-4 md:hidden" style={{ borderColor: C.border, background: 'var(--l-bg)' }}>
            {['Features', 'How it works', 'Pricing', 'FAQ'].map((i) => <a key={i} href={`#${i.toLowerCase().replace(/ /g, '-')}`} onClick={() => setMenuOpen(false)} className="block py-2" style={{ color: C.sub }}>{i}</a>)}
            <Link href="/login" className="block rounded-xl border py-3 text-center font-medium" style={{ borderColor: C.border, color: '#fff' }}>Sign in</Link>
            <Link href="/signup" className="block rounded-xl py-3 text-center font-semibold text-[#fff]" style={{ background: BRAND }}>Get Started</Link>
          </div>
        )}
      </nav>

      {/* ════ HERO ════ */}
      <section className="relative px-5 pt-36 pb-0 lg:px-8 lg:pt-44">
        {/* Atmosphere: navy wash from the top so the page never reads as flat black */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px]" style={{ background: 'radial-gradient(ellipse 85% 55% at 50% -12%, rgba(91,124,255,0.16) 0%, rgba(138,91,255,0.07) 45%, transparent 72%)' }} />
        {/* Fine brand grid, fading out below the headline */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-[0.14]"
          style={{
            backgroundImage: 'linear-gradient(rgba(122,146,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(122,146,255,0.5) 1px, transparent 1px)',
            backgroundSize: '52px 52px',
            maskImage: 'radial-gradient(ellipse 68% 58% at 50% 0%, black 25%, transparent 72%)',
            WebkitMaskImage: 'radial-gradient(ellipse 68% 58% at 50% 0%, black 25%, transparent 72%)',
          }}
        />
        <div className="pointer-events-none absolute left-1/2 top-0 h-[620px] w-[920px] -translate-x-1/2 rounded-full opacity-40 blur-[160px]" style={{ background: 'radial-gradient(ellipse, rgba(91,124,255,0.5) 0%, rgba(138,91,255,0.35) 45%, transparent 72%)' }} />
        <div className="pointer-events-none absolute right-10 top-72 h-80 w-80 rounded-full opacity-25 blur-[130px]" style={{ background: 'radial-gradient(circle, #00D4FF 0%, transparent 70%)' }} />
        <div className="pointer-events-none absolute -left-20 top-40 h-72 w-72 rounded-full opacity-20 blur-[120px]" style={{ background: 'radial-gradient(circle, #8A5BFF 0%, transparent 70%)' }} />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mb-7 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs" style={{ borderColor: 'rgba(91,124,255,0.35)', background: 'linear-gradient(120deg, rgba(91,124,255,0.12), rgba(138,91,255,0.08), rgba(0,212,255,0.10))', color: 'var(--l-badge-text)', boxShadow: '0 0 24px -8px rgba(91,124,255,0.45), inset 0 1px 0 rgba(255,255,255,0.06)' }}>
            <Sparkles size={13} style={{ color: C.accent }} /> The AI Operating System for Small Businesses
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.8, ease: EASE, delay: 0.05 }} className="font-syne text-5xl font-extrabold leading-[1.04] sm:text-6xl lg:text-7xl">
            Run Your Entire Business.<br />
            <span className="animate-gradient-pan" style={{ backgroundImage: 'linear-gradient(120deg, var(--l-heading) 0%, #5B7CFF 35%, #8A5BFF 55%, #00D4FF 75%, var(--l-heading) 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>From One Intelligent Workspace.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.18 }} className="mx-auto mt-6 max-w-2xl text-base leading-relaxed sm:text-lg" style={{ color: C.sub }}>
            Manage clients, projects, tasks, documents, invoices and your daily operations from one beautifully designed platform built for freelancers, agencies and small businesses.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.28 }} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <motion.div whileHover={{ scale: 1.035 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.25, ease: EASE }}>
              <Link href="/signup" className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[rgba(255,255,255,0.15)] px-8 py-3.5 text-base font-semibold text-[#fff] sm:w-auto" style={{ background: BRAND, boxShadow: '0 12px 48px -10px rgba(91,124,255,0.8), 0 0 32px -8px rgba(0,212,255,0.35), inset 0 1px 0 rgba(255,255,255,0.25)' }}>Get Started <ArrowRight size={17} /></Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.035 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.25, ease: EASE }}>
              <Link href="/demo" className="inline-flex w-full items-center justify-center gap-2 rounded-xl border px-8 py-3.5 text-base font-medium backdrop-blur-sm transition-colors sm:w-auto" style={{ borderColor: 'rgba(91,124,255,0.3)', color: '#fff', background: 'rgba(91,124,255,0.07)' }}><Play size={15} style={{ color: C.accent }} /> See it in action</Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Hero dashboard preview — 3D scroll reveal (pointer-events off so its empty runway never blocks the hero CTAs) */}
        <div className="pointer-events-none relative -mt-16 md:-mt-28">
          <ContainerScroll
            titleComponent={
              <>
                <p className="text-sm font-medium" style={{ color: C.sub }}>Meet your command center</p>
                <h2 className="mt-2 font-syne text-3xl font-bold text-white md:text-5xl">
                  Your entire business.{' '}
                  <span style={{ background: BRAND, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>At a glance.</span>
                </h2>
              </>
            }
          >
            <div className="relative flex h-full w-full flex-col rounded-2xl border p-4 sm:p-5" style={{ borderColor: C.border, background: 'var(--l-card-glass)' }}>
              <FloatCard className="right-5 top-16 hidden md:block" delay="0s" accent="#22C55E" icon={<DollarSign size={16} />} title="Invoice Paid" sub="$1,200 · Acme Studio" />
              <FloatCard className="left-5 bottom-20 hidden md:block" delay="0.9s" accent="#5B7CFF" icon={<UserPlus size={16} />} title="New Client Added" sub="Northwind Co." />
              <FloatCard className="right-8 bottom-40 hidden lg:block" delay="1.5s" accent="#00D4FF" icon={<CheckCircle2 size={16} />} title="Task Completed" sub="Send proposal" />

              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2"><Logo className="h-6 w-6" /><span className="text-sm font-semibold">Dashboard</span></div>
                <div className="flex gap-1.5">{['#5B7CFF', '#8A5BFF', '#00D4FF'].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c, opacity: 0.7 }} />)}</div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[{ l: 'Revenue', v: '$12.4k', d: '+12%', a: '#8A5BFF', I: DollarSign }, { l: 'Clients', v: '28', d: '', a: '#5B7CFF', I: Users }, { l: 'Projects', v: '6', d: '', a: '#00D4FF', I: FolderKanban }].map((s) => (
                  <div key={s.l} className="rounded-xl border p-4" style={{ borderColor: C.border, background: C.card }}>
                    <div className="flex items-center justify-between"><span className="text-[11px]" style={{ color: C.sub }}>{s.l}</span><s.I size={14} style={{ color: s.a }} /></div>
                    <p className="mt-2 font-syne text-xl font-bold tabular-nums">{s.v}</p>
                    {s.d && <p className="text-[11px] font-semibold" style={{ color: C.success }}>{s.d}</p>}
                  </div>
                ))}
              </div>
              <div className="mt-3 hidden min-h-0 flex-1 flex-col rounded-xl border p-4 md:flex" style={{ borderColor: C.border, background: C.card }}>
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--l-sub-dim)' }}>Revenue — last 12 weeks</p>
                  <span className="text-[11px] font-semibold" style={{ color: C.success }}>+18%</span>
                </div>
                <div className="flex min-h-0 flex-1 items-end gap-1.5">
                  {[38, 52, 44, 60, 55, 72, 64, 78, 70, 86, 92, 100].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: BRAND, opacity: 0.45 + i * 0.045 }} />
                  ))}
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border p-3" style={{ borderColor: C.border, background: C.card }}>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--l-sub-dim)' }}>Today's tasks</p>
                  {[['Send proposal to Northwind', '#EF4444'], ['Review brand assets', '#F59E0B'], ['Invoice #1042 follow-up', '#22C55E']].map(([t, c]) => (
                    <div key={t} className="flex items-center gap-2.5 py-1.5"><span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} /><span className="text-xs" style={{ color: C.sub }}>{t}</span></div>
                  ))}
                </div>
                <div className="rounded-xl border p-3" style={{ borderColor: C.border, background: C.card }}>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--l-sub-dim)' }}>Recent activity</p>
                  {[['Invoice #1042 paid', '#22C55E'], ['Project "Rebrand" created', '#8A5BFF'], ['Client "Acme" added', '#5B7CFF']].map(([t, c]) => (
                    <div key={t} className="flex items-center gap-2.5 py-1.5"><span className="h-2 w-2 rounded-full" style={{ background: c }} /><span className="truncate text-xs" style={{ color: C.sub }}>{t}</span></div>
                  ))}
                </div>
              </div>
            </div>
          </ContainerScroll>
        </div>
      </section>

      {/* ════ TRUST TICKER ════ */}
      <section className="border-y py-12" style={{ borderColor: C.border }}>
        <p className="mb-7 text-center text-sm" style={{ color: 'var(--l-sub-dim)' }}>Built for modern businesses of every kind</p>
        <div className="relative">
          <div className="flex w-max animate-marquee gap-4 pr-4 hover:[animation-play-state:paused]">
            {[...tickerItems, ...tickerItems].map((t, i) => (
              <span key={i} className="rounded-full border px-6 py-2.5 text-sm font-medium" style={{ borderColor: C.border, background: 'var(--l-card-glass)', color: C.sub }}>{t}</span>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-32" style={{ background: 'linear-gradient(90deg, var(--l-bg), transparent)' }} />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-32" style={{ background: 'linear-gradient(270deg, var(--l-bg), transparent)' }} />
        </div>
      </section>

      {/* ════ FEATURES ════ */}
      <section id="features" className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="font-syne text-4xl font-bold lg:text-5xl">Everything your business needs. <span style={{ background: BRAND, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>Nothing it doesn't.</span></h2>
            <p className="mt-4" style={{ color: C.sub }}>One intelligent workspace that replaces a whole stack of tools.</p>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={(i % 4) * 0.06}>
                <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.3, ease: EASE }} className="h-full rounded-2xl border p-6" style={{ borderColor: C.border, background: 'var(--l-card-glass)', backdropFilter: 'blur(12px)' }}>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: BRAND, boxShadow: '0 8px 24px -6px rgba(91,124,255,0.6)' }}><f.Icon size={20} className="text-[#fff]" /></div>
                  <h3 className="font-syne text-base font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: C.sub }}>{f.desc}</p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ════ FEATURE EXPLORER ════ */}
      <section className="px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-14 text-center">
            <h2 className="font-syne text-4xl font-bold lg:text-5xl">One workspace. <span style={{ color: C.accent }}>Every part of your business.</span></h2>
            <p className="mx-auto mt-4 max-w-xl" style={{ color: C.sub }}>Explore the modules that run your day — from your first client to your final invoice.</p>
          </Reveal>
          <Reveal><FeatureExplorer /></Reveal>
        </div>
      </section>

      {/* ════ HOW IT WORKS ════ */}
      <section id="how-it-works" className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Reveal className="mb-16 text-center"><h2 className="font-syne text-4xl font-bold lg:text-5xl">Up and running in <span style={{ color: C.accent }}>3 steps.</span></h2></Reveal>
          <div className="relative grid gap-6 md:grid-cols-3">
            <div className="pointer-events-none absolute left-0 right-0 top-12 hidden h-px md:block" style={{ background: 'linear-gradient(90deg, transparent, rgba(91,124,255,0.5), rgba(0,212,255,0.5), transparent)' }} />
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.1}>
                <div className="h-full rounded-2xl border p-7" style={{ borderColor: C.border, background: 'var(--l-card-glass)', backdropFilter: 'blur(12px)' }}>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full font-syne text-lg font-bold" style={{ background: 'rgba(91,124,255,0.15)', color: C.primary, border: `1px solid ${C.border}` }}>{s.n}</div>
                  <h3 className="font-syne text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm" style={{ color: C.sub }}>{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ════ GLOBAL REACH ════ */}
      <section className="relative overflow-hidden px-5 py-24 lg:px-8">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[140px]" style={{ background: 'radial-gradient(ellipse, rgba(91,124,255,0.5) 0%, rgba(0,212,255,0.3) 50%, transparent 72%)' }} />
        <div className="relative mx-auto max-w-6xl">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="font-syne text-4xl font-bold lg:text-5xl">One platform. <span style={{ background: BRAND, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>Businesses everywhere.</span></h2>
            <p className="mt-4" style={{ color: C.sub }}>Freelancers, agencies and small businesses around the world run their entire day on Flowly.</p>
          </Reveal>
          <Reveal>
            <div className="flex justify-center">
              <RotatingEarth width={760} height={560} />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
              {[['2,400+', 'Businesses on Flowly'], ['40+', 'Countries'], ['180k+', 'Tasks completed']].map(([v, l]) => (
                <div key={l} className="rounded-2xl border p-6 text-center" style={{ borderColor: C.border, background: 'var(--l-card-glass)', backdropFilter: 'blur(12px)' }}>
                  <p className="font-syne text-3xl font-bold tabular-nums" style={{ background: BRAND, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{v}</p>
                  <p className="mt-1 text-sm" style={{ color: C.sub }}>{l}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ════ PRICING ════ */}
      <section id="pricing" className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Reveal className="mb-16 text-center">
            <h2 className="font-syne text-4xl font-bold lg:text-5xl">Simple, scalable pricing.</h2>
            <p className="mt-4" style={{ color: C.sub }}>One workspace replaces a whole stack of tools. Special launch discount for our first users.</p>
          </Reveal>
          <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-2">
            {pricing.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.08}>
                <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.3, ease: EASE }} className="relative h-full rounded-2xl border p-6"
                  style={{ background: p.highlighted ? 'linear-gradient(180deg, rgba(91,124,255,0.12), rgba(138,91,255,0.06))' : C.card, borderColor: p.highlighted ? 'rgba(91,124,255,0.5)' : C.border, boxShadow: p.highlighted ? '0 30px 80px -30px rgba(91,124,255,0.6)' : 'none' }}>
                  {p.highlighted && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[11px] font-semibold text-[#fff]" style={{ background: BRAND }}>Most Popular</span>}
                  <h3 className="font-syne text-lg font-semibold">{p.name}</h3>
                  <p className="mt-1 text-xs" style={{ color: C.sub }}>{p.desc}</p>
                  <div className="mt-4 flex items-end gap-2">
                    <span className="font-syne text-4xl font-bold">{p.price}</span>
                    <span className="mb-1 text-sm" style={{ color: C.sub }}>{p.period}</span>
                    <span className="mb-1 text-lg line-through opacity-50" style={{ color: C.sub }}>{p.original}</span>
                  </div>
                  <p className="mt-2 inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: 'rgba(34,197,94,0.12)', color: C.success }}>First-user discount · original price {p.original}/mo</p>
                  <ul className="mt-5 space-y-2.5">
                    {p.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm" style={{ color: C.sub }}><Check size={15} className="mt-0.5 flex-shrink-0" style={{ color: C.accent }} />{f}</li>)}
                  </ul>
                  <Link href="/signup" className="mt-6 block rounded-xl py-2.5 text-center text-sm font-semibold transition" style={p.highlighted ? { background: BRAND, color: '#fff' } : { border: `1px solid ${C.border}`, color: '#fff' }}>{p.cta}</Link>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ════ FAQ ════ */}
      <section id="faq" className="px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Reveal className="mb-12 text-center"><h2 className="font-syne text-4xl font-bold lg:text-5xl">Frequently asked questions</h2></Reveal>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <Reveal key={i} delay={i * 0.04}>
                <div className="overflow-hidden rounded-2xl border" style={{ borderColor: C.border, background: 'var(--l-card-glass)', backdropFilter: 'blur(12px)' }}>
                  <button onClick={() => setFaqOpen(faqOpen === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left" aria-expanded={faqOpen === i}>
                    <span className="font-medium">{f.q}</span>
                    <ChevronDown size={18} className={`flex-shrink-0 transition-transform ${faqOpen === i ? 'rotate-180' : ''}`} style={{ color: C.sub }} />
                  </button>
                  {faqOpen === i && <p className="px-5 pb-5 text-sm leading-relaxed" style={{ color: C.sub }}>{f.a}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ════ FINAL CTA ════ */}
      <section className="px-5 py-24 lg:px-8">
        <Reveal className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl p-10 text-center lg:p-16">
          <div className="absolute inset-0 rounded-3xl border" style={{ background: 'linear-gradient(135deg, rgba(91,124,255,0.14), rgba(138,91,255,0.10), rgba(0,212,255,0.08))', borderColor: 'rgba(91,124,255,0.3)' }} />
          <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full opacity-30 blur-[100px]" style={{ background: 'radial-gradient(circle, #5B7CFF, transparent 70%)' }} />
          <div className="relative">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl" style={{ background: BRAND }}><Logo className="h-9 w-9" /></div>
            <h2 className="font-syne text-4xl font-bold lg:text-5xl">Everything your business needs.<br />One beautiful workspace.</h2>
            <p className="mx-auto mt-4 max-w-md" style={{ color: C.sub }}>Stop switching between five different tools. Run your business from one intelligent platform.</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <motion.div whileHover={{ scale: 1.035 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.25, ease: EASE }}>
                <Link href="/signup" className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-base font-semibold text-[#fff] sm:w-auto" style={{ background: BRAND, boxShadow: '0 12px 48px -12px rgba(91,124,255,0.7)' }}>Get Started <ArrowRight size={16} /></Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.035 }} whileTap={{ scale: 0.97 }} transition={{ duration: 0.25, ease: EASE }}>
                <Link href="/login" className="inline-flex w-full items-center justify-center gap-2 rounded-xl border px-7 py-3.5 text-base font-medium sm:w-auto" style={{ borderColor: C.border, color: '#fff', background: 'rgba(255,255,255,0.03)' }}>Sign in</Link>
              </motion.div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ════ FOOTER ════ */}
      <footer className="border-t px-5 py-10 lg:px-8" style={{ borderColor: C.border }}>
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2"><Logo className="h-6 w-6" /><span className="font-syne font-semibold">Flowly</span></div>
          <p className="text-xs" style={{ color: 'var(--l-sub-dim)' }}>© 2026 Flowly. The AI Operating System for Small Businesses.</p>
          <div className="flex gap-6 text-xs" style={{ color: C.sub }}>
            <Link href="/privacy" className="transition-colors hover:text-white">Privacy</Link>
            <Link href="/terms" className="transition-colors hover:text-white">Terms</Link>
            <a href="mailto:hello@flowly.app" className="transition-colors hover:text-white">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

'use client'
import Link from 'next/link'
import { useState } from 'react'
import {
  Users, FolderKanban, CheckSquare, FileText, Receipt, LayoutDashboard,
  Zap, ArrowRight, Check, Menu, X
} from 'lucide-react'

// ─────────────────────────────────────────────
// Dashboard preview mockup — replaces the old
// WhatsApp chat demo. Shows what Flowly is now:
// a workspace for clients, projects & revenue.
// ─────────────────────────────────────────────
const previewTasks = [
  { title: 'Send proposal to Northwind', status: 'In Progress', color: '#00B4FF' },
  { title: 'Review brand assets', status: 'Todo', color: 'rgba(255,255,255,0.4)' },
  { title: 'Invoice #1042 follow-up', status: 'Done', color: '#22c55e' },
]

function DashboardPreview() {
  return (
    <div className="rounded-[20px] border border-white/10 bg-[#0E0E1A] overflow-hidden shadow-2xl"
      style={{ boxShadow: '0 0 80px rgba(0,180,255,0.1), 0 0 40px rgba(123,47,255,0.1)' }}>

      {/* Window top bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#00B4FF] to-[#7B2FFF] flex items-center justify-center">
            <span className="text-white font-bold text-[11px] font-syne">F</span>
          </div>
          <span className="text-sm font-medium text-white/80">Dashboard</span>
        </div>
        <div className="flex gap-1.5">
          {['#FF6B6B', '#FFC542', '#22c55e'].map(c => (
            <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c, opacity: 0.7 }} />
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3 px-5 pt-5">
        {[
          { label: 'Revenue', value: '$12.4k', accent: '#7B2FFF' },
          { label: 'Clients', value: '28', accent: '#00B4FF' },
          { label: 'Projects', value: '6', accent: '#00B4FF' },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-white/8 bg-[#141422] px-3 py-3">
            <div className="text-lg font-bold text-white font-syne">{s.value}</div>
            <div className="text-[10px] text-white/40 mt-0.5">{s.label}</div>
            <div className="mt-2 h-1 rounded-full" style={{ background: `${s.accent}40` }}>
              <div className="h-1 rounded-full" style={{ width: '65%', background: s.accent }} />
            </div>
          </div>
        ))}
      </div>

      {/* Tasks due today */}
      <div className="px-5 py-5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-white/40 mb-3">
          Tasks due today
        </div>
        <div className="space-y-2">
          {previewTasks.map((t, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg border border-white/5 bg-[#141422] px-3 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: t.color }} />
                <span className="text-xs text-white/80 truncate">{t.title}</span>
              </div>
              <span className="text-[10px] text-white/40 flex-shrink-0 ml-2">{t.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// Value props (replaces fake messaging stats)
// ─────────────────────────────────────────────
const stats = [
  { value: '6-in-1', label: 'tools in one workspace' },
  { value: '1 hub', label: 'for your whole business' },
  { value: '5 min', label: 'to get set up' },
  { value: '$0', label: 'to start' },
]

// ─────────────────────────────────────────────
// Features — the new core modules
// ─────────────────────────────────────────────
const features = [
  {
    icon: Users,
    color: '#00B4FF',
    title: 'Clients',
    desc: 'Every client in one place — contact details, notes, files, invoices, and full activity history.',
  },
  {
    icon: FolderKanban,
    color: '#7B2FFF',
    title: 'Projects',
    desc: 'Plan and track every project by status, priority, and deadline. Always know where work stands.',
  },
  {
    icon: CheckSquare,
    color: '#00B4FF',
    title: 'Tasks',
    desc: 'Break work into tasks, set due dates, assign owners, and never lose track of what comes next.',
  },
  {
    icon: FileText,
    color: '#7B2FFF',
    title: 'Documents',
    desc: 'Store contracts, proposals, and invoices securely — one document center for your whole business.',
  },
  {
    icon: Receipt,
    color: '#00B4FF',
    title: 'Invoices & Revenue',
    desc: 'Send invoices and see what’s paid, pending, and overdue at a glance — your money, organized.',
  },
  {
    icon: LayoutDashboard,
    color: '#7B2FFF',
    title: 'Business Dashboard',
    desc: 'One live overview of revenue, active clients, open projects, and exactly what needs attention today.',
  },
]

// ─────────────────────────────────────────────
// Pricing
// ─────────────────────────────────────────────
const plans = [
  {
    name: 'Starter',
    price: '$19',
    desc: 'Perfect for solo operators',
    features: ['Up to 25 clients', 'Projects & tasks', 'Basic invoicing', 'Document storage', 'Single user'],
    cta: 'Start Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$49',
    desc: 'For growing businesses',
    features: ['Unlimited clients', 'Unlimited projects & tasks', 'Revenue dashboard', 'Full document center', 'Priority support'],
    cta: 'Start Free Trial',
    highlighted: true,
  },
  {
    name: 'Team',
    price: '$99',
    desc: 'For teams that run together',
    features: ['Everything in Pro', 'Up to 5 team members', 'Shared workspace', 'Task assignment', 'Priority support'],
    cta: 'Get Started',
    highlighted: false,
  },
]

// ─────────────────────────────────────────────
// Main Landing Page
// ─────────────────────────────────────────────
export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#080810] overflow-x-hidden">

      {/* ── NAV ───────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 backdrop-blur-xl bg-[#080810]/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00B4FF] to-[#7B2FFF] flex items-center justify-center">
              <span className="text-white font-bold text-sm font-syne">F</span>
            </div>
            <span className="font-syne font-700 text-lg text-white">Flowly</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Pricing', 'About'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`}
                className="text-sm text-white/50 hover:text-white transition-colors">
                {item}
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/login"
              className="text-sm text-white/60 hover:text-white transition-colors px-4 py-2">
              Sign in
            </Link>
            <Link href="/signup"
              className="btn-primary text-sm px-5 py-2.5">
              Start Free
            </Link>
          </div>

          <button className="md:hidden text-white/60" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-[#0E0E1A] border-t border-white/5 px-6 py-4 space-y-4">
            {['Features', 'Pricing', 'About'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`}
                className="block text-white/60 hover:text-white py-1" onClick={() => setMenuOpen(false)}>
                {item}
              </a>
            ))}
            <Link href="/signup" className="btn-primary block text-center py-3 mt-2">
              Start Free
            </Link>
          </div>
        )}
      </nav>

      {/* ── HERO ──────────────────────────────── */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full opacity-10 blur-[120px]"
          style={{ background: 'radial-gradient(ellipse, #00B4FF 0%, #7B2FFF 60%, transparent 100%)' }} />

        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left — headline */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-white/60 mb-6 animate-slide-up">
                <Zap size={12} className="text-[#00B4FF]" />
                The AI Operating System for Small Businesses
              </div>

              <h1 className="font-syne text-5xl lg:text-6xl font-800 leading-[1.05] mb-6 animate-slide-up delay-100">
                Run your whole business.<br />
                <span className="gradient-text">From one place.</span>
              </h1>

              <p className="text-lg text-white/55 leading-relaxed mb-8 max-w-md animate-slide-up delay-200">
                Flowly brings your clients, projects, tasks, documents, and revenue into one simple workspace — so you can stop juggling tools and just run your business.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 animate-slide-up delay-300">
                <Link href="/signup"
                  className="btn-primary px-7 py-3.5 text-base flex items-center justify-center gap-2">
                  Start Free — No card needed
                  <ArrowRight size={16} />
                </Link>
                <Link href="#features"
                  className="btn-ghost px-7 py-3.5 text-base text-center">
                  See what’s inside
                </Link>
              </div>

              <p className="mt-4 text-xs text-white/30 animate-slide-up delay-400">
                Free forever plan · No credit card · Setup in 5 minutes
              </p>
            </div>

            {/* Right — dashboard preview */}
            <div className="relative animate-slide-up delay-300">
              <div className="relative mx-auto max-w-md animate-float">
                <DashboardPreview />

                {/* Floating badges */}
                <div className="absolute -left-8 top-10 bg-[#0E0E1A] border border-white/10 rounded-2xl px-3 py-2 text-xs whitespace-nowrap shadow-xl">
                  <div className="text-[#00B4FF] font-semibold">✓ Project completed</div>
                  <div className="text-white/40 text-[10px]">Website redesign · on time</div>
                </div>

                <div className="absolute -right-6 bottom-12 bg-[#0E0E1A] border border-white/10 rounded-2xl px-3 py-2 text-xs whitespace-nowrap shadow-xl">
                  <div className="text-green-400 font-semibold">💰 Invoice paid</div>
                  <div className="text-white/40 text-[10px]">$1,200 received · 2 min ago</div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <div key={i} className="card p-5 text-center card-hover">
                <div className="font-syne text-3xl font-700 gradient-text mb-1">{s.value}</div>
                <div className="text-sm text-white/40">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-syne text-4xl font-700 mb-4">
              Everything to run your business.<br />
              <span className="gradient-text">Nothing you don’t need.</span>
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              Six core tools that work together as one workspace — clients, projects, tasks, documents, invoices, and a live business dashboard.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <div key={i} className="card card-hover p-6 group">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${f.color}15`, border: `1px solid ${f.color}25` }}>
                  <f.icon size={20} style={{ color: f.color }} />
                </div>
                <h3 className="font-syne font-600 text-lg mb-2">{f.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHO IT'S FOR ──────────────────────── */}
      <section className="py-20 px-6 border-y border-white/5">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-white/30 text-sm uppercase tracking-widest mb-10">Built for every small business</p>
          <div className="flex flex-wrap justify-center gap-3">
            {['💻 Freelancers', '🎨 Agencies', '🧑‍💼 Consultants', '🔧 Trades & Services',
              '📸 Studios', '🏗️ Contractors', '⚖️ Small Firms', '🛠️ Solo Operators'].map(b => (
              <div key={b} className="px-4 py-2.5 rounded-full border border-white/8 bg-white/3 text-sm text-white/60">
                {b}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ───────────────────────────── */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-syne text-4xl font-700 mb-4">
              Simple pricing.<br />
              <span className="gradient-text">One workspace, not ten tools.</span>
            </h2>
            <p className="text-white/50">
              Flowly replaces a whole stack of apps. Start free, upgrade when you grow.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, i) => (
              <div key={i} className={`relative rounded-2xl p-6 ${
                plan.highlighted
                  ? 'bg-gradient-to-b from-[#00B4FF10] to-[#7B2FFF10] border-2 border-[#7B2FFF50]'
                  : 'card'
              }`}
                style={plan.highlighted ? { boxShadow: '0 0 60px rgba(123,47,255,0.12)' } : {}}>

                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-semibold gradient-bg">
                    Most Popular
                  </div>
                )}

                <div className="mb-5">
                  <h3 className="font-syne font-600 text-lg mb-1">{plan.name}</h3>
                  <p className="text-white/40 text-sm">{plan.desc}</p>
                </div>

                <div className="mb-6">
                  <span className="font-syne text-4xl font-700">{plan.price}</span>
                  <span className="text-white/40 text-sm">/month</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2.5 text-sm text-white/65">
                      <Check size={14} className="text-[#00B4FF] flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link href="/signup"
                  className={`block text-center py-3 rounded-xl font-medium text-sm transition-all ${
                    plan.highlighted
                      ? 'btn-primary'
                      : 'btn-ghost'
                  }`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="relative rounded-3xl overflow-hidden p-12"
            style={{ background: 'linear-gradient(135deg, rgba(0,180,255,0.08), rgba(123,47,255,0.08))', border: '1px solid rgba(123,47,255,0.2)' }}>
            <div className="absolute inset-0 opacity-5"
              style={{ background: 'radial-gradient(ellipse at center, #7B2FFF 0%, transparent 70%)' }} />
            <div className="relative">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00B4FF] to-[#7B2FFF] flex items-center justify-center">
                  <span className="text-white font-bold text-2xl font-syne">F</span>
                </div>
              </div>
              <h2 className="font-syne text-4xl font-700 mb-4">
                Ready to organize your whole business?
              </h2>
              <p className="text-white/50 mb-8 max-w-md mx-auto">
                Join small businesses running on Flowly. Start free, upgrade when you’re ready.
              </p>
              <Link href="/signup"
                className="btn-primary inline-flex items-center gap-2 px-8 py-4 text-base">
                Start Free Today
                <ArrowRight size={16} />
              </Link>
              <p className="mt-4 text-xs text-white/30">No credit card · Free forever plan · 5-minute setup</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────── */}
      <footer className="border-t border-white/5 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#00B4FF] to-[#7B2FFF] flex items-center justify-center">
              <span className="text-white font-bold text-xs font-syne">F</span>
            </div>
            <span className="font-syne font-600 text-sm">Flowly</span>
          </div>
          <p className="text-xs text-white/25">© 2026 Flowly. The operating system for small businesses.</p>
          <div className="flex gap-6 text-xs text-white/30">
            <a href="#" className="hover:text-white/60 transition-colors">Privacy</a>
            <a href="#" className="hover:text-white/60 transition-colors">Terms</a>
            <a href="#" className="hover:text-white/60 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

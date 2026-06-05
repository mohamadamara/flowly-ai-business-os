'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import {
  MessageSquare, Calendar, Receipt, TrendingUp,
  Zap, Globe, Shield, ArrowRight, Check, Star, Menu, X
} from 'lucide-react'

// ─────────────────────────────────────────────
// Animated chat messages that simulate AI
// ─────────────────────────────────────────────
const chatMessages = [
  { from: 'customer', text: 'Hi! Are you free Saturday at 2pm?' },
  { from: 'ai', text: 'Saturday 2pm works! Shall I confirm a haircut for you? That\'s $35, takes about 30 min 💈' },
  { from: 'customer', text: 'Yes please!' },
  { from: 'ai', text: 'Done! You\'re booked for Saturday 2pm. See you then! 🎉' },
]

function AnimatedChat() {
  const [visible, setVisible] = useState(0)

  useEffect(() => {
    if (visible >= chatMessages.length) {
      const reset = setTimeout(() => setVisible(0), 2000)
      return () => clearTimeout(reset)
    }
    const t = setTimeout(() => setVisible(v => v + 1), 1200)
    return () => clearTimeout(t)
  }, [visible])

  return (
    <div className="space-y-3">
      {chatMessages.slice(0, visible).map((msg, i) => (
        <div
          key={i}
          className={`flex ${msg.from === 'customer' ? 'justify-start' : 'justify-end'} animate-slide-up`}
        >
          <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
            msg.from === 'customer'
              ? 'bg-[#1C1C30] text-white/80 rounded-tl-sm'
              : 'bg-gradient-to-r from-[#00B4FF] to-[#7B2FFF] text-white rounded-tr-sm'
          }`}>
            {msg.from === 'ai' && (
              <div className="text-[10px] text-white/60 mb-1 font-semibold tracking-wider">
                FLOWLY AI
              </div>
            )}
            {msg.text}
          </div>
        </div>
      ))}
      {visible < chatMessages.length && (
        <div className={`flex ${chatMessages[visible]?.from === 'ai' ? 'justify-end' : 'justify-start'}`}>
          <div className="px-4 py-3 rounded-2xl bg-[#1C1C30]">
            <div className="flex gap-1">
              {[0,1,2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/30 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// Stats ticker
// ─────────────────────────────────────────────
const stats = [
  { value: '3.2s', label: 'avg reply time' },
  { value: '94%', label: 'messages handled by AI' },
  { value: '$480', label: 'avg monthly saved per business' },
  { value: '0', label: 'bookings missed while you work' },
]

// ─────────────────────────────────────────────
// Features
// ─────────────────────────────────────────────
const features = [
  {
    icon: MessageSquare,
    color: '#00B4FF',
    title: 'AI Inbox',
    desc: 'Replies to every customer instantly — on WhatsApp, SMS, or web. In your voice. 24/7.',
  },
  {
    icon: Calendar,
    color: '#7B2FFF',
    title: 'Auto Booking',
    desc: 'Customers message, Flowly checks your calendar and confirms the appointment. No back-and-forth.',
  },
  {
    icon: Receipt,
    color: '#00B4FF',
    title: 'Smart Invoices',
    desc: 'Invoice sent the moment a job is done. Followed up at 3, 7, and 14 days if unpaid — automatically.',
  },
  {
    icon: TrendingUp,
    color: '#7B2FFF',
    title: 'Growth Tools',
    desc: 'Re-engage lapsed customers, send promos, ask for reviews — all written by AI in your tone.',
  },
  {
    icon: Globe,
    color: '#00B4FF',
    title: 'Works Globally',
    desc: 'Any language. Any country. WhatsApp, SMS, or web chat. Your customers reach you their way.',
  },
  {
    icon: Shield,
    color: '#7B2FFF',
    title: 'You Stay in Control',
    desc: 'See every message. Jump in anytime. The AI handles the routine — you handle what matters.',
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
    features: ['AI inbox replies', 'Booking calendar', 'Basic invoicing', 'Up to 50 customers/mo', 'WhatsApp + SMS'],
    cta: 'Start Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$49',
    desc: 'For growing businesses',
    features: ['Everything in Starter', 'Unlimited customers', 'Auto payment follow-up', 'Growth & re-engagement tools', 'Full dashboard analytics', 'AI business summary'],
    cta: 'Start Free Trial',
    highlighted: true,
  },
  {
    name: 'Team',
    price: '$99',
    desc: 'For shops with staff',
    features: ['Everything in Pro', 'Up to 5 team members', 'Shared calendar', 'Team performance view', 'Priority support'],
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
                AI-powered · Works while you work
              </div>

              <h1 className="font-syne text-5xl lg:text-6xl font-800 leading-[1.05] mb-6 animate-slide-up delay-100">
                Your AI employee.<br />
                <span className="gradient-text">Finally affordable.</span>
              </h1>

              <p className="text-lg text-white/55 leading-relaxed mb-8 max-w-md animate-slide-up delay-200">
                Flowly replies to your customers, books appointments, sends invoices, and brings back lapsed clients — automatically. You focus on the work you love.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 animate-slide-up delay-300">
                <Link href="/signup"
                  className="btn-primary px-7 py-3.5 text-base flex items-center justify-center gap-2">
                  Start Free — No card needed
                  <ArrowRight size={16} />
                </Link>
                <Link href="#features"
                  className="btn-ghost px-7 py-3.5 text-base text-center">
                  See how it works
                </Link>
              </div>

              <p className="mt-4 text-xs text-white/30 animate-slide-up delay-400">
                Free forever plan · No credit card · Setup in 10 minutes
              </p>
            </div>

            {/* Right — animated chat demo */}
            <div className="relative animate-slide-up delay-300">
              {/* Phone mockup */}
              <div className="relative mx-auto w-72 animate-float">
                <div className="rounded-[32px] border border-white/10 bg-[#0E0E1A] overflow-hidden shadow-2xl"
                  style={{ boxShadow: '0 0 80px rgba(0,180,255,0.1), 0 0 40px rgba(123,47,255,0.1)' }}>

                  {/* Phone status bar */}
                  <div className="flex items-center justify-between px-5 pt-4 pb-2">
                    <span className="text-[11px] text-white/30">9:41</span>
                    <div className="w-20 h-4 rounded-full bg-[#141422]" />
                    <div className="flex gap-1">
                      {[3,2,1].map(i => (
                        <div key={i} className="w-1 rounded-full bg-white/30" style={{ height: `${i * 4}px` }} />
                      ))}
                    </div>
                  </div>

                  {/* Chat header */}
                  <div className="px-4 py-3 border-b border-white/5 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00B4FF] to-[#7B2FFF] flex items-center justify-center text-xs font-bold">F</div>
                    <div>
                      <div className="text-sm font-medium">Flowly AI</div>
                      <div className="text-[11px] text-green-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
                        Active now
                      </div>
                    </div>
                  </div>

                  {/* Chat messages */}
                  <div className="px-4 py-4 space-y-3 min-h-[220px]">
                    <AnimatedChat />
                  </div>

                  {/* Input bar */}
                  <div className="px-4 pb-5 pt-2">
                    <div className="flex items-center gap-2 bg-[#1C1C30] rounded-full px-4 py-2.5">
                      <span className="text-white/20 text-sm flex-1">Message...</span>
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00B4FF] to-[#7B2FFF] flex items-center justify-center">
                        <ArrowRight size={12} className="text-white" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating badges */}
                <div className="absolute -left-12 top-8 bg-[#0E0E1A] border border-white/10 rounded-2xl px-3 py-2 text-xs whitespace-nowrap shadow-xl">
                  <div className="text-[#00B4FF] font-semibold">✓ Booking confirmed</div>
                  <div className="text-white/40 text-[10px]">Saturday 2pm · Auto-booked</div>
                </div>

                <div className="absolute -right-10 bottom-16 bg-[#0E0E1A] border border-white/10 rounded-2xl px-3 py-2 text-xs whitespace-nowrap shadow-xl">
                  <div className="text-green-400 font-semibold">💰 Invoice paid</div>
                  <div className="text-white/40 text-[10px]">$35 received · 2 min ago</div>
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
              Everything your business needs.<br />
              <span className="gradient-text">Nothing you don't.</span>
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              Six powerful modules that work together as one — all managed by AI so you don't have to.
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
          <p className="text-center text-white/30 text-sm uppercase tracking-widest mb-10">Built for every service business</p>
          <div className="flex flex-wrap justify-center gap-3">
            {['💈 Salons & Barbershops', '🔧 Plumbers & Electricians', '📚 Tutors & Coaches',
              '🍽️ Food & Catering', '💪 Fitness & Yoga', '💻 Freelancers', '🏥 Clinics', '🐾 Pet Services'].map(b => (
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
              <span className="gradient-text">Pays for itself immediately.</span>
            </h2>
            <p className="text-white/50">
              One missed booking costs you more than a full month of Flowly.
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
                Ready to stop missing customers?
              </h2>
              <p className="text-white/50 mb-8 max-w-md mx-auto">
                Join businesses already using Flowly. Start free, upgrade when ready.
              </p>
              <Link href="/signup"
                className="btn-primary inline-flex items-center gap-2 px-8 py-4 text-base">
                Start Free Today
                <ArrowRight size={16} />
              </Link>
              <p className="mt-4 text-xs text-white/30">No credit card · Free forever plan · 10-minute setup</p>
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
          <p className="text-xs text-white/25">© 2025 Flowly. The AI employee every small business can finally afford.</p>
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

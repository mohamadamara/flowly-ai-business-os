'use client'

import Link from 'next/link'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Menu, X, ChevronDown } from 'lucide-react'
import Logo from '@/components/ui/Logo'

/* ── Design palette (from the uploaded "Flowly Homepage" design) ── */
const C = {
  bg: '#000000',
  text: '#EDEDED',
  sub: '#9A9A9A',
  subDim: '#8A8A8A',
  primary: '#5B8DEF',
  primarySoft: '#8FB3F7',
  purple: '#7C5CFC',
  purpleSoft: '#B9A8FF',
  green: '#34D399',
  orange: '#FB923C',
  red: '#F87171',
  border: '#161616',
  border2: '#1A1A1A',
  border3: '#222222',
  card: '#0A0A0A',
  cardInner: '#101010',
}
const MONO = "'JetBrains Mono', ui-monospace, monospace"
const EASE = [0.16, 1, 0.3, 1] as const

/* Nav links → real in-page section anchors (kept functional) */
const NAV = [
  { label: 'Product', href: '#product' },
  { label: 'Industries', href: '#industries' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Customers', href: '#customers' },
]

function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [yearly, setYearly] = useState(false)

  return (
    <div dir="ltr" className="relative min-h-screen overflow-x-hidden" style={{ background: C.bg, color: C.text, fontFamily: "'Inter', sans-serif" }}>
      {/* ════ ATMOSPHERE (dot grid + drifting glow blobs) ════ */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,.05) 1px, transparent 1.2px)',
            backgroundSize: '30px 30px',
            WebkitMaskImage: 'radial-gradient(ellipse 1200px 800px at 50% 0%, rgba(0,0,0,.8), transparent 75%)',
            maskImage: 'radial-gradient(ellipse 1200px 800px at 50% 0%, rgba(0,0,0,.8), transparent 75%)',
          }}
        />
        <div className="animate-fl-drift1 absolute" style={{ top: -260, left: 170, width: 1100, height: 560, background: 'radial-gradient(ellipse at center, rgba(124,92,252,.16), transparent 65%)', filter: 'blur(70px)' }} />
        <div className="animate-fl-drift2 absolute" style={{ top: 120, left: -320, width: 900, height: 700, background: 'radial-gradient(ellipse at center, rgba(91,141,239,.12), transparent 65%)', filter: 'blur(80px)' }} />
        <div className="animate-fl-drift3 absolute" style={{ top: 1350, right: -280, width: 950, height: 750, background: 'radial-gradient(ellipse at center, rgba(124,92,252,.09), transparent 65%)', filter: 'blur(80px)' }} />
        <div className="absolute" style={{ top: 0, left: 0, right: 0, height: 420, background: 'radial-gradient(ellipse 800px 300px at 50% 0%, rgba(91,141,239,.10), transparent 70%)' }} />
      </div>

      <div className="relative z-10">
        {/* ════ NAV ════ */}
        <nav className="sticky top-0 z-50 border-b backdrop-blur-xl" style={{ borderColor: C.border, background: 'rgba(0,0,0,.8)' }}>
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-14">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2.5">
                <Logo className="h-7 w-7" />
                <span className="font-syne text-[17px] font-bold" style={{ color: C.text }}>Flowly</span>
              </Link>
              <div className="hidden items-center gap-7 text-[13px] md:flex" style={{ color: C.sub }}>
                {NAV.map((n) => (
                  <a key={n.label} href={n.href} className="transition-colors hover:text-white">{n.label}</a>
                ))}
              </div>
            </div>
            <div className="hidden items-center gap-4 md:flex">
              <Link href="/login" className="text-[13px] transition-colors hover:text-white" style={{ color: C.sub }}>Log in</Link>
              <Link href="/demo" className="rounded-lg border px-4 py-2 text-[13px] font-medium transition-colors hover:text-white" style={{ borderColor: '#2A2A2A', color: C.text }}>Book demo</Link>
              <Link href="/signup" className="rounded-lg px-4 py-2 text-[13px] font-semibold transition hover:opacity-90" style={{ background: C.primary, color: '#04070F', boxShadow: '0 0 20px rgba(91,141,239,.25)' }}>Get started →</Link>
            </div>
            <button className="flex h-10 w-10 items-center justify-center md:hidden" style={{ color: C.sub }} onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
          {menuOpen && (
            <div className="space-y-2 border-t px-5 py-4 md:hidden" style={{ borderColor: C.border, background: '#000' }}>
              {NAV.map((n) => (
                <a key={n.label} href={n.href} onClick={() => setMenuOpen(false)} className="block py-2 text-sm" style={{ color: C.sub }}>{n.label}</a>
              ))}
              <Link href="/login" onClick={() => setMenuOpen(false)} className="block py-2 text-sm" style={{ color: C.sub }}>Log in</Link>
              <Link href="/demo" onClick={() => setMenuOpen(false)} className="block rounded-lg border py-2.5 text-center text-sm font-medium" style={{ borderColor: '#2A2A2A', color: C.text }}>Book demo</Link>
              <Link href="/signup" onClick={() => setMenuOpen(false)} className="block rounded-lg py-2.5 text-center text-sm font-semibold" style={{ background: C.primary, color: '#04070F' }}>Get started →</Link>
            </div>
          )}
        </nav>

        {/* ════ HERO ════ */}
        <section className="relative overflow-hidden border-b" style={{ borderColor: C.border }}>
          <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg,transparent,rgba(91,141,239,.6) 30%,rgba(124,92,252,.6) 70%,transparent)' }} />
          <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-20 lg:grid-cols-[1fr_1.1fr] lg:px-14 lg:py-24">
            {/* left */}
            <div>
              <motion.h1 initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.8, ease: EASE }} className="font-syne text-[42px] font-bold leading-[1.05] tracking-[-.015em] sm:text-[54px] lg:text-[62px]">
                The AI employee that runs your front desk.
              </motion.h1>
              <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.12 }} className="mt-6 max-w-[480px] text-[17px] leading-[1.65]" style={{ color: C.sub }}>
                Flowly answers customers, fills your calendar, chases invoices, and reports the revenue it recovered — every single day.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.22 }} className="mt-9 flex flex-wrap gap-3">
                <Link href="/signup" className="rounded-lg px-6 py-3 text-[14px] font-semibold transition hover:opacity-90" style={{ background: C.primary, color: '#04070F', boxShadow: '0 0 30px rgba(91,141,239,.3)' }}>Start free trial</Link>
                <Link href="/demo" className="rounded-lg border px-6 py-3 text-[14px] font-medium transition-colors hover:text-white" style={{ borderColor: '#2A2A2A', color: C.text }}>Watch 2-min demo</Link>
              </motion.div>
              <div className="mt-10 flex flex-wrap gap-9 border-t pt-7" style={{ borderColor: C.border }}>
                {[
                  ['4,200+', 'businesses', C.text],
                  ['1.8M', 'bookings handled', C.text],
                  ['$46M', 'revenue recovered', C.green],
                  ['< 8s', 'median reply time', C.text],
                ].map(([v, l, col]) => (
                  <div key={l}>
                    <div className="font-syne text-[24px] font-bold" style={{ color: col }}>{v}</div>
                    <div className="mt-0.5 text-[12px]" style={{ color: C.subDim }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
            {/* right — dashboard mockup */}
            <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.9, ease: EASE, delay: 0.15 }} className="relative">
              <div className="overflow-hidden rounded-2xl border" style={{ background: '#0A0A0A', borderColor: C.border3, boxShadow: '0 30px 80px rgba(0,0,0,.6),0 0 60px rgba(91,141,239,.08)' }}>
                <div className="flex items-center gap-2 border-b px-3.5 py-3" style={{ borderColor: C.border }}>
                  {[0, 1, 2].map((i) => <span key={i} className="h-2.5 w-2.5 rounded-full" style={{ background: '#2A2A2A' }} />)}
                  <span className="ml-3 rounded px-8 py-1 text-[10px]" style={{ color: '#6B6B6B', background: C.cardInner }}>app.flowly.com</span>
                </div>
                <div className="flex flex-col gap-3 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-syne text-[14px] font-bold">Business health</span>
                    <span className="rounded-full px-2.5 py-1 text-[10.5px]" style={{ color: C.green, background: 'rgba(52,211,153,.1)' }}>92 · Excellent</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border p-3" style={{ background: C.cardInner, borderColor: C.border2 }}><div className="mb-1 text-[10px]" style={{ color: C.subDim }}>MRR pace</div><div className="font-syne text-[18px] font-bold">$38.2k</div><div className="text-[10px]" style={{ color: C.green }}>↑ 9%</div></div>
                    <div className="rounded-xl border p-3" style={{ background: C.cardInner, borderColor: C.border2 }}><div className="mb-1 text-[10px]" style={{ color: C.subDim }}>This week</div><div className="font-syne text-[18px] font-bold">86 bookings</div><div className="text-[10px]" style={{ color: C.subDim }}>31 by AI</div></div>
                    <div className="rounded-xl border p-3" style={{ background: '#14121F', borderColor: '#26263A' }}><div className="mb-1 text-[10px]" style={{ color: C.purpleSoft }}>Recovered</div><div className="font-syne text-[18px] font-bold" style={{ color: C.purpleSoft }}>$1,240</div><div className="text-[10px]" style={{ color: C.subDim }}>this week</div></div>
                  </div>
                  <div className="rounded-xl border p-3.5" style={{ background: C.cardInner, borderColor: C.border2 }}>
                    <div className="mb-2.5 text-[11px] font-semibold">Revenue · 30 days</div>
                    <div className="flex h-16 items-end gap-[3px]">
                      {[30, 44, 38, 52, 41, 58, 47, 63, 55, 69, 61, 74, 66, 82, 71, 88, 79, 96].map((h, i) => (
                        <div key={i} className="flex-1 rounded-sm" style={{ height: `${h}%`, background: i > 15 ? C.primary : i > 12 ? '#4D79D6' : i > 9 ? '#33497C' : i > 6 ? '#2A3E68' : '#1E2A45', boxShadow: i === 17 ? '0 0 12px rgba(91,141,239,.5)' : undefined }} />
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="flex flex-col gap-2 rounded-xl border p-3" style={{ background: C.cardInner, borderColor: C.border2 }}>
                      <span className="text-[11px] font-semibold">Today</span>
                      {[['SM', '9:30 · Sarah M.', 'confirmed', C.green, '#26324D', C.primarySoft], ['JT', '10:15 · James T.', 'confirmed', C.green, '#2D2646', C.purpleSoft], ['LP', '11:00 · Lena P.', 'reminding…', C.orange, '#3A2A20', '#FDBA74']].map(([in_, t, s, sc, bg, fg]) => (
                        <div key={t} className="flex items-center gap-2 text-[11px]">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full text-[8.5px] font-semibold" style={{ background: bg, color: fg }}>{in_}</span>
                          <span>{t}</span><span className="ml-auto text-[9.5px]" style={{ color: sc }}>{s}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col gap-2 rounded-xl border p-3" style={{ background: 'linear-gradient(160deg,#14121F,#0E0E14)', borderColor: '#26263A' }}>
                      <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full" style={{ background: C.purple, boxShadow: `0 0 8px ${C.purple}` }} /><span className="text-[11px] font-semibold" style={{ color: '#D6CCFF' }}>Flowly suggests</span></div>
                      <div className="text-[11px] leading-[1.55]" style={{ color: '#B9B3D6' }}>8 customers haven&apos;t rebooked in 60 days. Send a win-back offer? Est. <span className="font-semibold" style={{ color: C.green }}>+$920</span></div>
                      <div className="mt-auto flex gap-1.5">
                        <span className="rounded-md px-2.5 py-1 text-[10px] font-semibold" style={{ background: C.purple, color: '#0E0A1F' }}>Send it</span>
                        <span className="rounded-md border px-2.5 py-1 text-[10px]" style={{ borderColor: '#26263A', color: C.subDim }}>Later</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -right-2 -top-3 flex items-center gap-2 rounded-xl border px-3.5 py-2.5" style={{ background: '#0E0E0F', borderColor: '#26263A', boxShadow: '0 12px 40px rgba(0,0,0,.5)' }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: C.green }} /><span className="text-[11px]">New booking · 2:14 AM · <strong>$85</strong></span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ════ LOGO BAR ════ */}
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 border-b px-5 py-9" style={{ borderColor: C.border }}>
          <span className="text-[11px] font-normal tracking-[.08em]" style={{ color: '#6B6B6B' }}>POWERING</span>
          {['Lumen Dental', 'Fade Room', 'CorePoint Gym', 'Casa Nora', 'VeloWash', 'Bloom Studio', 'TutorLane'].map((n) => (
            <span key={n} className="font-syne text-[14px] font-semibold" style={{ color: '#3E3E3E' }}>{n}</span>
          ))}
        </div>

        {/* ════ PROBLEM / SOLUTION LEDGER ════ */}
        <section className="border-b px-5 py-24 lg:px-14" style={{ borderColor: C.border }}>
          <div className="mx-auto max-w-[1240px]">
            <Reveal>
              <div className="mb-3.5 text-[12px]" style={{ fontFamily: MONO, color: C.primary }}>THE LEAK → THE FIX</div>
              <h2 className="mb-14 max-w-[720px] font-syne text-[32px] font-bold tracking-[-.01em] sm:text-[44px]">Your business leaks revenue in five places. Flowly plugs all of them.</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="overflow-hidden rounded-2xl border" style={{ borderColor: C.border2 }}>
                <div className="grid grid-cols-2 border-b" style={{ background: C.card, borderColor: C.border }}>
                  <div className="px-5 py-3.5 text-[11px] tracking-[.08em] sm:px-7" style={{ color: C.red }}>WITHOUT FLOWLY</div>
                  <div className="border-l px-5 py-3.5 text-[11px] tracking-[.08em] sm:px-7" style={{ color: C.green, borderColor: C.border }}>WITH FLOWLY</div>
                </div>
                {[
                  ['Calls go to voicemail during appointments', 'Every call answered in seconds, 24/7'],
                  ['Leads cool off before you reply', 'Instant follow-up, three slots proposed'],
                  ['No-shows eat 10% of the week', 'Smart reminders + easy rescheduling, −52%'],
                  ['Invoices paid whenever, chased never', 'Polite, persistent nudges until paid'],
                  ['Regulars quietly drift away', 'Win-back offers before they’re gone'],
                ].map(([a, b], i, arr) => (
                  <div key={a} className={`grid grid-cols-2 ${i < arr.length - 1 ? 'border-b' : ''}`} style={{ borderColor: C.border }}>
                    <div className="px-5 py-5 text-[13px] sm:px-7 sm:text-[14px]" style={{ color: C.sub }}>{a}</div>
                    <div className="border-l px-5 py-5 text-[13px] sm:px-7 sm:text-[14px]" style={{ borderColor: C.border }}>{b}</div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ════ BENTO SHOWCASE ════ */}
        <section id="product" className="border-b px-5 py-24 lg:px-14" style={{ borderColor: C.border }}>
          <div className="mx-auto max-w-[1240px]">
            <Reveal className="mb-14 text-center">
              <div className="mb-3.5 text-[12px]" style={{ fontFamily: MONO, color: C.primary }}>ONE SYSTEM</div>
              <h2 className="font-syne text-[32px] font-bold tracking-[-.01em] sm:text-[44px]">Everything your front desk does. In one place.</h2>
            </Reveal>
            <div className="grid gap-4 md:grid-cols-3">
              {/* AI Assistant (wide) */}
              <Reveal className="md:col-span-2">
                <div className="flex h-full flex-col gap-6 rounded-2xl border p-6 sm:flex-row" style={{ background: C.card, borderColor: C.border2 }}>
                  <div className="sm:w-56 sm:flex-none">
                    <div className="mb-2 font-syne text-[18px] font-bold">AI Assistant</div>
                    <p className="text-[13px] leading-[1.6]" style={{ color: C.sub }}>Ask anything about your business in plain English. Get answers, then actions.</p>
                  </div>
                  <div className="flex flex-1 flex-col gap-2.5 rounded-xl border p-4" style={{ background: C.cardInner, borderColor: C.border2 }}>
                    <div className="max-w-[70%] self-end rounded-[10px_10px_2px_10px] px-3 py-2 text-[12px]" style={{ background: '#1E2A45' }}>How was July vs June?</div>
                    <div className="max-w-[85%] self-start rounded-[10px_10px_10px_2px] border px-3 py-2 text-[12px]" style={{ background: '#14121F', borderColor: '#26263A', color: '#C9C3E6' }}>July revenue was <strong style={{ color: C.text }}>$41,230</strong> — up 14%. Rebookings drove it. Want me to repeat July&apos;s reminder cadence for August?</div>
                    <div className="flex gap-1.5 self-start">
                      <span className="rounded-md px-3 py-1 text-[11px] font-semibold" style={{ background: C.purple, color: '#0E0A1F' }}>Yes, do it</span>
                      <span className="rounded-md border px-3 py-1 text-[11px]" style={{ borderColor: '#26263A', color: C.subDim }}>Show breakdown</span>
                    </div>
                  </div>
                </div>
              </Reveal>
              {/* CRM */}
              <Reveal delay={0.05}>
                <div className="flex h-full flex-col rounded-2xl border p-6" style={{ background: C.card, borderColor: C.border2 }}>
                  <div className="mb-2 font-syne text-[18px] font-bold">CRM</div>
                  <p className="mb-3.5 text-[13px] leading-[1.6]" style={{ color: C.sub }}>Every customer, visit, and dollar — auto-maintained.</p>
                  <div className="flex flex-col gap-2 rounded-xl border p-3 text-[11px]" style={{ background: C.cardInner, borderColor: C.border2 }}>
                    {[['SM', 'Sarah Mitchell', '$1,840 LTV', C.green, '#26324D', C.primarySoft], ['JT', 'James Torres', '$960 LTV', C.green, '#2D2646', C.purpleSoft], ['LP', 'Lena Park', 'at risk', C.orange, '#3A2A20', '#FDBA74']].map(([in_, n, v, vc, bg, fg]) => (
                      <div key={n} className="flex justify-between">
                        <span className="flex items-center gap-2"><span className="flex h-[18px] w-[18px] items-center justify-center rounded-full text-[8px] font-semibold" style={{ background: bg, color: fg }}>{in_}</span>{n}</span>
                        <span style={{ color: vc }}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
              {/* Calendar */}
              <Reveal delay={0.1}>
                <div className="flex h-full flex-col rounded-2xl border p-6" style={{ background: C.card, borderColor: C.border2 }}>
                  <div className="mb-2 font-syne text-[18px] font-bold">Calendar</div>
                  <p className="mb-3.5 text-[13px] leading-[1.6]" style={{ color: C.sub }}>Fills itself. Gaps get offered to the waitlist.</p>
                  <div className="flex flex-col gap-1.5 text-[11px]">
                    <div className="flex items-center gap-2"><span className="w-9" style={{ color: '#6B6B6B' }}>9:30</span><span className="flex-1 rounded border-l-2 px-2.5 py-1.5" style={{ background: '#1E2A45', borderColor: C.primary }}>Sarah M. · Color &amp; cut</span></div>
                    <div className="flex items-center gap-2"><span className="w-9" style={{ color: '#6B6B6B' }}>10:15</span><span className="flex-1 rounded border-l-2 px-2.5 py-1.5" style={{ background: '#2D2646', borderColor: C.purple }}>James T. · Beard trim</span></div>
                    <div className="flex items-center gap-2"><span className="w-9" style={{ color: '#6B6B6B' }}>11:00</span><span className="flex-1 rounded border border-dashed px-2.5 py-1.5" style={{ background: C.cardInner, borderColor: '#26263A', color: '#7A7A9A' }}>Gap · offered to 4 waitlisted</span></div>
                  </div>
                </div>
              </Reveal>
              {/* Invoices */}
              <Reveal delay={0.05}>
                <div className="flex h-full flex-col rounded-2xl border p-6" style={{ background: C.card, borderColor: C.border2 }}>
                  <div className="mb-2 font-syne text-[18px] font-bold">Invoices</div>
                  <p className="mb-3.5 text-[13px] leading-[1.6]" style={{ color: C.sub }}>Created in one sentence, chased until paid.</p>
                  <div className="flex flex-col gap-2 rounded-xl border p-3 text-[11px]" style={{ background: C.cardInner, borderColor: C.border2 }}>
                    <div className="flex justify-between"><span>#1042 · Amara K.</span><span style={{ color: C.green }}>Paid</span></div>
                    <div className="flex justify-between"><span>#1043 · Diego R.</span><span style={{ color: C.orange }}>Reminder sent</span></div>
                    <div className="flex justify-between"><span>#1044 · Noor A.</span><span style={{ color: C.subDim }}>Due Fri</span></div>
                  </div>
                </div>
              </Reveal>
              {/* Analytics (wide) */}
              <Reveal delay={0.1} className="md:col-span-2">
                <div className="flex h-full flex-col gap-6 rounded-2xl border p-6 sm:flex-row" style={{ background: 'linear-gradient(160deg,#0E1220,#0A0A0A)', borderColor: '#1E2A45' }}>
                  <div className="sm:w-56 sm:flex-none">
                    <div className="mb-2 font-syne text-[18px] font-bold">Analytics &amp; revenue</div>
                    <p className="text-[13px] leading-[1.6]" style={{ color: C.sub }}>Not charts for charts&apos; sake — a weekly answer to &ldquo;is my business growing, and why?&rdquo;</p>
                  </div>
                  <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                    {[['Repeat rate', '68%', '↑ 6 pts since AI follow-ups', C.green, C.text], ['No-show rate', '4.1%', '↓ from 9.6%', C.green, C.text], ['AI-attributed revenue', '$4,920', 'this month', C.subDim, C.purpleSoft]].map(([l, v, d, dc, vc]) => (
                      <div key={l} className="rounded-xl border p-4" style={{ background: 'rgba(16,16,16,.6)', borderColor: '#1A2138' }}>
                        <div className="mb-1.5 text-[10.5px]" style={{ color: C.subDim }}>{l}</div>
                        <div className="font-syne text-[24px] font-bold" style={{ color: vc }}>{v}</div>
                        <div className="mt-1 text-[10.5px]" style={{ color: dc }}>{d}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ════ INDUSTRIES ════ */}
        <section id="industries" className="border-b px-5 py-24 lg:px-14" style={{ borderColor: C.border }}>
          <div className="mx-auto grid max-w-[1240px] gap-12 lg:grid-cols-[300px_1fr]">
            <Reveal>
              <div className="mb-3.5 text-[12px]" style={{ fontFamily: MONO, color: C.primary }}>BUILT FOR YOUR COUNTER</div>
              <h2 className="font-syne text-[28px] font-bold leading-[1.15] tracking-[-.01em] sm:text-[36px]">Tuned to how your industry actually works.</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {[
                  ['Dental clinics', 'Recall reminders, insurance FAQs'],
                  ['Salons & barbers', 'Rebooking at checkout, waitlists'],
                  ['Gyms & studios', 'Trials, class fills, churn saves'],
                  ['Restaurants', 'Reservations, event inquiries'],
                  ['Medical clinics', 'Intake, scheduling, follow-ups'],
                  ['Tutors', 'Session packs, parent updates'],
                  ['Car washes', 'Memberships, detail bookings'],
                ].map(([t, d]) => (
                  <div key={t} className="rounded-xl border p-[18px]" style={{ background: C.card, borderColor: C.border2 }}>
                    <div className="mb-1.5 text-[14px] font-semibold">{t}</div>
                    <div className="text-[11.5px] leading-[1.5]" style={{ color: C.subDim }}>{d}</div>
                  </div>
                ))}
                <Link href="/signup" className="flex items-center justify-center rounded-xl border border-dashed p-[18px] text-[12.5px] transition-colors hover:text-white" style={{ background: C.card, borderColor: '#26263A', color: C.primarySoft }}>Your business →</Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ════ TESTIMONIALS ════ */}
        <section id="customers" className="border-b px-5 py-24 lg:px-14" style={{ borderColor: C.border }}>
          <div className="mx-auto max-w-[1240px]">
            <Reveal><h2 className="mb-12 text-center font-syne text-[28px] font-bold tracking-[-.01em] sm:text-[36px]">Owners keep the receipts.</h2></Reveal>
            <div className="grid gap-4 md:grid-cols-3">
              {[
                ['“Flowly booked 47 appointments in month one — half of them after hours. That’s revenue we were simply losing before.”', 'DK', 'Dr. Daniel Kim', 'Lumen Dental · Seattle', 'linear-gradient(135deg,#3D5C9E,#5B8DEF)'],
                ['“No-shows went from a weekly headache to a rounding error. The reminder flow just works — clients actually thank us for it.”', 'TW', 'Tasha Williams', 'Fade Room · Atlanta', 'linear-gradient(135deg,#7C5CFC,#B9A8FF)'],
                ['“I check the ‘recovered revenue’ number every Friday. It has paid for Flowly ten times over — and I fired my answering service.”', 'RG', 'Rico Gutierrez', 'VeloWash · Phoenix', 'linear-gradient(135deg,#1E3A32,#34D399)'],
              ].map(([quote, in_, name, meta, grad], i) => (
                <Reveal key={name} delay={i * 0.08}>
                  <div className="flex h-full flex-col gap-4 rounded-2xl border p-7" style={{ background: C.card, borderColor: C.border2 }}>
                    <div className="text-[12px] tracking-[.15em]" style={{ color: C.primary }}>★★★★★</div>
                    <p className="text-[14.5px] leading-[1.7]" style={{ color: '#C9C9C9' }}>{quote}</p>
                    <div className="mt-auto flex items-center gap-2.5">
                      <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full text-[11px] font-semibold text-white" style={{ background: grad }}>{in_}</span>
                      <div><div className="text-[13px] font-semibold">{name}</div><div className="text-[11.5px]" style={{ color: C.subDim }}>{meta}</div></div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ════ PRICING ════ */}
        <section id="pricing" className="border-b px-5 py-24 lg:px-14" style={{ borderColor: C.border }}>
          <div className="mx-auto max-w-[1240px]">
            <Reveal>
              <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-syne text-[28px] font-bold tracking-[-.01em] sm:text-[36px]">Pricing that pays for itself.</h2>
                <div className="inline-flex rounded-lg border p-[3px] text-[12px]" style={{ borderColor: C.border2 }}>
                  <button onClick={() => setYearly(false)} className="rounded-md px-3.5 py-1.5 font-medium transition" style={!yearly ? { background: C.border2, color: C.text } : { color: C.subDim, background: 'transparent' }}>Monthly</button>
                  <button onClick={() => setYearly(true)} className="rounded-md px-3.5 py-1.5 font-medium transition" style={yearly ? { background: C.border2, color: C.text } : { color: C.subDim, background: 'transparent' }}>Yearly −20%</button>
                </div>
              </div>
            </Reveal>
            <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
              {[
                { name: 'Pro', price: 250, suffix: '/mo', desc: 'For growing businesses', cta: 'Start free', href: '/signup', popular: true },
                { name: 'Team', price: 400, suffix: '/mo', desc: 'For teams & agencies', cta: 'Start free', href: '/signup', popular: false },
              ].map((p, i) => {
                const num = typeof p.price === 'number' ? (yearly ? Math.round(p.price * 0.8) : p.price) : p.price
                return (
                  <Reveal key={p.name} delay={i * 0.06}>
                    <div className="relative h-full rounded-2xl border p-6" style={p.popular ? { background: '#0E1220', borderColor: '#3D5C9E', boxShadow: '0 0 40px rgba(91,141,239,.1)' } : { background: C.card, borderColor: C.border2 }}>
                      {p.popular && <span className="absolute -top-2.5 left-6 rounded-full px-2.5 py-0.5 text-[10px] font-semibold" style={{ background: C.primary, color: '#04070F' }}>POPULAR</span>}
                      <div className="mb-2.5 text-[14px] font-semibold">{p.name}</div>
                      <div className="font-syne text-[32px] font-bold">
                        {typeof num === 'number' ? '₪' : ''}{num}
                        {p.suffix && <span className="text-[13px] font-normal" style={{ fontFamily: "'Inter',sans-serif", color: C.subDim }}>{p.suffix}</span>}
                      </div>
                      <div className="my-3 text-[12px]" style={{ color: C.subDim }}>{p.desc}</div>
                      {p.href.startsWith('mailto:') ? (
                        <a href={p.href} className="block rounded-lg border py-2.5 text-center text-[13px] font-medium transition hover:text-white" style={{ borderColor: '#2A2A2A', color: C.text }}>{p.cta}</a>
                      ) : (
                        <Link href={p.href} className="block rounded-lg py-2.5 text-center text-[13px] font-semibold transition hover:opacity-90" style={p.popular ? { background: C.primary, color: '#04070F' } : { border: '1px solid #2A2A2A', color: C.text }}>{p.cta}</Link>
                      )}
                    </div>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        {/* ════ FINAL CTA ════ */}
        <section className="relative overflow-hidden px-5 py-28 text-center lg:px-14">
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 120%,rgba(124,92,252,.14),transparent 60%)' }} />
          <Reveal className="relative">
            <h2 className="mx-auto max-w-3xl font-syne text-[34px] font-bold tracking-[-.015em] sm:text-[48px]">Your competitors&apos; phones ring after hours too.</h2>
            <p className="mx-auto mt-4 max-w-xl text-[16px]" style={{ color: C.sub }}>The difference is who answers. Start free — first booking usually lands within 48 hours.</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link href="/signup" className="rounded-lg px-7 py-3.5 text-[14px] font-semibold transition hover:opacity-90" style={{ background: C.primary, color: '#04070F', boxShadow: '0 0 30px rgba(91,141,239,.3)' }}>Start free trial</Link>
              <Link href="/demo" className="rounded-lg border px-7 py-3.5 text-[14px] font-medium transition hover:text-white" style={{ borderColor: '#2A2A2A', color: C.text }}>Book demo</Link>
            </div>
          </Reveal>
        </section>

        {/* ════ FOOTER ════ */}
        <footer className="border-t px-5 py-14 lg:px-14" style={{ borderColor: C.border }}>
          <div className="mx-auto grid max-w-[1240px] gap-8 text-[12.5px] sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1.4fr]" style={{ color: C.subDim }}>
            <div>
              <div className="mb-3.5 flex items-center gap-2"><Logo className="h-6 w-6" /><span className="font-syne text-[15px] font-bold" style={{ color: C.text }}>Flowly</span></div>
              <div className="max-w-[220px] leading-[1.7]">Your AI employee for local business.<br />© 2026 Flowly, Inc.</div>
            </div>
            <div>
              <div className="mb-3 font-semibold" style={{ color: C.text }}>Product</div>
              <div className="flex flex-col gap-2">
                <a href="#product" className="transition-colors hover:text-white">Dashboard</a>
                <a href="#product" className="transition-colors hover:text-white">AI Assistant</a>
                <a href="#product" className="transition-colors hover:text-white">Bookings</a>
                <a href="#product" className="transition-colors hover:text-white">Invoices</a>
                <a href="#product" className="transition-colors hover:text-white">Analytics</a>
              </div>
            </div>
            <div>
              <div className="mb-3 font-semibold" style={{ color: C.text }}>Industries</div>
              <div className="flex flex-col gap-2">
                <a href="#industries" className="transition-colors hover:text-white">Dental</a>
                <a href="#industries" className="transition-colors hover:text-white">Salons</a>
                <a href="#industries" className="transition-colors hover:text-white">Gyms</a>
                <a href="#industries" className="transition-colors hover:text-white">Restaurants</a>
                <a href="#industries" className="transition-colors hover:text-white">All industries</a>
              </div>
            </div>
            <div>
              <div className="mb-3 font-semibold" style={{ color: C.text }}>Company</div>
              <div className="flex flex-col gap-2">
                <a href="#customers" className="transition-colors hover:text-white">Customers</a>
                <a href="#pricing" className="transition-colors hover:text-white">Pricing</a>
                <a href="mailto:hello@flowly.app" className="transition-colors hover:text-white">Support</a>
                <Link href="/privacy" className="transition-colors hover:text-white">Privacy</Link>
                <Link href="/terms" className="transition-colors hover:text-white">Terms</Link>
              </div>
            </div>
            <div>
              <div className="mb-3 font-semibold" style={{ color: C.text }}>Get the weekly revenue report</div>
              <div className="flex gap-2">
                <span className="flex-1 rounded-lg border px-3.5 py-2.5" style={{ borderColor: '#2A2A2A', color: '#6B6B6B' }}>you@business.com</span>
                <Link href="/signup" className="rounded-lg px-4 py-2.5 font-semibold" style={{ background: C.text, color: '#0A0A0A' }}>Subscribe</Link>
              </div>
              <div className="mt-4 flex gap-4">
                <span>X</span><span>LinkedIn</span><span>YouTube</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from 'react'
import Link from 'next/link'

const C = {
  bg: '#191918', panel: '#222220', panel2: '#1e1d1c',
  text: '#efeae2', muted: '#a49d94', dim: '#6f6a63', dim2: '#8f8a82',
  border: '#3a3935', border2: '#2f2e2b', rust: '#b9502c', rustHover: '#c9603a', green: '#8b9c7d',
}
const MONO = "'JetBrains Mono', ui-monospace, monospace"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div data-theme="dark" dir="ltr" style={{ minHeight: '100vh', background: C.bg, color: C.text, fontFamily: 'Archivo, Helvetica, sans-serif' }}>
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* ── LEFT: form column ── */}
        <div className="flex min-h-screen flex-col px-6 py-8 sm:px-10 lg:px-16 lg:py-10">
          <Link href="/" className="flex items-center gap-2.5" style={{ width: 'fit-content' }}>
            <img src="/flowly-mark-cream.png" alt="Flowly" style={{ height: 19, width: 'auto', display: 'block' }} />
            <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: '.14em' }}>FLOWLY</span>
          </Link>

          <div className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-[380px]">{children}</div>
          </div>

          <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: '.08em', color: C.dim }}>© 2026 FLOWLY / SECURE SIGN-IN</div>
        </div>

        {/* ── RIGHT: brand / operations panel ── */}
        <div className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between" style={{ borderLeft: `1px solid ${C.border}`, background: C.panel2, padding: 48 }}>
          {/* subtle dot grid */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.05) 1px, transparent 1.2px)', backgroundSize: '28px 28px', WebkitMaskImage: 'radial-gradient(ellipse 700px 600px at 70% 20%, rgba(0,0,0,.7), transparent 75%)', maskImage: 'radial-gradient(ellipse 700px 600px at 70% 20%, rgba(0,0,0,.7), transparent 75%)' }} />
          <div style={{ position: 'absolute', top: -120, right: -80, width: 460, height: 460, background: 'radial-gradient(ellipse at center, rgba(185,80,44,.14), transparent 65%)', filter: 'blur(70px)' }} />

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 11 }}>
            <img src="/flowly-mark-cream.png" alt="" style={{ height: 20, width: 'auto', display: 'block' }} />
            <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: '.14em' }}>FLOWLY</span>
          </div>

          <div style={{ position: 'relative' }}>
            <h2 style={{ margin: 0, fontSize: 46, lineHeight: 1.02, fontWeight: 700, letterSpacing: '-.035em' }}>
              Run your business.<br /><span style={{ color: C.muted }}>Let Flowly handle the flow.</span>
            </h2>
            <div style={{ marginTop: 20, fontFamily: MONO, fontSize: 11, letterSpacing: '.08em', color: C.dim, lineHeight: 2 }}>
              LEADS / BOOKINGS / INVOICES / FOLLOW-UPS<br />ONE INTELLIGENT WORKSPACE
            </div>

            {/* mini status card */}
            <div style={{ marginTop: 34, maxWidth: 380, border: `1px solid ${C.border}`, borderRadius: 8, background: C.panel, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 13px', borderBottom: `1px solid ${C.border2}`, fontFamily: MONO, fontSize: 10, letterSpacing: '.06em', color: C.dim }}>
                <span style={{ display: 'flex', gap: 5 }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: C.border, display: 'block' }} />)}</span>
                <span style={{ marginLeft: 6 }}>app.flowly.com</span>
                <span style={{ flex: 1 }} />
                <span style={{ color: C.green }}>● AI STATUS / ACTIVE</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                {[['REVENUE', '$18,420', '+14.8%', C.green], ['BOOKINGS', '47', '82% CONFIRMED', C.dim2]].map(([l, v, s, sc], i) => (
                  <div key={l} style={{ padding: '15px 16px', borderRight: i === 0 ? `1px solid ${C.border2}` : undefined }}>
                    <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: '.1em', color: C.dim }}>{l}</div>
                    <div style={{ fontFamily: MONO, fontSize: 22, fontWeight: 500, marginTop: 8, letterSpacing: '-.02em' }}>{v}</div>
                    <div style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: '.06em', color: sc, marginTop: 6 }}>{s}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, fontFamily: MONO, fontSize: 10, letterSpacing: '.08em', color: C.dim }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.green, display: 'inline-block' }} />SYSTEM STATUS / OPERATIONAL
          </div>
        </div>
      </div>
    </div>
  )
}

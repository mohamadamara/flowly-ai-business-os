/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata = { title: 'Terms of Service — Flowly' }

const sections = [
  {
    h: 'Your account',
    p: 'You are responsible for your workspace and for keeping your login credentials secure. You must provide accurate information when you sign up.',
  },
  {
    h: 'Acceptable use',
    p: 'Use Flowly to run your business — not to store unlawful content, spam others, or attempt to access workspaces that are not yours.',
  },
  {
    h: 'Your data stays yours',
    p: 'Everything you add to Flowly — clients, projects, documents, invoices — belongs to you. We only process it to provide the service, as described in our Privacy Policy.',
  },
  {
    h: 'Billing',
    p: 'Paid plans renew monthly and can be cancelled at any time from Workspace Settings. When you cancel, your plan stays active until the end of the billing period.',
  },
  {
    h: 'Service changes',
    p: 'We may improve or change features over time. If we ever discontinue the service, you will have the chance to export your data first.',
  },
  {
    h: 'Contact',
    p: 'Questions about these terms? Reach us at hello@flowly.app.',
  },
]

export default function TermsPage() {
  return (
    <div data-theme="dark" dir="ltr" className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-2xl px-5 py-16 lg:py-24">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/flowly-mark-cream.png" alt="Flowly" style={{ height: 20, width: 'auto', display: 'block' }} />
            <span style={{ fontFamily: 'Archivo, sans-serif', fontSize: 15, fontWeight: 700, letterSpacing: '.14em' }}>FLOWLY</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white">
            <ArrowLeft size={15} /> Back to home
          </Link>
        </div>
        <h1 className="mt-12 font-syne text-3xl font-bold lg:text-4xl">Terms of Service</h1>
        <p className="mt-3 text-sm text-white/50">Last updated: July 2026</p>
        <div className="mt-10 space-y-8">
          {sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-syne text-lg font-semibold">{s.h}</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{s.p}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

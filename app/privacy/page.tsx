/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata = { title: 'Privacy Policy — Flowly' }

const sections = [
  {
    h: 'What we collect',
    p: 'We collect the information you give us when you create a workspace — your name, email, business name, and the clients, projects, tasks, documents and invoices you add while using Flowly.',
  },
  {
    h: 'How we use it',
    p: 'Your data is used only to run your workspace: showing your dashboard, storing your files, and sending the notifications you ask for. We never sell your data or share it with advertisers.',
  },
  {
    h: 'Where it lives',
    p: 'Every record is isolated per business with row-level security. Files are stored in private, per-business storage that only your workspace can access.',
  },
  {
    h: 'Your control',
    p: 'You can export or delete your data at any time from Workspace Settings. Deleting your workspace permanently removes your records from our systems.',
  },
  {
    h: 'Questions',
    p: 'If anything here is unclear, contact us at hello@flowly.app and we will get back to you.',
  },
]

export default function PrivacyPage() {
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
        <h1 className="mt-12 font-syne text-3xl font-bold lg:text-4xl">Privacy Policy</h1>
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

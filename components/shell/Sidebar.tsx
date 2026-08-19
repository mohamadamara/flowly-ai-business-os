'use client'
/* eslint-disable @next/next/no-img-element */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'
import { LogOut, Settings, HelpCircle } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/navigation'
import { useT } from '@/lib/i18n'
import type { Business } from '@/types'

const RUST = 'var(--fl-rust)'

interface SidebarProps {
  business: Pick<Business, 'name' | 'plan' | 'category'>
  userEmail: string
  onNavigate?: () => void
}

function isActive(pathname: string, href: string) {
  if (href === '/dashboard') return pathname === '/dashboard'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function Sidebar({ business, userEmail, onNavigate }: SidebarProps) {
  const pathname = usePathname()
  const { t } = useT()
  const initial = (business.name || 'F').charAt(0).toUpperCase()

  // Settings lives in the footer (like the design); everything else is the main nav.
  const mainNav = NAV_ITEMS.filter((i) => i.href !== '/dashboard/settings')
  const settings = NAV_ITEMS.find((i) => i.href === '/dashboard/settings')

  return (
    <div className="flex h-full w-[280px] flex-col border-r border-line rtl:border-l rtl:border-r-0" style={{ background: 'var(--fl-sidebar)' }}>
      {/* Logo */}
      <div className="flex h-[57px] flex-none items-center gap-2.5 border-b border-line px-4">
        <img src="/flowly-mark-rust.png" alt="Flowly" style={{ height: 17, width: 'auto', display: 'block' }} />
        <span className="font-syne text-[15px] font-bold tracking-tight text-white" style={{ fontFamily: 'Archivo, sans-serif', letterSpacing: '-0.02em' }}>FLOWLY</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3.5">
        <div className="px-2 pb-2.5 pt-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-white/40">{t('sidebar.workspace') || 'Workspace'}</div>
        <div className="flex flex-col gap-px">
          {mainNav.map((item, i) => {
            const active = isActive(pathname, item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={clsx(
                  'group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 transition-colors duration-150',
                  active ? 'bg-surface text-white' : 'text-white/60 hover:bg-surface hover:text-white/90'
                )}
              >
                <span className="absolute -left-2.5 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r-sm rtl:left-auto rtl:right-[-10px] rtl:rounded-l-sm rtl:rounded-r-none" style={{ background: active ? RUST : 'transparent' }} />
                <span className="w-3.5 flex-none font-mono text-[9.5px]" style={{ color: active ? RUST : 'var(--fl-dim)' }}>{String(i + 1).padStart(2, '0')}</span>
                <Icon size={15} className="flex-none" style={{ color: active ? 'var(--fl-text)' : 'var(--fl-mut)' }} />
                <span className="text-[13px]" style={{ fontFamily: 'Archivo, sans-serif', fontWeight: active ? 500 : 400, letterSpacing: '-0.005em' }}>{t(item.labelKey)}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Footer utility links */}
      <div className="flex flex-none flex-col gap-px border-t border-line p-2.5">
        {settings && (
          <Link href={settings.href} onClick={onNavigate} className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-white/60 transition-colors hover:bg-surface hover:text-white/90">
            <Settings size={15} className="flex-none" style={{ color: 'var(--fl-mut)' }} />
            <span className="text-[13px]" style={{ fontFamily: 'Archivo, sans-serif' }}>{t(settings.labelKey)}</span>
          </Link>
        )}
        <a href="mailto:mohamadaamara545@gmail.com?subject=Flowly%20-%20Support" className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-white/60 transition-colors hover:bg-surface hover:text-white/90">
          <HelpCircle size={15} className="flex-none" style={{ color: 'var(--fl-mut)' }} />
          <span className="text-[13px]" style={{ fontFamily: 'Archivo, sans-serif' }}>Help &amp; Support</span>
        </a>
      </div>

      {/* User / business block */}
      <div className="flex flex-none items-center gap-2.5 border-t border-line p-3">
        <div className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-md border border-line font-mono text-[10px] font-semibold" style={{ background: 'var(--fl-panel2)', color: RUST }}>{initial}</div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-medium text-white" style={{ fontFamily: 'Archivo, sans-serif' }}>{business.name}</div>
          <div className="truncate font-mono text-[9px] uppercase tracking-[0.12em] text-white/40">{business.plan || userEmail || 'owner'}</div>
        </div>
        <form action="/api/auth/signout" method="post" className="flex-none">
          <button type="submit" className="text-white/35 transition hover:text-white/70" title="Sign out" aria-label="Sign out">
            <LogOut size={15} />
          </button>
        </form>
      </div>
    </div>
  )
}

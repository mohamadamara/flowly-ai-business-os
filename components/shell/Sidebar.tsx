'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'
import { LogOut, Sparkles } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/navigation'
import type { Business } from '@/types'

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
  const initial = (business.name || 'F').charAt(0).toUpperCase()
  const showUpgrade = business.plan !== 'team'

  return (
    <div className="flex h-full w-[280px] flex-col border-r border-line bg-surface">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 pt-6">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl font-syne text-base font-bold text-white"
          style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
        >
          F
        </div>
        <div className="leading-tight">
          <div className="font-syne text-[19px] font-bold text-white">Flowly</div>
          <div className="text-[11px] font-medium uppercase tracking-wider text-white/35">AI Business OS</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-7 flex-1 space-y-1 px-3">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={clsx(
                'group relative flex items-center gap-3 rounded-control px-3 py-2.5 text-sm transition duration-200',
                active
                  ? 'border border-line bg-gradient-to-r from-primary/15 to-secondary/15 text-white shadow-glow-active'
                  : 'border border-transparent text-white/45 hover:bg-white/[0.04] hover:text-white/80'
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 -translate-y-1/2 rounded-r-full" style={{ width: 3, background: 'linear-gradient(180deg,#00B4FF,#7B2FFF)' }} />
              )}
              <Icon size={18} className={active ? 'text-primary' : ''} />
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer: user + plan + upgrade */}
      <div className="mt-auto space-y-3 border-t border-line p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-white">{business.name}</p>
            <p className="truncate text-[11px] text-white/40">{userEmail || business.category || 'business'}</p>
          </div>
          <form action="/api/auth/signout" method="post">
            <button type="submit" className="text-white/35 transition hover:text-white/70" title="Sign out">
              <LogOut size={15} />
            </button>
          </form>
        </div>

        <div className="flex items-center justify-between rounded-control border border-line bg-white/[0.02] px-3 py-2">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-white/35">Current plan</p>
            <p className="text-sm font-semibold capitalize text-white">{business.plan}</p>
          </div>
          {showUpgrade && (
            <Link
              href="/dashboard/settings"
              onClick={onNavigate}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
            >
              <Sparkles size={12} />
              Upgrade
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

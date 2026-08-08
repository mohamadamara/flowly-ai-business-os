'use client'

import { useState } from 'react'
import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import { LocaleProvider } from '@/lib/i18n'
import { BusinessProvider } from '@/lib/business-context'
import type { Business } from '@/types'

interface DashboardShellProps {
  business: Business
  userEmail: string
  children: ReactNode
}

export default function DashboardShell({ business, userEmail, children }: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <LocaleProvider>
      <BusinessProvider business={business} userEmail={userEmail}>
      <div className="min-h-screen bg-bg text-white">
        {/* Desktop sidebar (fixed) */}
        <aside className="fixed inset-y-0 left-0 z-sidebar hidden lg:block rtl:left-auto rtl:right-0">
          <Sidebar business={business} userEmail={userEmail} />
        </aside>

        {/* Mobile drawer */}
        <div className={clsx('lg:hidden', mobileOpen ? '' : 'pointer-events-none')}>
          <div
            className={clsx(
              'fixed inset-0 z-drawer bg-black/60 transition-opacity duration-200',
              mobileOpen ? 'opacity-100' : 'opacity-0'
            )}
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={clsx(
              'fixed inset-y-0 left-0 z-drawer transition-transform duration-200 rtl:left-auto rtl:right-0',
              mobileOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
            )}
          >
            <Sidebar business={business} userEmail={userEmail} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>

        {/* Content column */}
        <div className="lg:pl-[280px] rtl:lg:pl-0 rtl:lg:pr-[280px]">
          <TopBar onMenu={() => setMobileOpen(true)} />
          <main className="mx-auto w-full max-w-[1600px] px-5 py-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
      </BusinessProvider>
    </LocaleProvider>
  )
}

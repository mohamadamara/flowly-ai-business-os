'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Bell, Menu, Plus, Search } from 'lucide-react'
import Dropdown from '@/components/ui/Dropdown'
import ThemeToggle from './ThemeToggle'
import LanguageToggle from './LanguageToggle'
import { getRouteKeys, NEW_MENU_ITEMS } from '@/lib/navigation'
import { useT } from '@/lib/i18n'

interface TopBarProps {
  onMenu: () => void
}

export default function TopBar({ onMenu }: TopBarProps) {
  const pathname = usePathname()
  const { t } = useT()
  const keys = getRouteKeys(pathname)
  const [query, setQuery] = useState('')

  return (
    <header className="sticky top-0 z-topbar border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-4 px-5 lg:px-8">
        {/* Mobile menu toggle */}
        <button
          onClick={onMenu}
          className="rounded-lg p-2 text-white/60 transition hover:bg-white/[0.05] hover:text-white lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        {/* Page title + description */}
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-syne text-lg font-bold text-white">{t(keys.titleKey)}</h1>
          <p className="hidden truncate text-xs text-white/40 sm:block">{t(keys.descKey)}</p>
        </div>

        {/* Search (foundation — wiring comes in a later phase) */}
        <div className="relative hidden md:block">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/35 rtl:left-auto rtl:right-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('topbar.search')}
            className="w-56 rounded-control border border-line bg-surface px-4 py-2 pl-9 text-sm text-white placeholder-white/30 outline-none transition focus:border-primary/50 rtl:pl-4 rtl:pr-9"
          />
        </div>

        {/* Language + theme toggles */}
        <LanguageToggle />
        <ThemeToggle />

        {/* Notifications */}
        <Dropdown
          align="right"
          width={280}
          trigger={
            <span className="relative flex h-9 w-9 items-center justify-center rounded-control border border-line bg-surface text-white/60 transition hover:text-white">
              <Bell size={16} />
            </span>
          }
        >
          <div className="px-3 py-2">
            <p className="text-sm font-medium text-white">{t('topbar.notifications')}</p>
          </div>
          <div className="px-3 py-6 text-center text-xs text-white/40">{t('topbar.caught')}</div>
        </Dropdown>

        {/* Global + New menu */}
        <Dropdown
          align="right"
          width={220}
          trigger={
            <span className="inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2 text-sm font-medium text-[#fff] transition-colors hover:bg-[#33C2FF]">
              <Plus size={15} />
              {t('topbar.new')}
            </span>
          }
        >
          {NEW_MENU_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.labelKey}
                href={item.href}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-white/70 transition hover:bg-white/[0.06] hover:text-white"
              >
                <span className="text-white/50">
                  <Icon size={15} />
                </span>
                {t(item.labelKey)}
              </Link>
            )
          })}
        </Dropdown>
      </div>
    </header>
  )
}

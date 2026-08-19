'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { Bell, Menu, Plus, Search, ArrowRight } from 'lucide-react'
import Dropdown from '@/components/ui/Dropdown'
import ThemeToggle from './ThemeToggle'
import LanguageToggle from './LanguageToggle'
import { getRouteKeys, NEW_MENU_ITEMS, NAV_ITEMS } from '@/lib/navigation'
import { useT } from '@/lib/i18n'

const RUST = 'var(--fl-rust)'

interface TopBarProps {
  onMenu: () => void
}

export default function TopBar({ onMenu }: TopBarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useT()
  const keys = getRouteKeys(pathname)

  const [paletteOpen, setPaletteOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [sel, setSel] = useState(0)

  // ⌘K command palette — routes to real pages.
  const commands = useMemo(
    () =>
      [
        ...NAV_ITEMS.map((i) => ({ label: t(i.labelKey), href: i.href, hint: 'GO' })),
        ...NEW_MENU_ITEMS.map((i) => ({ label: t(i.labelKey), href: i.href, hint: 'NEW' })),
      ].filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase())),
    [t, query]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(true); setQuery(''); setSel(0)
        return
      }
      if (!paletteOpen) return
      if (e.key === 'Escape') setPaletteOpen(false)
      if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, commands.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
      if (e.key === 'Enter' && commands[sel]) { setPaletteOpen(false); router.push(commands[sel].href) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [paletteOpen, commands, sel, router])

  const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase().replace(/,/g, ' /')

  return (
    <header className="sticky top-0 z-topbar border-b border-line bg-bg/90 backdrop-blur-xl">
      <div className="flex h-[57px] items-center gap-3 px-4 lg:px-5">
        <button onClick={onMenu} className="rounded-md p-2 text-white/60 transition hover:bg-surface hover:text-white lg:hidden" aria-label="Open menu">
          <Menu size={19} />
        </button>

        {/* Page title + date */}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[15px] font-semibold text-white" style={{ fontFamily: 'Archivo, sans-serif', letterSpacing: '-0.015em' }}>{t(keys.titleKey)}</h1>
          <p className="hidden truncate font-mono text-[9.5px] uppercase tracking-[0.11em] text-white/40 sm:block">{dateLabel}</p>
        </div>

        {/* ⌘K search */}
        <button
          onClick={() => { setPaletteOpen(true); setQuery(''); setSel(0) }}
          className="hidden items-center gap-2.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-white/40 transition hover:border-line-strong md:flex"
          style={{ width: 212 }}
        >
          <Search size={13} />
          <span className="text-[12px]" style={{ fontFamily: 'Archivo, sans-serif' }}>Search</span>
          <span className="ml-auto rounded border border-line px-1.5 py-0.5 font-mono text-[9.5px]">⌘K</span>
        </button>

        <LanguageToggle />
        <ThemeToggle />

        {/* Notifications */}
        <Dropdown
          align="right"
          width={280}
          trigger={
            <span className="relative flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface text-white/60 transition hover:text-white">
              <Bell size={15} />
              <span className="absolute right-1.5 top-1.5 h-[5px] w-[5px] rounded-full" style={{ background: RUST, border: '1.5px solid var(--bg)' }} />
            </span>
          }
        >
          <div className="px-3 py-2"><p className="text-sm font-medium text-white">{t('topbar.notifications')}</p></div>
          <div className="px-3 py-6 text-center text-xs text-white/40">{t('topbar.caught')}</div>
        </Dropdown>

        {/* New menu */}
        <Dropdown
          align="right"
          width={220}
          trigger={
            <span className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[12.5px] font-medium transition-colors" style={{ background: RUST, color: '#191918' }}>
              <Plus size={14} />
              {t('topbar.new')}
            </span>
          }
        >
          {NEW_MENU_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <Link key={item.labelKey} href={item.href} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-white/70 transition hover:bg-surface hover:text-white">
                <span className="text-white/50"><Icon size={15} /></span>
                {t(item.labelKey)}
              </Link>
            )
          })}
        </Dropdown>
      </div>

      {/* Command palette */}
      {paletteOpen && (
        <div onClick={() => setPaletteOpen(false)} className="fixed inset-0 z-[60] flex justify-center px-5 pt-[14vh]" style={{ background: 'rgba(15,15,14,.72)' }}>
          <div onClick={(e) => e.stopPropagation()} className="h-fit w-full max-w-[520px] overflow-hidden rounded-lg border border-line-strong" style={{ background: 'var(--fl-pop)', boxShadow: '0 20px 50px rgba(0,0,0,.45)' }}>
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3.5">
              <Search size={14} className="flex-none text-white/40" />
              <input
                autoFocus
                value={query}
                onChange={(e) => { setQuery(e.target.value); setSel(0) }}
                placeholder="What would you like to do?"
                className="flex-1 bg-transparent text-[14px] text-white outline-none placeholder:text-white/35"
                style={{ fontFamily: 'Archivo, sans-serif' }}
              />
              <span className="rounded border border-line px-1.5 py-1 font-mono text-[9px] tracking-wider text-white/40">ESC</span>
            </div>
            <div className="max-h-[46vh] overflow-y-auto p-2">
              <div className="px-2.5 pb-2.5 pt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">{query.trim() ? 'Results' : 'Quick actions'}</div>
              {commands.length === 0 ? (
                <div className="px-2.5 py-6 text-center text-[12px] text-white/40" style={{ fontFamily: 'Archivo, sans-serif' }}>No matching action.</div>
              ) : (
                commands.map((c, i) => (
                  <button
                    key={c.href + c.label}
                    onMouseEnter={() => setSel(i)}
                    onClick={() => { setPaletteOpen(false); router.push(c.href) }}
                    className="flex w-full items-center gap-3 rounded-md px-2.5 py-2.5 text-left"
                    style={{ background: sel === i ? 'var(--fl-panel2)' : 'transparent' }}
                  >
                    <span className="flex h-5 w-5 flex-none items-center justify-center rounded border border-line font-mono text-[9px]" style={{ background: 'var(--fl-panel2)', color: sel === i ? RUST : 'var(--fl-mut)' }}>{c.label.charAt(0)}</span>
                    <span className="text-[13px]" style={{ fontFamily: 'Archivo, sans-serif', color: sel === i ? 'var(--fl-text)' : 'var(--fl-sec)' }}>{c.label}</span>
                    <span className="ml-auto font-mono text-[9.5px] tracking-wider text-white/40">{c.hint}</span>
                    {sel === i && <ArrowRight size={13} style={{ color: RUST }} />}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

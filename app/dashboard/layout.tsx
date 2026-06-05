import type { ReactNode } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  Calendar,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Receipt,
  Settings,
  TrendingUp,
  Users,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { Business, BusinessPlan } from '@/types'

type NavItem = {
  label: string
  href: string
  icon: ReactNode
}

const navItems: NavItem[] = [
  { label: 'Home', href: '/dashboard', icon: <LayoutDashboard size={18} /> },
  { label: 'Inbox', href: '/dashboard/inbox', icon: <MessageSquare size={18} /> },
  { label: 'Bookings', href: '/dashboard/bookings', icon: <Calendar size={18} /> },
  { label: 'Customers', href: '/dashboard/customers', icon: <Users size={18} /> },
  { label: 'Invoices', href: '/dashboard/invoices', icon: <Receipt size={18} /> },
  { label: 'Growth', href: '/dashboard/growth', icon: <TrendingUp size={18} /> },
  { label: 'Settings', href: '/dashboard/settings', icon: <Settings size={18} /> },
]

const mobileNavItems: NavItem[] = [
  { label: 'Home', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
  { label: 'Inbox', href: '/dashboard/inbox', icon: <MessageSquare size={20} /> },
  { label: 'Bookings', href: '/dashboard/bookings', icon: <Calendar size={20} /> },
  { label: 'Customers', href: '/dashboard/customers', icon: <Users size={20} /> },
  { label: 'Settings', href: '/dashboard/settings', icon: <Settings size={20} /> },
]

function planBadgeClass(plan: BusinessPlan) {
  if (plan === 'starter') return 'bg-blue-500/15 text-blue-300 border border-blue-400/20'
  if (plan === 'pro') return 'bg-purple-500/15 text-purple-300 border border-purple-400/20'
  if (plan === 'team') return 'text-white border border-transparent'
  return 'bg-white/10 text-white/70 border border-white/10'
}

function planBadgeStyle(plan: BusinessPlan) {
  if (plan === 'team') {
    return { background: 'linear-gradient(135deg, rgba(0,180,255,0.25), rgba(123,47,255,0.25))' }
  }
  return undefined
}

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = createClient()

  const { data: { user }, error } = await supabase.auth.getUser()

if (error || !user) {
    redirect('/login')
  }

const { data: business } = await supabase
    .from('businesses')
    .select('*')
    .eq('owner_id', user.id)
    .single<Business>()

  if (!business) {
    redirect('/onboarding')
  }

  return (
    <div className="min-h-screen bg-[#080810] text-white">
      <aside className="fixed inset-y-0 left-0 hidden w-[240px] border-r border-white/[0.06] bg-[#0E0E1A] md:flex md:flex-col">
        <div className="flex items-center gap-3 px-5 pt-6">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-base font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)', fontFamily: "'Syne', sans-serif" }}
          >
            F
          </div>
          <span className="text-[20px] font-semibold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            Flowly
          </span>
        </div>

        <div className="px-5 pt-4">
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${planBadgeClass(
              business.plan
            )}`}
            style={planBadgeStyle(business.plan)}
          >
            {business.plan}
          </span>
        </div>

        <nav className="mt-5 space-y-1 px-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/45 transition hover:bg-white/[0.04] hover:text-white/70"
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto border-t border-white/5 px-4 py-4">
          <p className="text-[13px] font-medium text-white">{business.name}</p>
          <p className="mt-0.5 text-[11px] capitalize text-white/35">{business.category || 'business'}</p>
          <form action="/api/auth/signout" method="post" className="mt-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 text-xs text-white/40 transition hover:text-white/70"
            >
              <LogOut size={14} />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="min-h-screen px-4 pb-24 pt-6 md:ml-[240px] md:p-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.06] bg-[#0E0E1A] md:hidden">
        <div className="flex items-stretch">
          {mobileNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-1 flex-col items-center gap-1 py-3 text-white/35 transition hover:text-white/70"
            >
              {item.icon}
              <span className="text-[10px]">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}

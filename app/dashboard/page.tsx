import Link from 'next/link'
import { AlertCircle, Calendar, DollarSign, MessageSquare, Plus, Receipt, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { Booking, BookingStatus, Business } from '@/types'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

function statusBadgeClass(status: BookingStatus) {
  if (status === 'confirmed') return 'bg-blue-500/15 text-blue-400'
  if (status === 'completed') return 'bg-green-500/15 text-green-400'
  if (status === 'no-show') return 'bg-red-500/15 text-red-400'
  return 'bg-white/10 text-white/40'
}

function monthBounds(date = new Date()) {
  const currentMonthStart = new Date(date.getFullYear(), date.getMonth(), 1)
  const lastMonthStart = new Date(date.getFullYear(), date.getMonth() - 1, 1)
  return { currentMonthStart, lastMonthStart }
}

export default async function DashboardHomePage() {
  const supabase = createClient()

  let business: Business | null = null
  let bookingsToday = 0
  let paidThisMonth: { amount: number | null }[] = []
  let paidLastMonth: { amount: number | null }[] = []
  let unpaidInvoices: { amount: number | null; status: string | null }[] = []
  let unreadCount = 0
  let todayBookings: (Pick<Booking, 'id' | 'scheduled_at' | 'service_name' | 'price' | 'status'> & {
    customer: { name: string } | { name: string }[] | null
  })[] = []

  try {
    const { data: authData } = await supabase.auth.getUser()

    if (!authData.user) {
      return (
        <div className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-8 text-center">
          <p className="text-white/80">Please sign in to access your dashboard.</p>
          <Link
            href="/login"
            className="mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
          >
            Go to Login
          </Link>
        </div>
      )
    }

    const { data: businessData } = await supabase
      .from('businesses')
      .select('*')
      .eq('owner_id', authData.user.id)
      .single<Business>()

    business = businessData ?? null

    if (business) {
      const todayStart = new Date()
      todayStart.setHours(0, 0, 0, 0)
      const tomorrowStart = new Date(todayStart)
      tomorrowStart.setDate(todayStart.getDate() + 1)

      const { currentMonthStart, lastMonthStart } = monthBounds()

      const [bookingsTodayRes, paidThisMonthRes, paidLastMonthRes, unpaidInvoicesRes, unreadCountRes, todayBookingsRes] =
        await Promise.all([
          supabase
            .from('bookings')
            .select('id', { count: 'exact', head: true })
            .eq('business_id', business.id)
            .eq('status', 'confirmed')
            .gte('scheduled_at', todayStart.toISOString())
            .lt('scheduled_at', tomorrowStart.toISOString()),
          supabase
            .from('invoices')
            .select('amount')
            .eq('business_id', business.id)
            .eq('status', 'paid')
            .gte('created_at', currentMonthStart.toISOString()),
          supabase
            .from('invoices')
            .select('amount')
            .eq('business_id', business.id)
            .eq('status', 'paid')
            .gte('created_at', lastMonthStart.toISOString())
            .lt('created_at', currentMonthStart.toISOString()),
          supabase
            .from('invoices')
            .select('amount,status')
            .eq('business_id', business.id)
            .in('status', ['sent', 'overdue']),
          supabase
            .from('messages')
            .select('id', { count: 'exact', head: true })
            .eq('business_id', business.id)
            .eq('direction', 'inbound')
            .is('read_at', null),
          supabase
            .from('bookings')
            .select('id, scheduled_at, service_name, price, status, customer:customers(name)')
            .eq('business_id', business.id)
            .gte('scheduled_at', todayStart.toISOString())
            .lt('scheduled_at', tomorrowStart.toISOString())
            .order('scheduled_at', { ascending: true }),
        ])

      bookingsToday = Number(bookingsTodayRes.count) || 0
      paidThisMonth = (paidThisMonthRes.data || []) as { amount: number | null }[]
      paidLastMonth = (paidLastMonthRes.data || []) as { amount: number | null }[]
      unpaidInvoices = (unpaidInvoicesRes.data || []) as { amount: number | null; status: string | null }[]
      unreadCount = Number(unreadCountRes.count) || 0
      todayBookings = (todayBookingsRes.data || []) as (Pick<Booking, 'id' | 'scheduled_at' | 'service_name' | 'price' | 'status'> & {
        customer: { name: string } | { name: string }[] | null
      })[]
    }
  } catch {
    business = null
  }

  if (!business) {
    return (
      <div className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-8 text-center">
        <Sparkles className="mx-auto text-[#00B4FF]" />
        <p className="mt-3 text-white font-medium">Welcome to Flowly! Complete your setup to get started.</p>
        <Link
          href="/onboarding"
          className="mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
        >
          Complete Setup
        </Link>
      </div>
    )
  }

  const bookings_today = Number(bookingsToday) || 0
  const revenue_month = (paidThisMonth || []).reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
  const revenue_last_month = (paidLastMonth || []).reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
  const unpaid_count = Number((unpaidInvoices || []).length) || 0
  const unpaid_amount = (unpaidInvoices || []).reduce((sum, row) => sum + (Number(row.amount) || 0), 0)
  const unread_count = Number(unreadCount) || 0

  const revenueDelta = revenue_last_month > 0 ? ((revenue_month - revenue_last_month) / revenue_last_month) * 100 : null

  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const schedule = todayBookings || []

  return (
    <div>
      <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
        Good morning, {business.name} 👋
      </h1>
      <p className="mt-1 text-sm text-white/40">{dateLabel}</p>

      <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0E0E1A] p-5">
          <div className="inline-flex rounded-lg bg-[#00B4FF]/15 p-2 text-[#00B4FF]">
            <Calendar size={18} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            {bookings_today}
          </p>
          <p className="mt-1 text-sm text-white/40">Today&apos;s Bookings</p>
          <p className="mt-2 text-xs text-white/40">appointments confirmed</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0E0E1A] p-5">
          <div className="inline-flex rounded-lg bg-[#7B2FFF]/15 p-2 text-[#7B2FFF]">
            <DollarSign size={18} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            {formatCurrency(revenue_month)}
          </p>
          <p className="mt-1 text-sm text-white/40">Monthly Revenue</p>
          <p className="mt-2 text-xs">
            {revenueDelta === null ? (
              <span className="text-white/40">first month</span>
            ) : revenueDelta >= 0 ? (
              <span className="text-green-400">+{Math.round(revenueDelta)}%</span>
            ) : (
              <span className="text-red-400">{Math.round(revenueDelta)}%</span>
            )}
          </p>
        </div>

        <div
          className="rounded-2xl border bg-[#0E0E1A] p-5"
          style={{ borderColor: unpaid_count > 0 ? 'rgba(255,107,107,0.2)' : 'rgba(255,255,255,0.08)' }}
        >
          <div className="inline-flex rounded-lg bg-[#FF6B6B]/15 p-2 text-[#FF6B6B]">
            <AlertCircle size={18} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            {unpaid_count}
          </p>
          <p className="mt-1 text-sm text-white/40">Unpaid Invoices</p>
          <p className="mt-2 text-xs text-white/50">{formatCurrency(unpaid_amount)} waiting</p>
        </div>

        <div
          className="rounded-2xl border bg-[#0E0E1A] p-5"
          style={{ borderColor: unread_count > 0 ? 'rgba(0,180,255,0.2)' : 'rgba(255,255,255,0.08)' }}
        >
          <div className="inline-flex rounded-lg bg-[#00B4FF]/15 p-2 text-[#00B4FF]">
            <MessageSquare size={18} />
          </div>
          <p className="mt-3 text-3xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            {unread_count}
          </p>
          <p className="mt-1 text-sm text-white/40">Unread Messages</p>
          <Link href="/dashboard/inbox" className="mt-2 inline-block text-xs text-[#00B4FF]">
            View inbox →
          </Link>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
          Today&apos;s Schedule
        </h2>

        <div className="mt-4 space-y-3">
          {schedule.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0E0E1A] px-5 py-8 text-center">
              <Calendar className="mx-auto text-white/30" />
              <p className="mt-3 text-sm text-white/70">No bookings today</p>
              <Link
                href="/dashboard/bookings"
                className="mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white"
                style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
              >
                <Plus size={16} />
                New Booking
              </Link>
            </div>
          ) : (
            schedule.map((booking) => {
              const customer = Array.isArray(booking.customer) ? booking.customer[0] : booking.customer
              return (
                <div
                  key={booking.id}
                  className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#0E0E1A] px-5 py-4"
                >
                  <div className="w-16 text-sm font-semibold text-white">
                    {new Date(booking.scheduled_at).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </div>
                  <div className="h-8 w-px bg-white/10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">{customer?.name || 'Walk-in customer'}</p>
                    <p className="mt-0.5 truncate text-xs text-white/40">{booking.service_name || 'Service'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-white">{formatCurrency(Number(booking.price || 0))}</p>
                    <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] ${statusBadgeClass(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>
 
      <section className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          href="/dashboard/bookings"
          className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
        >
          <Plus size={16} />
          New Booking
        </Link>

        <Link
          href="/dashboard/invoices"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/80 transition hover:bg-white/5"
        >
          <Receipt size={16} />
          Send Invoice
        </Link>

        <Link
          href="/dashboard/inbox"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/80 transition hover:bg-white/5"
        >
          <MessageSquare size={16} />
          View Inbox
        </Link>
      </section>
    </div>
  )
}

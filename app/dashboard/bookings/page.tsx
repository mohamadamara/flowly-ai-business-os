'use client'

import { useEffect, useState, useMemo } from 'react'
import { Plus, Search, Calendar, Clock, Check, X, ChevronLeft, ChevronRight, MoreVertical, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useBusiness } from '@/lib/business-context'
import { useCachedQuery } from '@/lib/use-cached-query'
import { formatCurrency } from '@/lib/format'
import type { Booking, BookingStatus, Customer, Service } from '@/types'

type FilterTab = 'upcoming' | 'completed' | 'cancelled'

function statusBadgeClass(status: BookingStatus) {
  if (status === 'confirmed') return 'bg-blue-500/15 text-blue-400'
  if (status === 'completed') return 'bg-green-500/15 text-green-400'
  if (status === 'cancelled') return 'bg-red-500/15 text-red-400'
  if (status === 'no-show') return 'bg-orange-500/15 text-orange-400'
  return 'bg-white/10 text-white/40'
}

// Debounce a value so we don't fire a DB query on every keystroke.
function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return v
}

const PAGE_SIZE = 25

export default function BookingsPage() {
  const supabase = createClient()
  const { business } = useBusiness()
  const [filter, setFilter] = useState<FilterTab>('upcoming')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const debouncedSearch = useDebounced(search, 300)
  useEffect(() => { setPage(0) }, [debouncedSearch, filter])
  const [showModal, setShowModal] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'week'>('list')
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const d = new Date()
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Mon
    return new Date(d.setDate(diff))
  })

  // Clients (picker + search resolution) and services (dropdown + autofill) — narrow columns.
  const { data: customers, loading: customersLoading } = useCachedQuery<Customer[]>(
    `bookings-customers:${business.id}`,
    async () => {
      const { data } = await supabase.from('customers').select('id,name,phone').eq('business_id', business.id).order('name', { ascending: true })
      return (data || []) as Customer[]
    },
    []
  )
  const { data: services, loading: servicesLoading } = useCachedQuery<Service[]>(
    `bookings-services:${business.id}`,
    async () => {
      const { data } = await supabase.from('services').select('id,name,price,duration_min').eq('business_id', business.id).order('name', { ascending: true })
      return (data || []) as Service[]
    },
    []
  )

  // Bookings: Week view fetches only the visible week; List view paginates per status tab + search.
  const term = debouncedSearch.trim().replace(/[%,()]/g, '')
  const weekKey = (() => { const d = new Date(currentWeekStart); d.setHours(0, 0, 0, 0); return d.toISOString() })()
  const BOOKING_SELECT = 'id,scheduled_at,duration_min,status,price,service_name,customer_id,ai_created, customer:customers(id,name)'
  const { data: pageData, setData: setPageData, loading: bookingsLoading, refetch: refetchBookings } = useCachedQuery<{ rows: Booking[]; count: number }>(
    viewMode === 'week' ? `bookings:${business.id}:week:${weekKey}` : `bookings:${business.id}:list:p${page}:f${filter}:q${term.toLowerCase()}`,
    async () => {
      if (viewMode === 'week') {
        const ws = new Date(currentWeekStart); ws.setHours(0, 0, 0, 0)
        const we = new Date(ws); we.setDate(ws.getDate() + 7)
        const { data } = await supabase.from('bookings').select(BOOKING_SELECT)
          .eq('business_id', business.id)
          .gte('scheduled_at', ws.toISOString()).lt('scheduled_at', we.toISOString())
          .order('scheduled_at', { ascending: true })
        const rows = (data || []) as unknown as Booking[]
        return { rows, count: rows.length }
      }
      let q = supabase.from('bookings').select(BOOKING_SELECT, { count: 'exact' }).eq('business_id', business.id)
      if (filter === 'upcoming') q = q.eq('status', 'confirmed')
      else if (filter === 'completed') q = q.eq('status', 'completed')
      else q = q.in('status', ['cancelled', 'no-show'])
      if (term) {
        const ids = customers.filter((c) => c.name.toLowerCase().includes(term.toLowerCase())).map((c) => c.id)
        const parts = [`service_name.ilike.%${term}%`]
        if (ids.length) parts.push(`customer_id.in.(${ids.join(',')})`)
        q = q.or(parts.join(','))
      }
      const from = page * PAGE_SIZE
      const { data, count } = await q.order('scheduled_at', { ascending: true }).range(from, from + PAGE_SIZE - 1)
      return { rows: (data || []) as unknown as Booking[], count: count || 0 }
    },
    { rows: [], count: 0 }
  )
  const bookings = pageData.rows
  const totalCount = pageData.count
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const loading = bookingsLoading || customersLoading || servicesLoading
  
  // Dropdown menus state
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)

  // Booking Modal form states
  const [customerSearchQuery, setCustomerSearchQuery] = useState('')
  const [formData, setFormData] = useState({
    customer_id: '',
    service_id: '',
    date: '',
    time: '',
    notes: '',
    price: '',
    duration_min: '60',
  })

  // Service Selection Auto-fill handler
  function handleServiceSelect(serviceId: string) {
    const service = services.find((s) => s.id === serviceId)
    setFormData((prev) => ({
      ...prev,
      service_id: serviceId,
      price: service ? service.price.toString() : '',
      duration_min: service ? service.duration_min.toString() : '60',
    }))
  }

  async function handleCreateBooking() {
    if (!business || !formData.customer_id || !formData.service_id || !formData.date || !formData.time) return

    const scheduledAt = new Date(`${formData.date}T${formData.time}`)
    const service = services.find((s) => s.id === formData.service_id)

    const { error } = await supabase.from('bookings').insert({
      business_id: business.id,
      customer_id: formData.customer_id,
      service_id: formData.service_id,
      service_name: service?.name,
      price: parseFloat(formData.price) || service?.price || 0,
      duration_min: parseInt(formData.duration_min) || service?.duration_min || 60,
      scheduled_at: scheduledAt.toISOString(),
      notes: formData.notes.trim() || null,
      status: 'confirmed',
    })

    if (!error) {
      setShowModal(false)
      setFormData({ customer_id: '', service_id: '', date: '', time: '', notes: '', price: '', duration_min: '60' })
      setCustomerSearchQuery('')
      // Refetch the current view (list page or the visible week).
      refetchBookings()
    }
  }

  async function updateStatus(bookingId: string, newStatus: BookingStatus) {
    await supabase
      .from('bookings')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', bookingId)
    // Instant badge change, then reconcile (a status change can move a booking out of the active tab).
    setPageData((d) => ({ ...d, rows: d.rows.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b)) }))
    refetchBookings()
  }

  function groupBookingsByDate(bookingsList: Booking[]) {
    const groups: Record<string, Booking[]> = {}
    for (const booking of bookingsList) {
      const date = new Date(booking.scheduled_at).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })
      if (!groups[date]) groups[date] = []
      groups[date].push(booking)
    }
    return groups
  }

  const grouped = groupBookingsByDate(bookings)

  // Week View Calculations & Navigation
  const weekDays = useMemo(() => {
    const days = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(currentWeekStart)
      day.setDate(currentWeekStart.getDate() + i)
      days.push(day)
    }
    return days
  }, [currentWeekStart])

  function prevWeek() {
    setCurrentWeekStart((prev) => {
      const d = new Date(prev)
      d.setDate(prev.getDate() - 7)
      return d
    })
  }

  function nextWeek() {
    setCurrentWeekStart((prev) => {
      const d = new Date(prev)
      d.setDate(prev.getDate() + 7)
      return d
    })
  }

  const weekRangeLabel = useMemo(() => {
    const start = weekDays[0]
    const end = weekDays[6]
    const sameMonth = start.getMonth() === end.getMonth()
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }
    
    if (sameMonth) {
      return `${start.toLocaleDateString('en-US', { month: 'short' })} ${start.getDate()} – ${end.getDate()}, ${start.getFullYear()}`
    }
    return `${start.toLocaleDateString('en-US', options)} – ${end.toLocaleDateString('en-US', options)}, ${start.getFullYear()}`
  }, [weekDays])

  const getBookingsForDay = (day: Date) => {
    return bookings.filter((b) => {
      const bDate = new Date(b.scheduled_at)
      return (
        bDate.getFullYear() === day.getFullYear() &&
        bDate.getMonth() === day.getMonth() &&
        bDate.getDate() === day.getDate()
      )
    })
  }

  return (
    <div data-theme="dark" dir="ltr" className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-[#0E0E1A] p-2 text-[#00B4FF]">
            <Calendar size={18} />
          </div>
          <h1
            className="text-2xl font-bold text-white font-syne"
            style={{ fontFamily: "'Syne', sans-serif" }}
          >
            Bookings
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          {/* View Mode Switcher */}
          <div className="flex rounded-xl bg-[#0E0E1A] border border-white/10 p-0.5">
            <button
              onClick={() => setViewMode('list')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'list' ? 'bg-[#141422] text-[#00B4FF] border border-white/5' : 'text-white/40 hover:text-white/60'
              }`}
            >
              List View
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'week' ? 'bg-[#141422] text-[#00B4FF] border border-white/5' : 'text-white/40 hover:text-white/60'
              }`}
            >
              Week View
            </button>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
          >
            <Plus size={16} />
            New Booking
          </button>
        </div>
      </div>

      {/* List View UI */}
      {viewMode === 'list' && (
        <>
          {/* Search */}
          <div className="mt-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
              <input
                type="text"
                placeholder="Search bookings..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 pl-10 text-sm text-white placeholder-white/30 outline-none focus:border-white/20"
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mt-4 flex gap-4 border-b border-white/10">
            {(['upcoming', 'completed', 'cancelled'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`pb-3 text-sm font-medium capitalize ${
                  filter === tab
                    ? 'border-b-2 border-[#00B4FF] bg-gradient-to-r from-[#00B4FF] to-[#7B2FFF] bg-clip-text text-transparent'
                    : 'text-white/40'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Bookings List */}
          <div className="mt-4 space-y-6">
            {loading ? (
              <div className="text-center py-8 text-white/40">Loading bookings...</div>
            ) : bookings.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0E0E1A] px-5 py-8 text-center">
                <Calendar className="mx-auto text-white/30" size={32} />
                <p className="mt-3 text-sm text-white/70">No bookings found</p>
                <button
                  onClick={() => setShowModal(true)}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white"
                  style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
                >
                  <Plus size={16} />
                  New Booking
                </button>
              </div>
            ) : (
              Object.entries(grouped).map(([date, dateBookings]) => (
                <div key={date} className="space-y-3">
                  <h3 className="text-sm font-medium text-white/60">{date}</h3>
                  <div className="space-y-3">
                    {dateBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#0E0E1A] px-5 py-4"
                      >
                        <div className="text-center">
                          <p className="text-lg font-semibold text-white">
                            {new Date(booking.scheduled_at).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </p>
                          <p className="text-xs text-white/40">{booking.duration_min}min</p>
                        </div>

                        <div className="h-12 w-px bg-white/10" />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-medium text-white">
                              {booking.customer?.name || 'Walk-in customer'}
                            </p>
                            {booking.ai_created && (
                              <span className="rounded-full bg-[#00B4FF]/15 px-2 py-0.5 text-[10px] text-[#00B4FF]">
                                AI
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-white/40">
                            {booking.service_name || 'Service'}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-medium text-white">
                            {formatCurrency(Number(booking.price || 0))}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[11px] uppercase tracking-wider font-semibold ${statusBadgeClass(
                                booking.status
                              )}`}
                            >
                              {booking.status}
                            </span>
                          </div>
                        </div>

                        {/* Three-Dots Dropdown Actions */}
                        <div className="relative">
                          <button
                            onClick={() => setActiveMenuId(activeMenuId === booking.id ? null : booking.id)}
                            className="rounded-lg p-2 text-white/60 hover:bg-white/5 hover:text-white"
                          >
                            <MoreVertical size={16} />
                          </button>

                          {activeMenuId === booking.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                              <div className="absolute right-0 mt-1 w-40 rounded-xl border border-white/10 bg-[#0E0E1A] p-1 shadow-xl z-20">
                                <button
                                  onClick={() => {
                                    updateStatus(booking.id, 'completed')
                                    setActiveMenuId(null)
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-green-400 hover:bg-green-500/10"
                                >
                                  <Check size={12} />
                                  Completed
                                </button>
                                <button
                                  onClick={() => {
                                    updateStatus(booking.id, 'no-show')
                                    setActiveMenuId(null)
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-orange-400 hover:bg-orange-500/10"
                                >
                                  <AlertCircle size={12} />
                                  No-Show
                                </button>
                                <button
                                  onClick={() => {
                                    updateStatus(booking.id, 'cancelled')
                                    setActiveMenuId(null)
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-red-400 hover:bg-red-500/10"
                                >
                                  <X size={12} />
                                  Cancel
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination (list view) */}
          {!loading && totalCount > PAGE_SIZE && (
            <div className="mt-4 flex items-center justify-between gap-3 text-sm">
              <span className="text-white/45">{totalCount} total · page {page + 1} of {totalPages}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-white/70 hover:bg-white/5 disabled:opacity-40">Previous</button>
                <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-white/70 hover:bg-white/5 disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Week View Calendar UI */}
      {viewMode === 'week' && (
        <div className="space-y-4">
          {/* Week Selector Navigation */}
          <div className="flex items-center justify-between rounded-2xl border border-white/8 bg-[#0E0E1A] px-5 py-4">
            <button
              onClick={prevWeek}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-white/70 hover:bg-white/5"
            >
              <ChevronLeft size={16} />
              Prev Week
            </button>
            
            <span className="text-sm font-bold text-white font-syne">{weekRangeLabel}</span>
            
            <button
              onClick={nextWeek}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-white/70 hover:bg-white/5"
            >
              Next Week
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Week Calendar Grid */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {weekDays.map((day) => {
              const dayBookings = getBookingsForDay(day)
              const isToday = new Date().toDateString() === day.toDateString()
              
              return (
                <div
                  key={day.toISOString()}
                  className={`rounded-2xl border bg-[#0E0E1A] p-3 flex flex-col min-h-[300px] transition ${
                    isToday ? 'border-[#00B4FF]/40 bg-gradient-to-b from-[#00B4FF]/5 to-transparent' : 'border-white/5'
                  }`}
                >
                  <div className="text-center pb-2 border-b border-white/5">
                    <p className={`text-xs uppercase font-bold tracking-wider ${isToday ? 'text-[#00B4FF]' : 'text-white/35'}`}>
                      {day.toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p className={`text-base font-extrabold mt-0.5 ${isToday ? 'text-white' : 'text-white/80'}`}>
                      {day.getDate()}
                    </p>
                  </div>

                  <div className="mt-3 space-y-2 flex-1 overflow-y-auto">
                    {dayBookings.length === 0 ? (
                      <div className="h-full flex items-center justify-center py-12">
                        <p className="text-[10px] text-white/15">No bookings</p>
                      </div>
                    ) : (
                      dayBookings.map((b) => (
                        <div
                          key={b.id}
                          className="p-2 rounded-xl border border-white/5 bg-[#141422] space-y-1 relative group"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-xs font-bold text-white truncate">
                              {b.customer?.name || 'Walk-in'}
                            </p>
                            {b.ai_created && (
                              <span className="text-[8px] bg-[#00B4FF]/20 text-[#00B4FF] px-1 rounded">AI</span>
                            )}
                          </div>
                          
                          <p className="text-[10px] text-white/40 truncate">{b.service_name}</p>
                          
                          <div className="flex items-center justify-between text-[9px] text-[#00B4FF] font-semibold mt-1">
                            <span>
                              {new Date(b.scheduled_at).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                              })}
                            </span>
                            <span className="uppercase tracking-wider">{b.status}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Create Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0E0E1A] p-6">
            <h2
              className="text-xl font-bold text-white font-syne"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              New Booking
            </h2>

            <div className="mt-6 space-y-4">
              {/* Customer Search AutoComplete Selector */}
              <div>
                <label className="block text-sm text-white/60">Customer</label>
                <input
                  type="text"
                  placeholder="Search customer by name..."
                  value={customerSearchQuery}
                  onChange={(e) => setCustomerSearchQuery(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-[#00B4FF]"
                />
                
                {customerSearchQuery.trim() && (
                  <div className="mt-2 max-h-32 space-y-1 overflow-auto border border-white/5 bg-[#141422] p-1 rounded-xl">
                    {customers
                      .filter((c) => c.name.toLowerCase().includes(customerSearchQuery.toLowerCase()))
                      .map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setFormData((prev) => ({ ...prev, customer_id: c.id }))
                            setCustomerSearchQuery(c.name)
                          }}
                          className={`block w-full rounded-lg border px-3 py-2 text-left text-sm ${
                            formData.customer_id === c.id
                              ? 'border-[#00B4FF] text-white bg-[#00B4FF]/10'
                              : 'border-transparent text-white/70 hover:bg-white/5'
                          }`}
                        >
                          {c.name} {c.phone ? `(${c.phone})` : ''}
                        </button>
                      ))}
                  </div>
                )}

                {!customerSearchQuery.trim() && formData.customer_id && (
                  <p className="mt-1 text-xs text-green-400 font-semibold">
                    Selected: {customers.find((c) => c.id === formData.customer_id)?.name}
                  </p>
                )}
              </div>

              {/* Service Selector */}
              <div>
                <label className="block text-sm text-white/60">Service</label>
                <select
                  value={formData.service_id}
                  onChange={(e) => handleServiceSelect(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-white/20"
                >
                  <option value="">Select service</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} - {formatCurrency(s.price)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price & Duration (Auto-filled but editable) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60">Price ($)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-sm text-white/60">Duration (min)</label>
                  <input
                    type="number"
                    value={formData.duration_min}
                    onChange={(e) => setFormData({ ...formData, duration_min: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-white/20"
                  />
                </div>
                <div>
                  <label className="block text-sm text-white/60">Time</label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-white/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-white/60">Notes (optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-white/20"
                  placeholder="Any special notes..."
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowModal(false)
                  setCustomerSearchQuery('')
                  setFormData({ customer_id: '', service_id: '', date: '', time: '', notes: '', price: '', duration_min: '60' })
                }}
                className="flex-1 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-white/80 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateBooking}
                disabled={!formData.customer_id || !formData.service_id || !formData.date || !formData.time}
                className="flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
              >
                Create Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

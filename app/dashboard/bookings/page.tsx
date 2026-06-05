'use client'

import { useState, useEffect } from 'react'
import { redirect } from 'next/navigation'
import { Plus, Search, Calendar, Clock, User, Scissors, Check, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Booking, BookingStatus, Customer, Service, Business } from '@/types'

type FilterTab = 'upcoming' | 'completed' | 'cancelled'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

function statusBadgeClass(status: BookingStatus) {
  if (status === 'confirmed') return 'bg-blue-500/15 text-blue-400'
  if (status === 'completed') return 'bg-green-500/15 text-green-400'
  if (status === 'cancelled') return 'bg-red-500/15 text-red-400'
  if (status === 'no-show') return 'bg-orange-500/15 text-orange-400'
  return 'bg-white/10 text-white/40'
}

export default function BookingsPage() {
  const supabase = createClient()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [business, setBusiness] = useState<Business | null>(null)
  const [filter, setFilter] = useState<FilterTab>('upcoming')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [formData, setFormData] = useState({
    customer_id: '',
    service_id: '',
    date: '',
    time: '',
    notes: '',
  })

  // Fetch initial data
  useEffect(() => {
    async function fetchData() {
      const { data: authData } = await supabase.auth.getUser()
      if (!authData.user) {
        redirect('/login')
        return
      }

      const { data: businessData } = await supabase
        .from('businesses')
        .select('*')
        .eq('owner_id', authData.user.id)
        .single<Business>()

      setBusiness(businessData)

      const [{ data: bookingsData }, { data: customersData }, { data: servicesData }] = await Promise.all([
        supabase
          .from('bookings')
          .select('*, customer:customers(*), service:services(*)')
          .eq('business_id', businessData?.id)
          .order('scheduled_at', { ascending: true }),
        supabase
          .from('customers')
          .select('*')
          .eq('business_id', businessData?.id)
          .order('name', { ascending: true }),
        supabase
          .from('services')
          .select('*')
          .eq('business_id', businessData?.id)
          .order('name', { ascending: true }),
      ])

      setBookings(bookingsData || [])
      setCustomers(customersData || [])
      setServices(servicesData || [])
      setLoading(false)
    }

    fetchData()
  }, [supabase])

  const filteredBookings = bookings.filter((b) => {
    // Filter by status
    if (filter === 'upcoming' && b.status !== 'confirmed') return false
    if (filter === 'completed' && b.status !== 'completed') return false
    if (filter === 'cancelled' && (b.status !== 'cancelled' && b.status !== 'no-show')) return false

    // Filter by search
    if (search) {
      const customerName = b.customer?.name?.toLowerCase() || ''
      const serviceName = b.service_name?.toLowerCase() || ''
      const searchLower = search.toLowerCase()
      if (!customerName.includes(searchLower) && !serviceName.includes(searchLower)) return false
    }

    return true
  })

  async function handleCreateBooking() {
    if (!business || !formData.customer_id || !formData.service_id || !formData.date || !formData.time) return

    const scheduledAt = new Date(`${formData.date}T${formData.time}`)
    const service = services.find((s) => s.id === formData.service_id)

    await supabase.from('bookings').insert({
      business_id: business.id,
      customer_id: formData.customer_id,
      service_id: formData.service_id,
      service_name: service?.name,
      price: service?.price,
      duration_min: service?.duration_min,
      scheduled_at: scheduledAt.toISOString(),
      notes: formData.notes,
      status: 'confirmed',
    })

    setShowModal(false)
    setFormData({ customer_id: '', service_id: '', date: '', time: '', notes: '' })

    // Refresh bookings
    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('*, customer:customers(*), service:services(*)')
      .eq('business_id', business.id)
      .order('scheduled_at', { ascending: true })

    setBookings(bookingsData || [])
  }

  async function updateStatus(bookingId: string, newStatus: BookingStatus) {
    await supabase
      .from('bookings')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', bookingId)

    setBookings(bookings.map((b) => (b.id === bookingId ? { ...b, status: newStatus } : b)))
  }

  function groupBookingsByDate(bookings: Booking[]) {
    const groups: Record<string, Booking[]> = {}
    for (const booking of bookings) {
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

  const grouped = groupBookingsByDate(filteredBookings)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1
          className="text-2xl font-bold text-white"
          style={{ fontFamily: "'Syne', sans-serif" }}
        >
          Bookings
        </h1>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
        >
          <Plus size={16} />
          New Booking
        </button>
      </div>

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
        <button
          onClick={() => setFilter('upcoming')}
          className={`pb-3 text-sm font-medium ${
            filter === 'upcoming'
              ? 'border-b-2 border-[#00B4FF] bg-gradient-to-r from-[#00B4FF] to-[#7B2FFF] bg-clip-text text-transparent'
              : 'text-white/40'
          }`}
        >
          Upcoming
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`pb-3 text-sm font-medium ${
            filter === 'completed'
              ? 'border-b-2 border-[#00B4FF] bg-gradient-to-r from-[#00B4FF] to-[#7B2FFF] bg-clip-text text-transparent'
              : 'text-white/40'
          }`}
        >
          Completed
        </button>
        <button
          onClick={() => setFilter('cancelled')}
          className={`pb-3 text-sm font-medium ${
            filter === 'cancelled'
              ? 'border-b-2 border-[#00B4FF] bg-gradient-to-r from-[#00B4FF] to-[#7B2FFF] bg-clip-text text-transparent'
              : 'text-white/40'
          }`}
        >
          Cancelled
        </button>
      </div>

      {/* Bookings List */}
      <div className="mt-4 space-y-6">
        {loading ? (
          <div className="text-center py-8 text-white/40">Loading...</div>
        ) : filteredBookings.length === 0 ? (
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
            <div key={date}>
              <h3 className="text-sm font-medium text-white/60">{date}</h3>
              <div className="mt-3 space-y-3">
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
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] ${statusBadgeClass(
                            booking.status
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </div>
                    </div>

                    {filter === 'upcoming' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateStatus(booking.id, 'completed')}
                          className="rounded-lg bg-green-500/15 p-2 text-green-400 hover:bg-green-500/25"
                          title="Mark as completed"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          onClick={() => updateStatus(booking.id, 'cancelled')}
                          className="rounded-lg bg-red-500/15 p-2 text-red-400 hover:bg-red-500/25"
                          title="Cancel booking"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0E0E1A] p-6">
            <h2
              className="text-xl font-bold text-white"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              New Booking
            </h2>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm text-white/60">Customer</label>
                <select
                  value={formData.customer_id}
                  onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-white/20"
                >
                  <option value="">Select customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-white/60">Service</label>
                <select
                  value={formData.service_id}
                  onChange={(e) => setFormData({ ...formData, service_id: e.target.value })}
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
                  rows={3}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-white/20"
                  placeholder="Any special notes..."
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-white/80 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateBooking}
                className="flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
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

'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Users, Search, Plus, Phone, Mail } from 'lucide-react'
import type { Booking, Business, Customer, CustomerTag, Service } from '@/types'

type FilterPill = 'all' | 'new' | 'regular' | 'vip' | 'lapsed'

export default function CustomersPage() {
  const supabase = createClient()

  const [business, setBusiness] = useState<Business | null>(null)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterPill>('all')

  const [showAddModal, setShowAddModal] = useState(false)
  const [addForm, setAddForm] = useState({
    name: '',
    phone: '',
    email: '',
    tag: 'new' as CustomerTag,
  })

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [customerBookings, setCustomerBookings] = useState<Booking[]>([])
  const [sidePanelOpen, setSidePanelOpen] = useState(false)

  const [showBookingModal, setShowBookingModal] = useState(false)
  const [bookingForm, setBookingForm] = useState({
    service_id: '',
    date: '',
    time: '',
    notes: '',
    price: '',
    duration_min: '60',
  })

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setLoading(false)
        return
      }

      const { data: businessData } = await supabase
        .from('businesses')
        .select('*')
        .eq('owner_id', user.id)
        .single<Business>()

      if (!businessData) {
        setLoading(false)
        return
      }

      setBusiness(businessData)

      const [{ data: customerRows }, { data: serviceRows }] = await Promise.all([
        supabase
          .from('customers')
          .select('*')
          .eq('business_id', businessData.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('services')
          .select('*')
          .eq('business_id', businessData.id)
          .eq('is_active', true)
          .order('name', { ascending: true })
      ])

      setCustomers((customerRows || []) as Customer[])
      setServices((serviceRows || []) as Service[])
      setLoading(false)
    }

    fetchData()
  }, [supabase])

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (filter !== 'all' && c.tag !== filter) return false
      if (search.trim()) {
        const s = search.toLowerCase()
        return (
          c.name.toLowerCase().includes(s) ||
          (c.phone || '').toLowerCase().includes(s) ||
          (c.email || '').toLowerCase().includes(s)
        )
      }
      return true
    })
  }, [customers, filter, search])

  function initials(name: string) {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  function formatCurrency(value: number) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
  }

  function formatDate(value: string | null) {
    if (!value) return '—'
    return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  function tagBadgeClass(tag: CustomerTag) {
    if (tag === 'vip') return 'bg-purple-500/15 text-purple-300 border border-purple-400/20'
    if (tag === 'regular') return 'bg-blue-500/15 text-blue-300 border border-blue-400/20'
    if (tag === 'new') return 'bg-green-500/15 text-green-300 border border-green-400/20'
    if (tag === 'lapsed') return 'bg-orange-500/15 text-orange-300 border border-orange-400/20'
    return 'bg-white/10 text-white/70 border border-white/10'
  }

  async function createCustomer() {
    if (!business || !addForm.name.trim()) return

    const payload = {
      business_id: business.id,
      name: addForm.name.trim(),
      phone: addForm.phone.trim() || null,
      email: addForm.email.trim() || null,
      tag: addForm.tag,
      notes: null,
      total_spent: 0,
      visit_count: 0,
      last_visit: null,
    }

    const { data } = await supabase.from('customers').insert(payload).select('*').single()
    if (data) {
      setCustomers((prev) => [data as Customer, ...prev])
      setShowAddModal(false)
      setAddForm({ name: '', phone: '', email: '', tag: 'new' })
    }
  }

  async function openCustomerDetails(customer: Customer) {
    setSelectedCustomer(customer)
    setSidePanelOpen(true)

    const { data: bookings } = await supabase
      .from('bookings')
      .select('*')
      .eq('customer_id', customer.id)
      .order('scheduled_at', { ascending: false })

    setCustomerBookings((bookings || []) as Booking[])
  }

  async function handleTagChange(newTag: CustomerTag) {
    if (!selectedCustomer) return
    try {
      const { error } = await supabase
        .from('customers')
        .update({ tag: newTag })
        .eq('id', selectedCustomer.id)
        
      if (error) throw error
      
      const updatedCustomer = { ...selectedCustomer, tag: newTag }
      setSelectedCustomer(updatedCustomer)
      setCustomers(prev => prev.map(c => c.id === selectedCustomer.id ? updatedCustomer : c))
    } catch (e) {
      console.error('Failed to save tag:', e)
    }
  }

  async function handleNotesBlur(newNotes: string) {
    if (!selectedCustomer) return
    try {
      const { error } = await supabase
        .from('customers')
        .update({ notes: newNotes.trim() || null })
        .eq('id', selectedCustomer.id)
        
      if (error) throw error
      
      const updatedCustomer = { ...selectedCustomer, notes: newNotes.trim() || null }
      setSelectedCustomer(updatedCustomer)
      setCustomers(prev => prev.map(c => c.id === selectedCustomer.id ? updatedCustomer : c))
    } catch (e) {
      console.error('Failed to save notes:', e)
    }
  }

  function handleServiceChange(serviceId: string) {
    const s = services.find(srv => srv.id === serviceId)
    setBookingForm(prev => ({
      ...prev,
      service_id: serviceId,
      price: s ? s.price.toString() : '',
      duration_min: s ? s.duration_min.toString() : '60'
    }))
  }

  async function handleCreateBooking() {
    if (!business || !selectedCustomer || !bookingForm.service_id || !bookingForm.date || !bookingForm.time) return
    try {
      const scheduledAt = new Date(`${bookingForm.date}T${bookingForm.time}`)
      const service = services.find(s => s.id === bookingForm.service_id)
      
      const payload = {
        business_id: business.id,
        customer_id: selectedCustomer.id,
        service_id: bookingForm.service_id,
        service_name: service?.name || 'Service',
        price: parseFloat(bookingForm.price) || service?.price || 0,
        duration_min: parseInt(bookingForm.duration_min) || service?.duration_min || 60,
        scheduled_at: scheduledAt.toISOString(),
        notes: bookingForm.notes.trim() || null,
        status: 'confirmed'
      }
      
      const { data, error } = await supabase
        .from('bookings')
        .insert(payload)
        .select('*')
        .single()
        
      if (error) throw error
      
      setCustomerBookings(prev => [data as Booking, ...prev])
      setShowBookingModal(false)
      setBookingForm({ service_id: '', date: '', time: '', notes: '', price: '', duration_min: '60' })
    } catch (e) {
      console.error('Failed to create booking:', e)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-[#0E0E1A] p-2 text-[#00B4FF]">
            <Users size={18} />
          </div>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            Customers
          </h1>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
        >
          <span className="inline-flex items-center gap-2">
            <Plus size={14} />
            Add Customer
          </span>
        </button>
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers..."
          className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 pl-10 text-sm text-white outline-none focus:border-[#00B4FF]"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'new', 'regular', 'vip', 'lapsed'] as const).map((pill) => (
          <button
            key={pill}
            onClick={() => setFilter(pill)}
            className={`rounded-full border px-4 py-1.5 text-xs capitalize ${
              filter === pill ? 'border-[#00B4FF] text-white' : 'border-white/10 text-white/60'
            }`}
          >
            {pill}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-8 text-center text-white/70">Loading customers...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-8 text-center text-white/70">No customers found.</div>
        ) : (
          filteredCustomers.map((customer) => (
            <button
              key={customer.id}
              onClick={() => openCustomerDetails(customer)}
              className="w-full rounded-2xl border border-white/8 bg-[#0E0E1A] p-4 text-left"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
                  {initials(customer.name)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-white">{customer.name}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide ${tagBadgeClass(customer.tag)}`}>
                      {customer.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/50">{customer.phone || 'No phone'}</p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-white">{customer.visit_count} visits</p>
                  <p className="text-xs text-white/50">{formatCurrency(Number(customer.total_spent || 0))}</p>
                  <p className="mt-1 text-[11px] text-white/40">Last visit: {formatDate(customer.last_visit)}</p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/8 bg-[#0E0E1A] p-6">
            <h2 className="text-lg font-semibold text-white">Add Customer</h2>
            <div className="mt-4 space-y-3">
              <input
                placeholder="Name"
                value={addForm.name}
                onChange={(e) => setAddForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF]"
              />
              <input
                placeholder="Phone"
                value={addForm.phone}
                onChange={(e) => setAddForm((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF]"
              />
              <input
                placeholder="Email"
                value={addForm.email}
                onChange={(e) => setAddForm((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF]"
              />
              <select
                value={addForm.tag}
                onChange={(e) => setAddForm((prev) => ({ ...prev, tag: e.target.value as CustomerTag }))}
                className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF]"
              >
                <option value="new">New</option>
                <option value="regular">Regular</option>
                <option value="vip">VIP</option>
                <option value="lapsed">Lapsed</option>
              </select>
            </div>
            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-white/60"
              >
                Cancel
              </button>
              <button
                onClick={createCustomer}
                className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
              >
                Save Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {sidePanelOpen && selectedCustomer && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-white/8 bg-[#0E0E1A] p-5 overflow-y-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white font-syne">Customer Details</h3>
            <button onClick={() => setSidePanelOpen(false)} className="text-sm text-white/60">
              Close
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-[#141422] p-4 space-y-3">
            <div>
              <p className="text-base font-semibold text-white">{selectedCustomer.name}</p>
            </div>
            
            <div className="space-y-1">
              <label className="text-xs text-white/40 block">Customer Tag</label>
              <select
                value={selectedCustomer.tag}
                onChange={(e) => handleTagChange(e.target.value as CustomerTag)}
                className="w-full rounded-xl border border-white/10 bg-[#0E0E1A] px-3 py-2 text-xs text-white outline-none focus:border-[#00B4FF] capitalize"
              >
                <option value="new">New</option>
                <option value="regular">Regular</option>
                <option value="vip">VIP</option>
                <option value="lapsed">Lapsed</option>
                <option value="at-risk">At-Risk</option>
              </select>
            </div>

            <div className="space-y-2 text-sm text-white/70 pt-2 border-t border-white/5">
              <p className="inline-flex items-center gap-2"><Phone size={14} /> {selectedCustomer.phone || 'No phone'}</p>
              <p className="inline-flex items-center gap-2 block"><Mail size={14} /> {selectedCustomer.email || 'No email'}</p>
              <p>Visit count: {selectedCustomer.visit_count}</p>
              <p>Total spent: {formatCurrency(Number(selectedCustomer.total_spent || 0))}</p>
              <p>Last visit: {formatDate(selectedCustomer.last_visit)}</p>
            </div>

            <div className="space-y-1 pt-2 border-t border-white/5">
              <label className="text-xs text-white/40 block">Notes (saves on blur)</label>
              <textarea
                key={selectedCustomer.id}
                defaultValue={selectedCustomer.notes || ''}
                onBlur={(e) => handleNotesBlur(e.target.value)}
                placeholder="Add customer notes..."
                rows={3}
                className="w-full rounded-xl border border-white/10 bg-[#0E0E1A] px-3 py-2 text-xs text-white outline-none focus:border-[#00B4FF]"
              />
            </div>
          </div>

          <div className="mt-4">
            <button
              onClick={() => setShowBookingModal(true)}
              className="w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-white text-center"
              style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
            >
              New Booking
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-[#141422] p-4">
            <h4 className="text-sm font-semibold text-white font-syne">Booking History</h4>
            <div className="mt-3 space-y-2">
              {customerBookings.length === 0 ? (
                <p className="text-xs text-white/50">No bookings yet.</p>
              ) : (
                customerBookings.map((b) => (
                  <div key={b.id} className="rounded-lg border border-white/10 px-3 py-2 bg-[#0E0E1A]">
                    <p className="text-sm text-white font-medium">{b.service_name || 'Service'}</p>
                    <div className="flex items-center justify-between mt-1 text-xs text-white/40">
                      <span>{new Date(b.scheduled_at).toLocaleDateString()}</span>
                      <span className="capitalize">{b.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showBookingModal && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0E0E1A] p-6">
            <h2 className="text-lg font-bold text-white font-syne">New Booking</h2>
            <p className="text-xs text-white/40 mt-1">Book an appointment for {selectedCustomer.name}</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs text-white/50">Service</label>
                <select
                  value={bookingForm.service_id}
                  onChange={(e) => handleServiceChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-[#00B4FF]"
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
                  <label className="block text-xs text-white/50">Price ($)</label>
                  <input
                    type="number"
                    value={bookingForm.price}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, price: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-[#00B4FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-white/50">Duration (min)</label>
                  <input
                    type="number"
                    value={bookingForm.duration_min}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, duration_min: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-[#00B4FF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-white/50">Date</label>
                  <input
                    type="date"
                    value={bookingForm.date}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, date: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-[#00B4FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-white/50">Time</label>
                  <input
                    type="time"
                    value={bookingForm.time}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, time: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-[#00B4FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-white/50">Notes (optional)</label>
                <textarea
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-2.5 text-sm text-white outline-none focus:border-[#00B4FF]"
                  placeholder="Any specific booking requests..."
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setShowBookingModal(false)}
                className="flex-1 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-white/60"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateBooking}
                disabled={!bookingForm.service_id || !bookingForm.date || !bookingForm.time}
                className="flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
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

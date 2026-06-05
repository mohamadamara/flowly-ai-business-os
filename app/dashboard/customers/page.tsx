'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Users, Search, Plus, Phone, Mail } from 'lucide-react'
import type { Booking, Business, Customer, CustomerTag } from '@/types'

type FilterPill = 'all' | 'new' | 'regular' | 'vip' | 'lapsed'

export default function CustomersPage() {
  const supabase = createClient()

  const [business, setBusiness] = useState<Business | null>(null)
  const [customers, setCustomers] = useState<Customer[]>([])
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

      const { data: customerRows } = await supabase
        .from('customers')
        .select('*')
        .eq('business_id', businessData.id)
        .order('created_at', { ascending: false })

      setCustomers((customerRows || []) as Customer[])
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
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-white/8 bg-[#0E0E1A] p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Customer Details</h3>
            <button onClick={() => setSidePanelOpen(false)} className="text-sm text-white/60">
              Close
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-[#141422] p-4">
            <p className="text-base font-semibold text-white">{selectedCustomer.name}</p>
            <p className="mt-2 inline-flex rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white/70">
              {selectedCustomer.tag}
            </p>
            <div className="mt-3 space-y-2 text-sm text-white/70">
              <p className="inline-flex items-center gap-2"><Phone size={14} /> {selectedCustomer.phone || 'No phone'}</p>
              <p className="inline-flex items-center gap-2"><Mail size={14} /> {selectedCustomer.email || 'No email'}</p>
              <p>Visit count: {selectedCustomer.visit_count}</p>
              <p>Total spent: {formatCurrency(Number(selectedCustomer.total_spent || 0))}</p>
              <p>Last visit: {formatDate(selectedCustomer.last_visit)}</p>
            </div>
            <p className="mt-3 text-sm text-white/70">Notes: {selectedCustomer.notes || 'No notes yet.'}</p>
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-[#141422] p-4">
            <h4 className="text-sm font-semibold text-white">Booking History</h4>
            <div className="mt-3 space-y-2">
              {customerBookings.length === 0 ? (
                <p className="text-xs text-white/50">No bookings yet.</p>
              ) : (
                customerBookings.map((b) => (
                  <div key={b.id} className="rounded-lg border border-white/10 px-3 py-2">
                    <p className="text-sm text-white">{b.service_name || 'Service'}</p>
                    <p className="text-xs text-white/50">
                      {new Date(b.scheduled_at).toLocaleDateString()} · {b.status}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

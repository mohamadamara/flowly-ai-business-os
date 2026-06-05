'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Receipt, Plus, Search } from 'lucide-react'
import type { Business, Customer, Invoice, InvoiceItem, InvoiceStatus } from '@/types'

type InvoiceWithCustomer = Invoice & { customer?: Customer | Customer[] | null }

export default function InvoicesPage() {
  const supabase = createClient()

  const [business, setBusiness] = useState<Business | null>(null)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [invoices, setInvoices] = useState<InvoiceWithCustomer[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'all' | 'draft' | 'sent' | 'paid' | 'overdue'>('all')
  const [search, setSearch] = useState('')

  const [showNewModal, setShowNewModal] = useState(false)
  const [customerSearch, setCustomerSearch] = useState('')
  const [selectedCustomerId, setSelectedCustomerId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [items, setItems] = useState<InvoiceItem[]>([{ name: '', qty: 1, price: 0 }])

  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceWithCustomer | null>(null)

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

      const [{ data: customerRows }, { data: invoiceRows }] = await Promise.all([
        supabase.from('customers').select('*').eq('business_id', businessData.id).order('name', { ascending: true }),
        supabase
          .from('invoices')
          .select('*, customer:customers(*)')
          .eq('business_id', businessData.id)
          .order('created_at', { ascending: false }),
      ])

      setCustomers((customerRows || []) as Customer[])
      setInvoices((invoiceRows || []) as InvoiceWithCustomer[])
      setLoading(false)
    }

    fetchData()
  }, [supabase])

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.toLowerCase()
    return customers.filter((c) => c.name.toLowerCase().includes(q) || (c.phone || '').toLowerCase().includes(q))
  }, [customers, customerSearch])

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (tab !== 'all' && inv.status !== tab) return false
      const customer = Array.isArray(inv.customer) ? inv.customer[0] : inv.customer
      if (search.trim()) {
        const s = search.toLowerCase()
        return (
          (inv.invoice_number || '').toLowerCase().includes(s) ||
          (customer?.name || '').toLowerCase().includes(s)
        )
      }
      return true
    })
  }, [invoices, tab, search])

  const total = useMemo(() => items.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0), 0), [items])

  function formatCurrency(value: number) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
  }

  function statusClass(status: InvoiceStatus) {
    if (status === 'paid') return 'bg-green-500/15 text-green-300 border border-green-400/20'
    if (status === 'sent') return 'bg-blue-500/15 text-blue-300 border border-blue-400/20'
    if (status === 'overdue') return 'bg-red-500/15 text-red-300 border border-red-400/20'
    return 'bg-white/10 text-white/70 border border-white/10'
  }

  function updateItem(index: number, patch: Partial<InvoiceItem>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)))
  }

  function addItem() {
    setItems((prev) => [...prev, { name: '', qty: 1, price: 0 }])
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  async function createInvoice(status: 'draft' | 'sent') {
    if (!business || !selectedCustomerId || items.length === 0) return

    const cleanItems = items.filter((i) => i.name.trim())
    if (cleanItems.length === 0) return

    const nextNumber = `INV-${Date.now().toString().slice(-6)}`
    const payload = {
      business_id: business.id,
      customer_id: selectedCustomerId,
      invoice_number: nextNumber,
      items: cleanItems,
      subtotal: total,
      amount: total,
      status,
      due_date: dueDate || null,
      reminder_count: 0,
      notes: null,
    }

    const { data } = await supabase.from('invoices').insert(payload).select('*, customer:customers(*)').single()
    if (data) {
      setInvoices((prev) => [data as InvoiceWithCustomer, ...prev])
      setShowNewModal(false)
      setSelectedCustomerId('')
      setDueDate('')
      setCustomerSearch('')
      setItems([{ name: '', qty: 1, price: 0 }])
    }
  }

  async function markAsPaid(invoice: InvoiceWithCustomer) {
    await supabase.from('invoices').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', invoice.id)
    setInvoices((prev) => prev.map((i) => (i.id === invoice.id ? { ...i, status: 'paid', paid_at: new Date().toISOString() } : i)))
    setSelectedInvoice((prev) => (prev ? { ...prev, status: 'paid', paid_at: new Date().toISOString() } : prev))
  }

  async function sendReminder(invoice: InvoiceWithCustomer) {
    const customer = Array.isArray(invoice.customer) ? invoice.customer[0] : invoice.customer
    if (!business || !customer?.phone) return
    const message = `Hi ${customer.name}, reminder for invoice ${invoice.invoice_number || ''} of ${formatCurrency(Number(invoice.amount || 0))}.`
    await fetch('/api/messages/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_phone: customer.phone, message, business_id: business.id }),
    })
    await supabase.from('invoices').update({ reminder_count: Number(invoice.reminder_count || 0) + 1 }).eq('id', invoice.id)
    setInvoices((prev) =>
      prev.map((i) => (i.id === invoice.id ? { ...i, reminder_count: Number(i.reminder_count || 0) + 1 } : i))
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-[#0E0E1A] p-2 text-[#00B4FF]">
            <Receipt size={18} />
          </div>
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            Invoices
          </h1>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
        >
          <span className="inline-flex items-center gap-2">
            <Plus size={14} />
            New Invoice
          </span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'draft', 'sent', 'paid', 'overdue'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full border px-4 py-1.5 text-xs capitalize ${
              tab === t ? 'border-[#00B4FF] text-white' : 'border-white/10 text-white/60'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search invoices..."
          className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 pl-10 text-sm text-white outline-none focus:border-[#00B4FF]"
        />
      </div>

      <div className="rounded-2xl border border-white/8 bg-[#0E0E1A]">
        <div className="grid grid-cols-5 gap-3 border-b border-white/8 px-4 py-3 text-xs text-white/50">
          <p>Invoice #</p>
          <p>Customer</p>
          <p>Amount</p>
          <p>Status</p>
          <p>Due date</p>
        </div>

        {loading ? (
          <div className="px-4 py-8 text-center text-sm text-white/60">Loading invoices...</div>
        ) : filteredInvoices.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-white/60">No invoices found.</div>
        ) : (
          filteredInvoices.map((invoice) => {
            const customer = Array.isArray(invoice.customer) ? invoice.customer[0] : invoice.customer
            return (
              <button
                key={invoice.id}
                onClick={() => setSelectedInvoice(invoice)}
                className="grid w-full grid-cols-5 gap-3 border-b border-white/5 px-4 py-3 text-left hover:bg-white/[0.03]"
              >
                <p className="text-sm text-white">{invoice.invoice_number || '—'}</p>
                <p className="text-sm text-white/80">{customer?.name || 'Unknown'}</p>
                <p className="text-sm text-white">{formatCurrency(Number(invoice.amount || 0))}</p>
                <p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide ${statusClass(invoice.status)}`}>
                    {invoice.status}
                  </span>
                </p>
                <p className="text-sm text-white/70">{invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : '—'}</p>
              </button>
            )
          })
        )}
      </div>

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-white/8 bg-[#0E0E1A] p-6">
            <h2 className="text-lg font-semibold text-white">New Invoice</h2>

            <div className="mt-4 space-y-4">
              <div>
                <input
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customer..."
                  className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF]"
                />
                <div className="mt-2 max-h-32 space-y-1 overflow-auto">
                  {filteredCustomers.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCustomerId(c.id)}
                      className={`block w-full rounded-lg border px-3 py-2 text-left text-sm ${
                        selectedCustomerId === c.id ? 'border-[#00B4FF] text-white' : 'border-white/10 text-white/70'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      value={item.name}
                      onChange={(e) => updateItem(idx, { name: e.target.value })}
                      placeholder="Description"
                      className="col-span-6 rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF]"
                    />
                    <input
                      type="number"
                      value={item.qty}
                      onChange={(e) => updateItem(idx, { qty: Number(e.target.value) })}
                      className="col-span-2 rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF]"
                    />
                    <input
                      type="number"
                      value={item.price}
                      onChange={(e) => updateItem(idx, { price: Number(e.target.value) })}
                      className="col-span-3 rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF]"
                    />
                    <button
                      onClick={() => removeItem(idx)}
                      className="col-span-1 rounded-xl border border-white/10 px-2 py-2 text-sm text-white/60"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button onClick={addItem} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white/60">
                  Add line item
                </button>
              </div>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF]"
              />

              <p className="text-sm text-white">Total: {formatCurrency(total)}</p>
            </div>

            <div className="mt-5 flex gap-2">
              <button onClick={() => setShowNewModal(false)} className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-white/60">
                Cancel
              </button>
              <button
                onClick={() => createInvoice('draft')}
                className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-white/60 hover:border-white/20"
              >
                Save Draft
              </button>
              <button
                onClick={() => createInvoice('sent')}
                className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-white/8 bg-[#0E0E1A] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Invoice Details</h3>
              <button onClick={() => setSelectedInvoice(null)} className="text-sm text-white/60">
                Close
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#141422] p-4">
              <p className="text-sm text-white">Invoice #: {selectedInvoice.invoice_number || '—'}</p>
              <p className="mt-1 text-sm text-white/70">Amount: {formatCurrency(Number(selectedInvoice.amount || 0))}</p>
              <p className="mt-1 text-sm text-white/70">Status: {selectedInvoice.status}</p>
              <p className="mt-1 text-sm text-white/70">Due: {selectedInvoice.due_date ? new Date(selectedInvoice.due_date).toLocaleDateString() : '—'}</p>
              <div className="mt-3 space-y-1">
                {(selectedInvoice.items || []).map((item, idx) => (
                  <p key={idx} className="text-sm text-white/70">
                    {item.name} — {item.qty} × {formatCurrency(Number(item.price || 0))}
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => markAsPaid(selectedInvoice)}
                className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
              >
                Mark as Paid
              </button>
              <button
                onClick={() => sendReminder(selectedInvoice)}
                className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-white/60 hover:border-white/20"
              >
                Send Reminder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

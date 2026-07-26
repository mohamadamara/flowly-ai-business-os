'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Receipt, Plus, CheckCircle2, Clock, AlertTriangle, DollarSign, X } from 'lucide-react'
import type { Business, Customer, Invoice, InvoiceItem, InvoiceStatus } from '@/types'
import { logActivity } from '@/lib/activity'
import { useT } from '@/lib/i18n'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import StatCard from '@/components/ui/StatCard'
import DataTable, { type Column } from '@/components/ui/DataTable'

type InvoiceWithCustomer = Invoice & { customer?: Customer | Customer[] | null }

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}
function statusVariant(status: InvoiceStatus) {
  if (status === 'paid') return 'success' as const
  if (status === 'sent') return 'info' as const
  if (status === 'overdue') return 'danger' as const
  return 'neutral' as const
}
function customerOf(inv: InvoiceWithCustomer) {
  return Array.isArray(inv.customer) ? inv.customer[0] : inv.customer
}

export default function InvoicesPanel() {
  const supabase = createClient()
  const { t } = useT()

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
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }
      const { data: businessData } = await supabase
        .from('businesses').select('*').eq('owner_id', user.id).single<Business>()
      if (!businessData) { setLoading(false); return }
      setBusiness(businessData)

      const [{ data: customerRows }, { data: invoiceRows }] = await Promise.all([
        supabase.from('customers').select('*').eq('business_id', businessData.id).order('name', { ascending: true }),
        supabase.from('invoices').select('*, customer:customers(*)').eq('business_id', businessData.id).order('created_at', { ascending: false }),
      ])
      setCustomers((customerRows || []) as Customer[])
      setInvoices((invoiceRows || []) as InvoiceWithCustomer[])
      setLoading(false)
    }
    fetchData()
  }, [supabase])

  const stats = useMemo(() => {
    const sum = (s: InvoiceStatus) => invoices.filter((i) => i.status === s).reduce((acc, i) => acc + (Number(i.amount) || 0), 0)
    return {
      paid: sum('paid'),
      pending: sum('sent'),
      overdue: sum('overdue'),
      total: invoices.reduce((acc, i) => acc + (Number(i.amount) || 0), 0),
    }
  }, [invoices])

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.toLowerCase()
    return customers.filter((c) => c.name.toLowerCase().includes(q) || (c.phone || '').toLowerCase().includes(q))
  }, [customers, customerSearch])

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      if (tab !== 'all' && inv.status !== tab) return false
      if (search.trim()) {
        const s = search.toLowerCase()
        return (inv.invoice_number || '').toLowerCase().includes(s) || (customerOf(inv)?.name || '').toLowerCase().includes(s)
      }
      return true
    })
  }, [invoices, tab, search])

  const total = useMemo(() => items.reduce((s, it) => s + Number(it.qty || 0) * Number(it.price || 0), 0), [items])

  function updateItem(index: number, patch: Partial<InvoiceItem>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)))
  }
  function addItem() { setItems((prev) => [...prev, { name: '', qty: 1, price: 0 }]) }
  function removeItem(index: number) { setItems((prev) => prev.filter((_, i) => i !== index)) }

  async function createInvoice(status: 'draft' | 'sent') {
    if (!business || !selectedCustomerId) return
    const cleanItems = items.filter((i) => i.name.trim())
    if (cleanItems.length === 0) return

    const { data } = await supabase
      .from('invoices')
      .insert({
        business_id: business.id,
        customer_id: selectedCustomerId,
        invoice_number: `INV-${Date.now().toString().slice(-6)}`,
        items: cleanItems,
        subtotal: total,
        amount: total,
        status,
        due_date: dueDate || null,
        reminder_count: 0,
      })
      .select('*, customer:customers(*)')
      .single()

    if (data) {
      setInvoices((prev) => [data as InvoiceWithCustomer, ...prev])
      setShowNewModal(false)
      setSelectedCustomerId(''); setDueDate(''); setCustomerSearch(''); setItems([{ name: '', qty: 1, price: 0 }])
    }
  }

  async function markAsPaid(invoice: InvoiceWithCustomer) {
    const paidAt = new Date().toISOString()
    await supabase.from('invoices').update({ status: 'paid', paid_at: paidAt }).eq('id', invoice.id)
    setInvoices((prev) => prev.map((i) => (i.id === invoice.id ? { ...i, status: 'paid', paid_at: paidAt } : i)))
    setSelectedInvoice((prev) => (prev ? { ...prev, status: 'paid', paid_at: paidAt } : prev))
    if (business) {
      await logActivity(supabase, business.id, {
        type: 'invoice_paid', title: invoice.invoice_number || 'Invoice',
        meta: formatCurrency(Number(invoice.amount || 0)), entity: 'invoice', entityId: invoice.id,
      })
    }
  }

  const columns: Column<InvoiceWithCustomer>[] = [
    { key: 'invoice_number', header: 'Invoice #', render: (r) => <span className="text-white">{r.invoice_number || '—'}</span> },
    { key: 'customer', header: 'Client', render: (r) => customerOf(r)?.name || 'Unknown' },
    { key: 'amount', header: 'Amount', align: 'right', render: (r) => <span className="text-white">{formatCurrency(Number(r.amount || 0))}</span> },
    { key: 'status', header: 'Status', align: 'center', render: (r) => <Badge variant={statusVariant(r.status)} uppercase>{r.status}</Badge> },
    { key: 'due_date', header: 'Due', align: 'right', render: (r) => (r.due_date ? new Date(r.due_date).toLocaleDateString() : '—') },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="gradient" leftIcon={<Plus size={15} />} onClick={() => setShowNewModal(true)}>{t('invoices.new')}</Button>
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label={t('invoices.paid')} value={formatCurrency(stats.paid)} icon={<CheckCircle2 size={15} />} accent="#22C55E" />
        <StatCard label={t('invoices.pending')} value={formatCurrency(stats.pending)} icon={<Clock size={15} />} accent="#F59E0B" />
        <StatCard label={t('invoices.overdue')} value={formatCurrency(stats.overdue)} icon={<AlertTriangle size={15} />} accent="#EF4444" />
        <StatCard label={t('invoices.total')} value={formatCurrency(stats.total)} icon={<DollarSign size={15} />} accent="#00B4FF" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar value={search} onChange={setSearch} placeholder="Search invoices..." className="max-w-md sm:flex-1" />
        <div className="flex flex-wrap gap-2">
          {(['all', 'draft', 'sent', 'paid', 'overdue'] as const).map((tb) => (
            <button key={tb} onClick={() => setTab(tb)}
              className={`rounded-full border px-4 py-1.5 text-xs capitalize transition ${
                tab === tb ? 'border-primary text-white' : 'border-line text-white/55 hover:text-white/80'
              }`}>
              {tb === 'all' ? t('common.all') : t(`invoices.${tb}`)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-card border border-line bg-surface p-10 text-center text-white/60">{t('common.loading')}</div>
      ) : (
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(r) => r.id}
          onRowClick={(r) => setSelectedInvoice(r)}
          emptyState={t('invoices.empty')}
        />
      )}

      {/* New invoice modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-modal flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-card border border-line bg-surface p-6 animate-scale-in">
            <h2 className="font-syne text-lg font-bold text-white">New Invoice</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="invoice-client" className="mb-1.5 block text-xs text-white/50">Client <span className="text-danger">*</span></label>
                <input id="invoice-client" value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} placeholder="Search client..."
                  className="w-full rounded-control border border-line bg-surface-hover px-4 py-3 text-sm text-white outline-none focus:border-primary/50" />
                <div className="mt-2 max-h-32 space-y-1 overflow-auto">
                  {filteredCustomers.map((c) => (
                    <button key={c.id} onClick={() => setSelectedCustomerId(c.id)}
                      className={`block w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
                        selectedCustomerId === c.id ? 'border-primary text-white' : 'border-line text-white/65 hover:text-white'
                      }`}>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-xs text-white/50">
                  <span className="col-span-6">Item description</span>
                  <span className="col-span-2">Qty</span>
                  <span className="col-span-3">Price</span>
                  <span className="col-span-1" />
                </div>
                {items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input value={item.name} onChange={(e) => updateItem(idx, { name: e.target.value })} placeholder="Description" aria-label={`Item ${idx + 1} description`}
                      className="col-span-6 rounded-control border border-line bg-surface-hover px-3 py-2.5 text-sm text-white outline-none focus:border-primary/50" />
                    <input type="number" min={1} value={item.qty} onChange={(e) => updateItem(idx, { qty: Number(e.target.value) })} aria-label={`Item ${idx + 1} quantity`}
                      className="col-span-2 rounded-control border border-line bg-surface-hover px-3 py-2.5 text-sm text-white outline-none focus:border-primary/50" />
                    <input type="number" min={0} value={item.price} onChange={(e) => updateItem(idx, { price: Number(e.target.value) })} aria-label={`Item ${idx + 1} price`}
                      className="col-span-3 rounded-control border border-line bg-surface-hover px-3 py-2.5 text-sm text-white outline-none focus:border-primary/50" />
                    <button onClick={() => removeItem(idx)} aria-label={`Remove item ${idx + 1}`} className="col-span-1 rounded-control border border-line text-white/50 transition-colors hover:border-danger/40 hover:text-danger">×</button>
                  </div>
                ))}
                <button onClick={addItem} className="rounded-control border border-line px-4 py-2 text-sm text-white/60 hover:text-white">+ Add line item</button>
              </div>

              <div>
                <label htmlFor="invoice-due" className="mb-1.5 block text-xs text-white/50">Due date</label>
                <input id="invoice-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-control border border-line bg-surface-hover px-4 py-3 text-sm text-white outline-none focus:border-primary/50" />
              </div>

              <p className="text-sm text-white">Total: {formatCurrency(total)}</p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowNewModal(false)}>Cancel</Button>
              <Button variant="secondary" onClick={() => createInvoice('draft')}>Save Draft</Button>
              <Button variant="gradient" onClick={() => createInvoice('sent')}>Send</Button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice detail modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-modal flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-card border border-line bg-surface p-6 animate-scale-in">
            <div className="flex items-center justify-between">
              <h3 className="font-syne text-lg font-bold text-white">{selectedInvoice.invoice_number || 'Invoice'}</h3>
              <button onClick={() => setSelectedInvoice(null)} className="rounded-lg p-2 text-white/40 hover:bg-white/5 hover:text-white"><X size={18} /></button>
            </div>

            <div className="mt-4 rounded-control border border-line bg-surface-hover p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/60">{customerOf(selectedInvoice)?.name || 'Unknown client'}</span>
                <Badge variant={statusVariant(selectedInvoice.status)} uppercase>{selectedInvoice.status}</Badge>
              </div>
              <p className="mt-3 font-syne text-2xl font-bold text-white">{formatCurrency(Number(selectedInvoice.amount || 0))}</p>
              <p className="mt-1 text-xs text-white/40">Due {selectedInvoice.due_date ? new Date(selectedInvoice.due_date).toLocaleDateString() : '—'}</p>
              <div className="mt-3 space-y-1 border-t border-line pt-3">
                {(selectedInvoice.items || []).map((item, idx) => (
                  <p key={idx} className="flex justify-between text-sm text-white/70">
                    <span>{item.name} × {item.qty}</span>
                    <span>{formatCurrency(Number(item.price || 0) * Number(item.qty || 0))}</span>
                  </p>
                ))}
              </div>
            </div>

            {selectedInvoice.status !== 'paid' && (
              <div className="mt-5">
                <Button variant="gradient" fullWidth leftIcon={<CheckCircle2 size={15} />} onClick={() => markAsPaid(selectedInvoice)}>
                  Mark as Paid
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

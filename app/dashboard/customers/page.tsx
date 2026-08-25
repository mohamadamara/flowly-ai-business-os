'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  Users, Plus, Phone, Mail, X, FolderKanban, Receipt, FileText, Calendar,
} from 'lucide-react'
import type { Customer, CustomerTag, Invoice, Project, DocumentFile } from '@/types'
import { logActivity } from '@/lib/activity'
import { useBusiness } from '@/lib/business-context'
import { useCachedQuery } from '@/lib/use-cached-query'
import { formatCurrency, initials } from '@/lib/format'
import { useT } from '@/lib/i18n'
import PageHeader from '@/components/ui/PageHeader'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'

type FilterPill = 'all' | 'new' | 'regular' | 'vip' | 'lapsed'
type DetailTab = 'overview' | 'projects' | 'documents' | 'invoices'

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function tagVariant(tag: CustomerTag) {
  if (tag === 'vip') return 'secondary' as const
  if (tag === 'regular') return 'info' as const
  if (tag === 'new') return 'success' as const
  if (tag === 'lapsed') return 'warning' as const
  return 'neutral' as const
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

const PAGE_SIZE = 24

export default function ClientsPage() {
  const supabase = createClient()
  const { t } = useT()
  const { business } = useBusiness()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterPill>('all')
  const [page, setPage] = useState(0)
  const debouncedSearch = useDebounced(search, 300)

  // Reset to the first page whenever the search term or filter changes.
  useEffect(() => { setPage(0) }, [debouncedSearch, filter])

  // Server-side pagination + search + filter. Only the visible page (24 rows,
  // required columns only) is downloaded; cache key includes page/filter/search
  // so each page/filter combo is cached independently.
  const { data: pageData, setData: setPageData, loading } = useCachedQuery<{ rows: Customer[]; count: number }>(
    `customers:${business.id}:p${page}:f${filter}:q${debouncedSearch.trim().toLowerCase()}`,
    async () => {
      let q = supabase.from('customers')
        .select('id,name,tag,email,phone,total_spent,last_visit,notes', { count: 'exact' })
        .eq('business_id', business.id)
      if (filter !== 'all') q = q.eq('tag', filter)
      const term = debouncedSearch.trim().replace(/[%,()]/g, '')
      if (term) q = q.or(`name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`)
      const from = page * PAGE_SIZE
      const { data, count } = await q.order('created_at', { ascending: false }).range(from, from + PAGE_SIZE - 1)
      return { rows: (data || []) as Customer[], count: count || 0 }
    },
    { rows: [], count: 0 }
  )
  const customers = pageData.rows
  const total = pageData.count
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const [showAddModal, setShowAddModal] = useState(false)
  const [addForm, setAddForm] = useState({ name: '', phone: '', email: '', tag: 'new' as CustomerTag })

  const [selected, setSelected] = useState<Customer | null>(null)
  const [tab, setTab] = useState<DetailTab>('overview')
  const [clientProjects, setClientProjects] = useState<Project[]>([])
  const [clientInvoices, setClientInvoices] = useState<Invoice[]>([])
  const [clientDocs, setClientDocs] = useState<DocumentFile[]>([])

  async function createCustomer() {
    if (!business || !addForm.name.trim()) return
    const { data } = await supabase
      .from('customers')
      .insert({
        business_id: business.id,
        name: addForm.name.trim(),
        phone: addForm.phone.trim() || null,
        email: addForm.email.trim() || null,
        tag: addForm.tag,
      })
      .select('*')
      .single()

    if (data) {
      // Optimistically show the new client at the top of the current page.
      setPageData((d) => ({ rows: [data as Customer, ...d.rows].slice(0, PAGE_SIZE), count: d.count + 1 }))
      await logActivity(supabase, business.id, {
        type: 'client_added', title: (data as Customer).name, entity: 'client', entityId: (data as Customer).id,
      })
      setShowAddModal(false)
      setAddForm({ name: '', phone: '', email: '', tag: 'new' })
    }
  }

  async function openClient(customer: Customer) {
    setSelected(customer)
    setTab('overview')
    setClientProjects([])
    setClientInvoices([])
    setClientDocs([])

    const [{ data: projects }, { data: invoices }, { data: docs }] = await Promise.all([
      supabase.from('projects').select('*').eq('customer_id', customer.id).order('created_at', { ascending: false }),
      supabase.from('invoices').select('*').eq('customer_id', customer.id).order('created_at', { ascending: false }),
      supabase.from('documents').select('*').eq('customer_id', customer.id).order('created_at', { ascending: false }),
    ])
    setClientProjects((projects || []) as Project[])
    setClientInvoices((invoices || []) as Invoice[])
    setClientDocs((docs || []) as DocumentFile[])
  }

  async function handleTagChange(newTag: CustomerTag) {
    if (!selected) return
    await supabase.from('customers').update({ tag: newTag }).eq('id', selected.id)
    const updated = { ...selected, tag: newTag }
    setSelected(updated)
    setPageData((d) => ({ ...d, rows: d.rows.map((c) => (c.id === selected.id ? updated : c)) }))
  }

  async function handleNotesBlur(newNotes: string) {
    if (!selected) return
    await supabase.from('customers').update({ notes: newNotes.trim() || null }).eq('id', selected.id)
    const updated = { ...selected, notes: newNotes.trim() || null }
    setSelected(updated)
    setPageData((d) => ({ ...d, rows: d.rows.map((c) => (c.id === selected.id ? updated : c)) }))
  }

  const clientRevenue = useMemo(
    () => clientInvoices.filter((i) => i.status === 'paid').reduce((s, i) => s + (Number(i.amount) || 0), 0),
    [clientInvoices]
  )

  const tabs: { key: DetailTab; label: string; count?: number }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'projects', label: 'Projects', count: clientProjects.length },
    { key: 'documents', label: 'Documents', count: clientDocs.length },
    { key: 'invoices', label: 'Invoices', count: clientInvoices.length },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.clients')}
        description={t('desc.clients')}
        actions={<Button variant="gradient" leftIcon={<Plus size={15} />} onClick={() => setShowAddModal(true)}>{t('clients.add')}</Button>}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar value={search} onChange={setSearch} placeholder="Search clients..." className="max-w-md sm:flex-1" />
        <div className="flex flex-wrap gap-2">
          {(['all', 'new', 'regular', 'vip', 'lapsed'] as const).map((pill) => (
            <button
              key={pill}
              onClick={() => setFilter(pill)}
              className={`rounded-full border px-4 py-1.5 text-xs capitalize transition ${
                filter === pill ? 'border-primary text-white' : 'border-line text-white/55 hover:text-white/80'
              }`}
            >
              {pill === 'all' ? t('common.all') : t(`clients.f.${pill}`)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-card border border-line bg-surface p-10 text-center text-white/60">{t('common.loading')}</div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon={<Users size={20} />}
          title={t('clients.empty.title')}
          description={t('clients.empty.desc')}
          action={<Button variant="gradient" leftIcon={<Plus size={15} />} onClick={() => setShowAddModal(true)}>{t('clients.add')}</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {customers.map((customer) => (
            <button
              key={customer.id}
              onClick={() => openClient(customer)}
              className="group rounded-card border border-line bg-surface p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-hover"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
                  {initials(customer.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-white">{customer.name}</p>
                    <Badge variant={tagVariant(customer.tag)} uppercase>{customer.tag}</Badge>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-white/45">{customer.email || customer.phone || 'No contact info'}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
                <div>
                  <p className="text-white/40">Revenue</p>
                  <p className="mt-0.5 text-sm font-semibold text-white">{formatCurrency(Number(customer.total_spent || 0))}</p>
                </div>
                <div className="text-right">
                  <p className="text-white/40">Last activity</p>
                  <p className="mt-0.5 text-sm text-white/70">{formatDate(customer.last_visit)}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && total > PAGE_SIZE && (
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-white/45">{total} total · page {page + 1} of {totalPages}</span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>Previous</Button>
            <Button variant="secondary" onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>Next</Button>
          </div>
        </div>
      )}

      {/* Add modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-modal flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-card border border-line bg-surface p-6 animate-scale-in">
            <h2 className="font-syne text-lg font-bold text-white">Add Client</h2>
            <div className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="client-name" className="block text-xs text-white/50">Name <span className="text-danger">*</span></label>
                <input id="client-name" placeholder="e.g. Jane Cooper" value={addForm.name} onChange={(e) => setAddForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-control border border-line bg-surface-hover px-4 py-3 text-sm text-white outline-none focus:border-primary/50" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="client-phone" className="block text-xs text-white/50">Phone</label>
                <input id="client-phone" type="tel" placeholder="e.g. 050-123-4567" value={addForm.phone} onChange={(e) => setAddForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-control border border-line bg-surface-hover px-4 py-3 text-sm text-white outline-none focus:border-primary/50" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="client-email" className="block text-xs text-white/50">Email</label>
                <input id="client-email" type="email" placeholder="e.g. jane@acme.co" value={addForm.email} onChange={(e) => setAddForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-control border border-line bg-surface-hover px-4 py-3 text-sm text-white outline-none focus:border-primary/50" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="client-tag" className="block text-xs text-white/50">Tag</label>
                <select id="client-tag" value={addForm.tag} onChange={(e) => setAddForm((p) => ({ ...p, tag: e.target.value as CustomerTag }))}
                  className="w-full rounded-control border border-line bg-surface-hover px-4 py-3 text-sm text-white outline-none focus:border-primary/50">
                  <option value="new">New</option>
                  <option value="regular">Regular</option>
                  <option value="vip">VIP</option>
                  <option value="lapsed">Lapsed</option>
                </select>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <Button variant="secondary" fullWidth onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button variant="gradient" fullWidth disabled={!addForm.name.trim()} onClick={createCustomer}>Save Client</Button>
            </div>
          </div>
        </div>
      )}

      {/* Detail side panel */}
      {selected && (
        <>
          <div className="fixed inset-0 z-drawer bg-black/50" onClick={() => setSelected(null)} />
          <div className="fixed inset-y-0 right-0 z-drawer w-full max-w-[480px] overflow-y-auto border-l border-line bg-surface animate-slide-in-right">
            <div className="flex items-center justify-between border-b border-line p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
                  {initials(selected.name)}
                </div>
                <div>
                  <h3 className="font-syne text-lg font-bold text-white">{selected.name}</h3>
                  <Badge variant={tagVariant(selected.tag)} uppercase>{selected.tag}</Badge>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg p-2 text-white/40 hover:bg-white/5 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {/* Stat row */}
            <div className="grid grid-cols-3 gap-px border-b border-line bg-line">
              <div className="bg-surface px-4 py-3 text-center">
                <p className="font-syne text-lg font-bold text-white">{formatCurrency(clientRevenue)}</p>
                <p className="text-[11px] text-white/40">Revenue</p>
              </div>
              <div className="bg-surface px-4 py-3 text-center">
                <p className="font-syne text-lg font-bold text-white">{clientProjects.length}</p>
                <p className="text-[11px] text-white/40">Projects</p>
              </div>
              <div className="bg-surface px-4 py-3 text-center">
                <p className="font-syne text-lg font-bold text-white">{clientInvoices.length}</p>
                <p className="text-[11px] text-white/40">Invoices</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-line px-2">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`relative px-3 py-3 text-sm transition ${tab === t.key ? 'text-white' : 'text-white/45 hover:text-white/70'}`}
                >
                  {t.label}{typeof t.count === 'number' ? ` (${t.count})` : ''}
                  {tab === t.key && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary" />}
                </button>
              ))}
            </div>

            <div className="p-5">
              {tab === 'overview' && (
                <div className="space-y-4">
                  <div className="space-y-2 text-sm text-white/70">
                    <p className="inline-flex items-center gap-2"><Phone size={14} className="text-white/40" /> {selected.phone || 'No phone'}</p>
                    <p className="flex items-center gap-2"><Mail size={14} className="text-white/40" /> {selected.email || 'No email'}</p>
                    <p className="flex items-center gap-2"><Calendar size={14} className="text-white/40" /> Last activity: {formatDate(selected.last_visit)}</p>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-white/40">Tag</label>
                    <select value={selected.tag} onChange={(e) => handleTagChange(e.target.value as CustomerTag)}
                      className="w-full rounded-control border border-line bg-surface-hover px-3 py-2 text-sm capitalize text-white outline-none focus:border-primary/50">
                      <option value="new">New</option>
                      <option value="regular">Regular</option>
                      <option value="vip">VIP</option>
                      <option value="lapsed">Lapsed</option>
                      <option value="at-risk">At-Risk</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-white/40">Notes (saves on blur)</label>
                    <textarea key={selected.id} defaultValue={selected.notes || ''} onBlur={(e) => handleNotesBlur(e.target.value)} rows={4}
                      placeholder="Add notes about this client..."
                      className="w-full rounded-control border border-line bg-surface-hover px-3 py-2 text-sm text-white outline-none focus:border-primary/50" />
                  </div>
                </div>
              )}

              {tab === 'projects' && (
                clientProjects.length === 0 ? (
                  <EmptyState icon={<FolderKanban size={18} />} title="No projects" description="Projects linked to this client will appear here." />
                ) : (
                  <div className="space-y-2">
                    {clientProjects.map((p) => (
                      <div key={p.id} className="rounded-control border border-line bg-surface-hover px-4 py-3">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-white">{p.name}</p>
                          <Badge variant="info">{p.status.replace('_', ' ')}</Badge>
                        </div>
                        {p.deadline && <p className="mt-1 text-xs text-white/40">Due {formatDate(p.deadline)}</p>}
                      </div>
                    ))}
                  </div>
                )
              )}

              {tab === 'documents' && (
                clientDocs.length === 0 ? (
                  <EmptyState icon={<FileText size={18} />} title="No documents" description="Files linked to this client will appear here." />
                ) : (
                  <div className="space-y-2">
                    {clientDocs.map((d) => (
                      <div key={d.id} className="flex items-center justify-between rounded-control border border-line bg-surface-hover px-4 py-3">
                        <p className="truncate text-sm text-white">{d.name}</p>
                        <span className="text-xs text-white/40">{formatDate(d.created_at)}</span>
                      </div>
                    ))}
                  </div>
                )
              )}

              {tab === 'invoices' && (
                clientInvoices.length === 0 ? (
                  <EmptyState icon={<Receipt size={18} />} title="No invoices" description="Invoices for this client will appear here." />
                ) : (
                  <div className="space-y-2">
                    {clientInvoices.map((inv) => (
                      <div key={inv.id} className="flex items-center justify-between rounded-control border border-line bg-surface-hover px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-white">{inv.invoice_number || 'Invoice'}</p>
                          <p className="text-xs text-white/40">{formatCurrency(Number(inv.amount || 0))}</p>
                        </div>
                        <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'overdue' ? 'danger' : 'warning'} uppercase>{inv.status}</Badge>
                      </div>
                    ))}
                  </div>
                )
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

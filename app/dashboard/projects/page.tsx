'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FolderKanban, Plus, Calendar } from 'lucide-react'
import type { Customer, Project, ProjectPriority, ProjectStatus } from '@/types'
import { logActivity } from '@/lib/activity'
import { useBusiness } from '@/lib/business-context'
import { useCachedQuery } from '@/lib/use-cached-query'
import { useT } from '@/lib/i18n'
import PageHeader from '@/components/ui/PageHeader'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'

type ProjectWithCustomer = Project & { customer?: Customer | Customer[] | null }

const COLUMNS: { status: ProjectStatus; label: string; accent: string }[] = [
  { status: 'planned', label: 'Planned', accent: 'rgba(255,255,255,0.4)' },
  { status: 'in_progress', label: 'In Progress', accent: '#C15F2B' },
  { status: 'review', label: 'Review', accent: '#8A4620' },
  { status: 'completed', label: 'Completed', accent: '#22C55E' },
]

function formatDate(value: string | null) {
  if (!value) return null
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
function priorityVariant(p: ProjectPriority) {
  if (p === 'high') return 'danger' as const
  if (p === 'medium') return 'warning' as const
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

const PER_COL = 20
type Col = { rows: ProjectWithCustomer[]; count: number }

export default function ProjectsPage() {
  const supabase = createClient()
  const { t } = useT()

  const { business } = useBusiness()

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounced(search, 300)
  const [dragId, setDragId] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState<ProjectStatus | null>(null)

  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    name: '', description: '', customer_id: '',
    status: 'planned' as ProjectStatus, priority: 'medium' as ProjectPriority, deadline: '',
  })

  // Per-column "how many loaded" — the Kanban paginates each status independently.
  const [shown, setShown] = useState<Record<ProjectStatus, number>>({
    planned: PER_COL, in_progress: PER_COL, review: PER_COL, completed: PER_COL,
  })
  useEffect(() => {
    setShown({ planned: PER_COL, in_progress: PER_COL, review: PER_COL, completed: PER_COL })
  }, [debouncedSearch])

  // Clients: dropdown options + resolving a client-name search to ids.
  const { data: customers, loading: customersLoading } = useCachedQuery<Customer[]>(
    `projects-customers:${business.id}`,
    async () => {
      const { data } = await supabase.from('customers').select('id,name').eq('business_id', business.id).order('name', { ascending: true })
      return (data || []) as Customer[]
    },
    []
  )

  const term = debouncedSearch.trim().replace(/[%,()]/g, '')
  const columnFetcher = (status: ProjectStatus, n: number) => async (): Promise<Col> => {
    let q = supabase.from('projects')
      .select('id,name,description,priority,status,deadline,customer_id,created_at, customer:customers(id,name)', { count: 'exact' })
      .eq('business_id', business.id)
      .eq('status', status)
    if (term) {
      const ids = customers.filter((c) => c.name.toLowerCase().includes(term.toLowerCase())).map((c) => c.id)
      const parts = [`name.ilike.%${term}%`]
      if (ids.length) parts.push(`customer_id.in.(${ids.join(',')})`)
      q = q.or(parts.join(','))
    }
    const { data, count } = await q.order('created_at', { ascending: false }).range(0, n - 1)
    return { rows: (data || []) as ProjectWithCustomer[], count: count || 0 }
  }

  const qterm = term.toLowerCase()
  const planned = useCachedQuery<Col>(`projects:${business.id}:planned:n${shown.planned}:q${qterm}`, columnFetcher('planned', shown.planned), { rows: [], count: 0 })
  const inProgress = useCachedQuery<Col>(`projects:${business.id}:in_progress:n${shown.in_progress}:q${qterm}`, columnFetcher('in_progress', shown.in_progress), { rows: [], count: 0 })
  const review = useCachedQuery<Col>(`projects:${business.id}:review:n${shown.review}:q${qterm}`, columnFetcher('review', shown.review), { rows: [], count: 0 })
  const completed = useCachedQuery<Col>(`projects:${business.id}:completed:n${shown.completed}:q${qterm}`, columnFetcher('completed', shown.completed), { rows: [], count: 0 })

  const columns = { planned, in_progress: inProgress, review, completed }
  const loading = customersLoading || planned.loading || inProgress.loading || review.loading || completed.loading

  async function createProject() {
    if (!business || !form.name.trim()) return
    const { data } = await supabase
      .from('projects')
      .insert({
        business_id: business.id,
        name: form.name.trim(),
        description: form.description.trim() || null,
        customer_id: form.customer_id || null,
        status: form.status,
        priority: form.priority,
        deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
      })
      .select('*, customer:customers(*)')
      .single()

    if (data) {
      const created = data as ProjectWithCustomer
      columns[created.status].setData((d) => ({ rows: [created, ...d.rows], count: d.count + 1 }))
      await logActivity(supabase, business.id, {
        type: 'project_created', title: (data as Project).name, entity: 'project', entityId: (data as Project).id,
      })
      setShowModal(false)
      setForm({ name: '', description: '', customer_id: '', status: 'planned', priority: 'medium', deadline: '' })
    }
  }

  async function moveProject(projectId: string, status: ProjectStatus) {
    // Find which column the card currently lives in.
    let moved: ProjectWithCustomer | undefined
    let from: ProjectStatus | undefined
    for (const s of ['planned', 'in_progress', 'review', 'completed'] as ProjectStatus[]) {
      const found = columns[s].data.rows.find((p) => p.id === projectId)
      if (found) { moved = found; from = s; break }
    }
    if (!moved || !from || from === status) return
    const card = { ...moved, status }
    // Optimistically remove from the source column and add to the target column.
    columns[from].setData((d) => ({ rows: d.rows.filter((p) => p.id !== projectId), count: Math.max(0, d.count - 1) }))
    columns[status].setData((d) => ({ rows: [card, ...d.rows], count: d.count + 1 }))
    await supabase.from('projects').update({ status, updated_at: new Date().toISOString() }).eq('id', projectId)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.projects')}
        description={t('desc.projects')}
        actions={<Button variant="gradient" leftIcon={<Plus size={15} />} onClick={() => setShowModal(true)}>{t('projects.new')}</Button>}
      />

      <SearchBar value={search} onChange={setSearch} placeholder="Search projects..." className="max-w-md" />

      {loading ? (
        <div className="rounded-card border border-line bg-surface p-10 text-center text-white/60">{t('common.loading')}</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const colData = columns[col.status].data
            const items = colData.rows
            return (
              <div
                key={col.status}
                onDragOver={(e) => { e.preventDefault(); setDragOver(col.status) }}
                onDragLeave={() => setDragOver((s) => (s === col.status ? null : s))}
                onDrop={() => { if (dragId) moveProject(dragId, col.status); setDragId(null); setDragOver(null) }}
                className={`flex flex-col rounded-card border bg-surface/60 p-3 transition ${
                  dragOver === col.status ? 'border-primary/50 bg-surface' : 'border-line'
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: col.accent }} />
                    <span className="text-sm font-semibold text-white/80">{t(`projects.${col.status}`)}</span>
                  </div>
                  <span className="text-xs text-white/35">{colData.count}</span>
                </div>

                <div className="flex min-h-[120px] flex-1 flex-col gap-2">
                  {items.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-control border border-dashed border-line py-8 text-[11px] text-white/25">
                      {t('projects.drop')}
                    </div>
                  ) : (
                    items.map((project) => {
                      const customer = Array.isArray(project.customer) ? project.customer[0] : project.customer
                      const deadline = formatDate(project.deadline)
                      return (
                        <div
                          key={project.id}
                          draggable
                          onDragStart={() => setDragId(project.id)}
                          onDragEnd={() => { setDragId(null); setDragOver(null) }}
                          className="cursor-grab rounded-control border border-line bg-surface-hover p-3 transition hover:border-line-strong active:cursor-grabbing"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-white">{project.name}</p>
                            <Badge variant={priorityVariant(project.priority)}>{project.priority}</Badge>
                          </div>
                          {project.description && <p className="mt-1 line-clamp-2 text-xs text-white/45">{project.description}</p>}
                          <div className="mt-3 flex items-center justify-between text-xs text-white/40">
                            <span className="truncate">{customer?.name || 'No client'}</span>
                            {deadline && <span className="inline-flex items-center gap-1"><Calendar size={11} />{deadline}</span>}
                          </div>
                        </div>
                      )
                    })
                  )}
                  {items.length < colData.count && (
                    <button
                      onClick={() => setShown((s) => ({ ...s, [col.status]: s[col.status] + PER_COL }))}
                      className="mt-1 rounded-control border border-line py-2 text-[11px] text-white/45 transition hover:border-line-strong hover:text-white/70"
                    >
                      Load more ({colData.count - items.length})
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create modal */}
      {showModal && (
        <div className="fixed inset-0 z-modal flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-card border border-line bg-surface p-6 animate-scale-in">
            <h2 className="font-syne text-lg font-bold text-white">New Project</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs text-white/50">Project name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Website redesign"
                  className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-xs text-white/50">Description (optional)</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
                  className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-xs text-white/50">Client (optional)</label>
                <select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                  className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50">
                  <option value="">No client</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-white/50">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                    className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50">
                    {COLUMNS.map((c) => <option key={c.status} value={c.status}>{t(`projects.${c.status}`)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-white/50">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as ProjectPriority })}
                    className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-white/50">Deadline (optional)</label>
                <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50" />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <Button variant="secondary" fullWidth onClick={() => setShowModal(false)}>Cancel</Button>
              <Button variant="gradient" fullWidth disabled={!form.name.trim()} onClick={createProject}>Create Project</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

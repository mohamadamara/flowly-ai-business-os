'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FolderKanban, Plus, Calendar } from 'lucide-react'
import type { Business, Customer, Project, ProjectPriority, ProjectStatus } from '@/types'
import { logActivity } from '@/lib/activity'
import { useT } from '@/lib/i18n'
import PageHeader from '@/components/ui/PageHeader'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'

type ProjectWithCustomer = Project & { customer?: Customer | Customer[] | null }

const COLUMNS: { status: ProjectStatus; label: string; accent: string }[] = [
  { status: 'planned', label: 'Planned', accent: 'rgba(255,255,255,0.4)' },
  { status: 'in_progress', label: 'In Progress', accent: '#00B4FF' },
  { status: 'review', label: 'Review', accent: '#7B2FFF' },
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

export default function ProjectsPage() {
  const supabase = createClient()
  const { t } = useT()

  const [business, setBusiness] = useState<Business | null>(null)
  const [projects, setProjects] = useState<ProjectWithCustomer[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dragId, setDragId] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState<ProjectStatus | null>(null)

  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    name: '', description: '', customer_id: '',
    status: 'planned' as ProjectStatus, priority: 'medium' as ProjectPriority, deadline: '',
  })

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }
      const { data: businessData } = await supabase
        .from('businesses').select('*').eq('owner_id', user.id).single<Business>()
      if (!businessData) { setLoading(false); return }
      setBusiness(businessData)

      const [{ data: projectRows }, { data: customerRows }] = await Promise.all([
        supabase.from('projects').select('*, customer:customers(*)').eq('business_id', businessData.id).order('created_at', { ascending: false }),
        supabase.from('customers').select('*').eq('business_id', businessData.id).order('name', { ascending: true }),
      ])
      setProjects((projectRows || []) as ProjectWithCustomer[])
      setCustomers((customerRows || []) as Customer[])
      setLoading(false)
    }
    fetchData()
  }, [supabase])

  const visible = useMemo(() => {
    if (!search.trim()) return projects
    const s = search.toLowerCase()
    return projects.filter((p) => {
      const customer = Array.isArray(p.customer) ? p.customer[0] : p.customer
      return p.name.toLowerCase().includes(s) || (customer?.name || '').toLowerCase().includes(s)
    })
  }, [projects, search])

  function byStatus(status: ProjectStatus) {
    return visible.filter((p) => p.status === status)
  }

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
      setProjects((prev) => [data as ProjectWithCustomer, ...prev])
      await logActivity(supabase, business.id, {
        type: 'project_created', title: (data as Project).name, entity: 'project', entityId: (data as Project).id,
      })
      setShowModal(false)
      setForm({ name: '', description: '', customer_id: '', status: 'planned', priority: 'medium', deadline: '' })
    }
  }

  async function moveProject(projectId: string, status: ProjectStatus) {
    const current = projects.find((p) => p.id === projectId)
    if (!current || current.status === status) return
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, status } : p)))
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
            const items = byStatus(col.status)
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
                  <span className="text-xs text-white/35">{items.length}</span>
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

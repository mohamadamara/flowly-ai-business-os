'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CheckSquare, Plus, Check, Calendar } from 'lucide-react'
import type { Project, Task, TaskPriority, TaskStatus } from '@/types'
import { logActivity } from '@/lib/activity'
import { useBusiness } from '@/lib/business-context'
import { useCachedQuery } from '@/lib/use-cached-query'
import { useT } from '@/lib/i18n'
import PageHeader from '@/components/ui/PageHeader'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'

type TaskWithProject = Task & { project?: Project | Project[] | null }
type FilterTab = 'all' | 'today' | 'upcoming' | 'completed'

function priorityVariant(p: TaskPriority) {
  if (p === 'high') return 'danger' as const
  if (p === 'medium') return 'warning' as const
  return 'neutral' as const
}
function dueLabel(value: string | null) {
  if (!value) return 'No due date'
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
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

export default function TasksPage() {
  const supabase = createClient()
  const { t: tr } = useT()

  const { business } = useBusiness()

  function endOfToday() { const d = new Date(); d.setHours(23, 59, 59, 999); return d }

  const [filter, setFilter] = useState<FilterTab>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const debouncedSearch = useDebounced(search, 300)
  useEffect(() => { setPage(0) }, [debouncedSearch, filter])

  const [showModal, setShowModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({
    title: '', description: '', project_id: '',
    status: 'todo' as TaskStatus, priority: 'medium' as TaskPriority, due_date: '',
  })

  // Projects: the picker options + resolving a project-name search to ids.
  const { data: projects, loading: projectsLoading } = useCachedQuery<Project[]>(
    `tasks-projects:${business.id}`,
    async () => {
      const { data } = await supabase.from('projects').select('id,name').eq('business_id', business.id).order('name', { ascending: true })
      return (data || []) as Project[]
    },
    []
  )

  // Tasks: server-side pagination + tab filter + search (title or project name).
  const { data: pageData, setData: setPageData, loading: tasksLoading, refetch: refetchTasks } = useCachedQuery<{ rows: TaskWithProject[]; count: number }>(
    `tasks:${business.id}:p${page}:f${filter}:q${debouncedSearch.trim().toLowerCase()}`,
    async () => {
      const end = endOfToday().toISOString()
      let q = supabase.from('tasks')
        .select('id,title,priority,due_date,status,project_id,created_at, project:projects(id,name)', { count: 'exact' })
        .eq('business_id', business.id)
      if (filter === 'completed') q = q.eq('status', 'done')
      else {
        q = q.neq('status', 'done')
        if (filter === 'today') q = q.not('due_date', 'is', null).lte('due_date', end)
        else if (filter === 'upcoming') q = q.not('due_date', 'is', null).gt('due_date', end)
      }
      const term = debouncedSearch.trim().replace(/[%,()]/g, '')
      if (term) {
        const ids = projects.filter((p) => p.name.toLowerCase().includes(term.toLowerCase())).map((p) => p.id)
        const parts = [`title.ilike.%${term}%`]
        if (ids.length) parts.push(`project_id.in.(${ids.join(',')})`)
        q = q.or(parts.join(','))
      }
      const from = page * PAGE_SIZE
      const { data, count } = await q.order('created_at', { ascending: false }).range(from, from + PAGE_SIZE - 1)
      return { rows: (data || []) as TaskWithProject[], count: count || 0 }
    },
    { rows: [], count: 0 }
  )
  const tasks = pageData.rows
  const total = pageData.count
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  // Per-tab counts (whole dataset, not just the current page). head:true = counts only.
  const { data: counts, refetch: refetchCounts } = useCachedQuery<Record<FilterTab, number>>(
    `tasks-counts:${business.id}`,
    async () => {
      const end = endOfToday().toISOString()
      const base = () => supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('business_id', business.id)
      const [all, today, upcoming, completed] = await Promise.all([
        base().neq('status', 'done'),
        base().neq('status', 'done').not('due_date', 'is', null).lte('due_date', end),
        base().neq('status', 'done').not('due_date', 'is', null).gt('due_date', end),
        base().eq('status', 'done'),
      ])
      return { all: all.count || 0, today: today.count || 0, upcoming: upcoming.count || 0, completed: completed.count || 0 }
    },
    { all: 0, today: 0, upcoming: 0, completed: 0 }
  )

  const loading = tasksLoading || projectsLoading

  async function createTask() {
    if (!business) { setFormError('No workspace loaded yet — please refresh and try again.'); return }
    if (!form.title.trim()) { setFormError('Task title is required.'); return }

    setCreating(true)
    setFormError('')

    // Insert without a table join so creating a task never depends on the projects table.
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        business_id: business.id,
        title: form.title.trim(),
        description: form.description.trim() || null,
        project_id: form.project_id || null,
        status: form.status,
        priority: form.priority,
        due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
      })
      .select('*')
      .single()

    setCreating(false)

    if (error || !data) {
      setFormError(error?.message || 'Could not create the task. Please try again.')
      return
    }

    // Attach the project locally (the picker already has them loaded).
    const project = projects.find((p) => p.id === (data as Task).project_id)
    const newTask = { ...(data as Task), project } as TaskWithProject
    // New tasks are 'todo' → they belong to the "all" (open) view; show instantly
    // there, otherwise let the server decide whether they match the active tab.
    if (filter === 'all') setPageData((d) => ({ rows: [newTask, ...d.rows].slice(0, PAGE_SIZE), count: d.count + 1 }))
    else refetchTasks()
    refetchCounts()
    setShowModal(false)
    setForm({ title: '', description: '', project_id: '', status: 'todo', priority: 'medium', due_date: '' })
  }

  async function toggleDone(task: TaskWithProject) {
    const next: TaskStatus = task.status === 'done' ? 'todo' : 'done'
    // Toggling always flips open↔done, so the task leaves whichever tab is active
    // (open tabs hide 'done', the Completed tab hides open). Remove it optimistically,
    // then reconcile the page + counts from the server.
    setPageData((d) => ({ rows: d.rows.filter((t) => t.id !== task.id), count: Math.max(0, d.count - 1) }))
    await supabase.from('tasks').update({ status: next, updated_at: new Date().toISOString() }).eq('id', task.id)
    if (next === 'done' && business) {
      await logActivity(supabase, business.id, { type: 'task_completed', title: task.title, entity: 'task', entityId: task.id })
    }
    refetchTasks()
    refetchCounts()
  }

  const TABS: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'today', label: 'Today' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'completed', label: 'Completed' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={tr('nav.tasks')}
        description={tr('desc.tasks')}
        actions={<Button variant="gradient" leftIcon={<Plus size={15} />} onClick={() => { setFormError(''); setShowModal(true) }}>{tr('tasks.new')}</Button>}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar value={search} onChange={setSearch} placeholder="Search tasks..." className="max-w-md sm:flex-1" />
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const label = tab.key === 'all' ? tr('common.all')
              : tab.key === 'today' ? tr('tasks.today')
              : tab.key === 'upcoming' ? tr('tasks.upcoming')
              : tr('projects.completed')
            return (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`rounded-full border px-4 py-1.5 text-xs transition ${
                  filter === tab.key ? 'border-primary text-white' : 'border-line text-white/55 hover:text-white/80'
                }`}
              >
                {label} <span className="text-white/35">({counts[tab.key]})</span>
              </button>
            )
          })}
        </div>
      </div>

      {loading ? (
        <div className="rounded-card border border-line bg-surface p-10 text-center text-white/60">{tr('common.loading')}</div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare size={20} />}
          title={filter === 'completed' ? tr('tasks.done.title') : tr('tasks.caught.title')}
          description={filter === 'completed' ? tr('tasks.done.desc') : tr('tasks.caught.desc')}
          action={filter !== 'completed' ? <Button variant="gradient" leftIcon={<Plus size={15} />} onClick={() => { setFormError(''); setShowModal(true) }}>{tr('tasks.new')}</Button> : undefined}
        />
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => {
            const project = Array.isArray(task.project) ? task.project[0] : task.project
            const done = task.status === 'done'
            return (
              <div key={task.id} className="flex items-center gap-3 rounded-card border border-line bg-surface px-4 py-3.5 transition hover:border-line-strong">
                <button
                  onClick={() => toggleDone(task)}
                  className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border transition duration-200 ${
                    done ? 'border-success bg-success text-[#fff]' : 'border-white/25 text-transparent hover:border-primary'
                  }`}
                  aria-label={done ? 'Mark as not done' : 'Mark as done'}
                >
                  <Check size={13} />
                </button>

                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-medium transition ${done ? 'text-white/40 line-through' : 'text-white'}`}>
                    {task.title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-2 text-xs text-white/40">
                    {project?.name && <span className="truncate">{project.name}</span>}
                    <span className="inline-flex items-center gap-1"><Calendar size={11} />{dueLabel(task.due_date)}</span>
                  </p>
                </div>

                <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
              </div>
            )
          })}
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

      {/* Create modal */}
      {showModal && (
        <div className="fixed inset-0 z-modal flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-card border border-line bg-surface p-6 animate-scale-in">
            <h2 className="font-syne text-lg font-bold text-white">New Task</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs text-white/50">Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Send first draft"
                  className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-xs text-white/50">Description (optional)</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
                  className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50" />
              </div>
              <div>
                <label className="block text-xs text-white/50">Project (optional)</label>
                <select value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                  className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50">
                  <option value="">No project</option>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-white/50">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
                    className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-white/50">Due date</label>
                  <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                    className="mt-1 w-full rounded-control border border-line bg-surface-hover px-4 py-2.5 text-sm text-white outline-none focus:border-primary/50" />
                </div>
              </div>
            </div>
            {formError ? (
              <div className="mt-4 rounded-control border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">{formError}</div>
            ) : null}

            <div className="mt-6 flex gap-3">
              <Button variant="secondary" fullWidth onClick={() => { setShowModal(false); setFormError('') }}>Cancel</Button>
              <Button variant="gradient" fullWidth loading={creating} disabled={!form.title.trim()} onClick={createTask}>Create Task</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CheckSquare, Plus, Check, Calendar } from 'lucide-react'
import type { Business, Project, Task, TaskPriority, TaskStatus } from '@/types'
import { logActivity } from '@/lib/activity'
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

export default function TasksPage() {
  const supabase = createClient()
  const { t: tr } = useT()

  const [business, setBusiness] = useState<Business | null>(null)
  const [tasks, setTasks] = useState<TaskWithProject[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterTab>('all')
  const [search, setSearch] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({
    title: '', description: '', project_id: '',
    status: 'todo' as TaskStatus, priority: 'medium' as TaskPriority, due_date: '',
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

      const [{ data: taskRows }, { data: projectRows }] = await Promise.all([
        supabase.from('tasks').select('*, project:projects(*)').eq('business_id', businessData.id).order('created_at', { ascending: false }),
        supabase.from('projects').select('*').eq('business_id', businessData.id).order('name', { ascending: true }),
      ])
      setTasks((taskRows || []) as TaskWithProject[])
      setProjects((projectRows || []) as Project[])
      setLoading(false)
    }
    fetchData()
  }, [supabase])

  function endOfToday() { const d = new Date(); d.setHours(23, 59, 59, 999); return d }

  const filtered = useMemo(() => {
    const end = endOfToday()
    return tasks.filter((t) => {
      if (search.trim()) {
        const s = search.toLowerCase()
        const project = Array.isArray(t.project) ? t.project[0] : t.project
        if (!t.title.toLowerCase().includes(s) && !(project?.name || '').toLowerCase().includes(s)) return false
      }
      if (filter === 'completed') return t.status === 'done'
      if (t.status === 'done') return false
      if (filter === 'today') return !!t.due_date && new Date(t.due_date) <= end
      if (filter === 'upcoming') return !!t.due_date && new Date(t.due_date) > end
      return true
    })
  }, [tasks, filter, search])

  const counts = useMemo(() => {
    const end = endOfToday()
    const open = tasks.filter((t) => t.status !== 'done')
    return {
      all: open.length,
      today: open.filter((t) => t.due_date && new Date(t.due_date) <= end).length,
      upcoming: open.filter((t) => t.due_date && new Date(t.due_date) > end).length,
      completed: tasks.filter((t) => t.status === 'done').length,
    } as Record<FilterTab, number>
  }, [tasks])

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
    setTasks((prev) => [{ ...(data as Task), project }, ...prev])
    setShowModal(false)
    setForm({ title: '', description: '', project_id: '', status: 'todo', priority: 'medium', due_date: '' })
  }

  async function toggleDone(task: TaskWithProject) {
    const next: TaskStatus = task.status === 'done' ? 'todo' : 'done'
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: next } : t)))
    await supabase.from('tasks').update({ status: next, updated_at: new Date().toISOString() }).eq('id', task.id)
    if (next === 'done' && business) {
      await logActivity(supabase, business.id, { type: 'task_completed', title: task.title, entity: 'task', entityId: task.id })
    }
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
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<CheckSquare size={20} />}
          title={filter === 'completed' ? tr('tasks.done.title') : tr('tasks.caught.title')}
          description={filter === 'completed' ? tr('tasks.done.desc') : tr('tasks.caught.desc')}
          action={filter !== 'completed' ? <Button variant="gradient" leftIcon={<Plus size={15} />} onClick={() => { setFormError(''); setShowModal(true) }}>{tr('tasks.new')}</Button> : undefined}
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => {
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

import Link from 'next/link'
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  DollarSign,
  FolderKanban,
  ListChecks,
  Plus,
  Users,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import Card from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import EmptyState from '@/components/ui/EmptyState'
import Badge from '@/components/ui/Badge'
import ActivityItem, { type ActivityType } from '@/components/ui/ActivityItem'
import type { Business } from '@/types'

type OpenTask = {
  id: string
  title: string
  priority: 'low' | 'medium' | 'high'
  due_date: string | null
  status: string
  project?: { name: string } | { name: string }[] | null
}

type EventRow = {
  id: string
  type: string
  title: string
  meta: string | null
  created_at: string
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

function monthBounds(date = new Date()) {
  const currentMonthStart = new Date(date.getFullYear(), date.getMonth(), 1)
  const lastMonthStart = new Date(date.getFullYear(), date.getMonth() - 1, 1)
  return { currentMonthStart, lastMonthStart }
}

function timeAgo(iso: string) {
  const d = new Date(iso)
  const diff = Date.now() - d.getTime()
  const m = Math.floor(diff / 60000)
  const h = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (m < 1) return 'now'
  if (m < 60) return `${m}m`
  if (h < 24) return `${h}h`
  if (days < 7) return `${days}d`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function dueLabel(value: string | null) {
  if (!value) return 'No due date'
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function priorityVariant(p: 'low' | 'medium' | 'high') {
  if (p === 'high') return 'danger' as const
  if (p === 'medium') return 'warning' as const
  return 'neutral' as const
}

function priorityDot(p: 'low' | 'medium' | 'high') {
  if (p === 'high') return '#EF4444'
  if (p === 'medium') return '#F59E0B'
  return 'rgba(255,255,255,0.3)'
}

export default async function DashboardHomePage() {
  const supabase = createClient()

  const { data: authData } = await supabase.auth.getUser()
  const userId = authData.user?.id

  const { data: business } = await supabase
    .from('businesses')
    .select('*')
    .eq('owner_id', userId ?? '')
    .single<Business>()

  // Layout already guards auth + business; this is a defensive fallback.
  if (!business) {
    return (
      <EmptyState
        icon={<Activity size={22} />}
        title="Welcome to Flowly"
        description="Finish setting up your workspace to see your dashboard."
        action={
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 rounded-control px-5 py-2.5 text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
          >
            Complete setup
          </Link>
        }
      />
    )
  }

  const { currentMonthStart, lastMonthStart } = monthBounds()
  const endToday = new Date()
  endToday.setHours(23, 59, 59, 999)

  const [paidThisRes, paidLastRes, clientsRes, projectsRes, tasksRes, activityRes] = await Promise.all([
    supabase
      .from('invoices')
      .select('amount')
      .eq('business_id', business.id)
      .eq('status', 'paid')
      .gte('created_at', currentMonthStart.toISOString()),
    supabase
      .from('invoices')
      .select('amount')
      .eq('business_id', business.id)
      .eq('status', 'paid')
      .gte('created_at', lastMonthStart.toISOString())
      .lt('created_at', currentMonthStart.toISOString()),
    supabase.from('customers').select('id', { count: 'exact', head: true }).eq('business_id', business.id),
    supabase.from('projects').select('status').eq('business_id', business.id),
    supabase
      .from('tasks')
      .select('id, title, priority, due_date, status, project:projects(name)')
      .eq('business_id', business.id)
      .neq('status', 'done')
      .order('due_date', { ascending: true, nullsFirst: false }),
    supabase
      .from('activity_events')
      .select('id, type, title, meta, created_at')
      .eq('business_id', business.id)
      .order('created_at', { ascending: false })
      .limit(8),
  ])

  const revenueMonth = (paidThisRes.data || []).reduce((s, r) => s + (Number(r.amount) || 0), 0)
  const revenueLast = (paidLastRes.data || []).reduce((s, r) => s + (Number(r.amount) || 0), 0)
  const revenueDelta = revenueLast > 0 ? Math.round(((revenueMonth - revenueLast) / revenueLast) * 100) : null

  const activeClients = Number(clientsRes.count) || 0

  const projectStatuses = (projectsRes.data || []).map((r: { status: string }) => r.status)
  const openProjects = projectStatuses.filter((s) => s !== 'completed').length
  const inProgressProjects = projectStatuses.filter((s) => s === 'in_progress').length

  const openTasks = (tasksRes.data || []) as OpenTask[]
  const tasksDueToday = openTasks.filter((t) => t.due_date && new Date(t.due_date) <= endToday).length
  const priorities = openTasks.slice(0, 5)

  const events = (activityRes.data || []) as EventRow[]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  const summary =
    tasksDueToday === 0 && inProgressProjects === 0
      ? "You're all caught up — nice work."
      : `You have ${tasksDueToday} task${tasksDueToday === 1 ? '' : 's'} due today and ${inProgressProjects} project${
          inProgressProjects === 1 ? '' : 's'
        } in progress.`

  return (
    <div className="space-y-7">
      {/* ── Welcome Hero ── */}
      <div
        className="relative overflow-hidden rounded-panel border border-line p-6 lg:p-8"
        style={{ background: 'linear-gradient(135deg, rgba(0,180,255,0.12), rgba(123,47,255,0.10))' }}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full opacity-30 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #7B2FFF 0%, transparent 70%)' }}
        />
        <div className="relative">
          <p className="text-sm text-white/50">{dateLabel}</p>
          <h2 className="mt-1 font-syne text-2xl font-bold text-white lg:text-3xl">
            {greeting}, {business.name} 👋
          </h2>
          <p className="mt-2 max-w-xl text-sm text-white/60">{summary}</p>
          <Link
            href="/dashboard/tasks"
            className="mt-5 inline-flex items-center gap-2 rounded-control px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
          >
            View today&apos;s priorities
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Revenue (this month)"
          value={formatCurrency(revenueMonth)}
          icon={<DollarSign size={15} />}
          accent="#7B2FFF"
          delta={revenueDelta === null ? 'First month' : `${revenueDelta >= 0 ? '+' : ''}${revenueDelta}% vs last month`}
          deltaTone={revenueDelta === null ? 'neutral' : revenueDelta >= 0 ? 'up' : 'down'}
        />
        <StatCard label="Active Clients" value={activeClients} icon={<Users size={15} />} accent="#00B4FF" />
        <StatCard label="Open Projects" value={openProjects} icon={<FolderKanban size={15} />} accent="#7B2FFF" />
        <StatCard label="Tasks Due Today" value={tasksDueToday} icon={<ListChecks size={15} />} accent="#00B4FF" />
      </div>

      {/* ── Main grid: Activity + Priorities ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-syne text-section-title text-white">Recent Activity</h2>
            <Activity size={16} className="text-white/30" />
          </div>

          {events.length === 0 ? (
            <EmptyState
              icon={<Activity size={20} />}
              title="No activity yet"
              description="As you add clients, create projects, and get paid, your activity will appear here."
            />
          ) : (
            <div>
              {events.map((e, i) => (
                <ActivityItem
                  key={e.id}
                  type={e.type as ActivityType}
                  title={e.title}
                  meta={e.meta ?? undefined}
                  time={timeAgo(e.created_at)}
                  isLast={i === events.length - 1}
                />
              ))}
            </div>
          )}
        </Card>

        {/* Today's Priorities */}
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-syne text-section-title text-white">Today&apos;s Priorities</h2>
            <Link href="/dashboard/tasks" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </div>

          {priorities.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 size={20} />}
              title="You're all caught up"
              description="No open tasks right now. Enjoy the calm — or get ahead."
              action={
                <Link
                  href="/dashboard/tasks"
                  className="inline-flex items-center gap-2 rounded-control px-4 py-2 text-sm font-medium text-white"
                  style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
                >
                  <Plus size={15} />
                  New task
                </Link>
              }
            />
          ) : (
            <div className="space-y-2">
              {priorities.map((task) => {
                const project = Array.isArray(task.project) ? task.project[0] : task.project
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 rounded-control border border-line bg-white/[0.02] px-4 py-3"
                  >
                    <span
                      className="h-2 w-2 flex-shrink-0 rounded-full"
                      style={{ background: priorityDot(task.priority) }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{task.title}</p>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-white/40">
                        {project?.name && <span className="truncate">{project.name}</span>}
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={11} />
                          {dueLabel(task.due_date)}
                        </span>
                      </p>
                    </div>
                    <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

import Link from 'next/link'
import { Activity } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getOwnerBusiness } from '@/lib/supabase/session'
import EmptyState from '@/components/ui/EmptyState'
import DashboardView, { type EventRow, type PriorityTask, type CustomerRow, type BookingRow } from './DashboardView'
import { buildMonthPoints } from '@/lib/moneyFlow'

type OpenTask = {
  id: string
  title: string
  priority: 'low' | 'medium' | 'high'
  due_date: string | null
  status: string
  project?: { name: string } | { name: string }[] | null
}

function monthBounds(date = new Date()) {
  const currentMonthStart = new Date(date.getFullYear(), date.getMonth(), 1)
  const lastMonthStart = new Date(date.getFullYear(), date.getMonth() - 1, 1)
  return { currentMonthStart, lastMonthStart }
}

export default async function DashboardHomePage() {
  const supabase = createClient()

  const business = await getOwnerBusiness()

  if (!business) {
    return (
      <EmptyState
        icon={<Activity size={22} />}
        title="Welcome to Flowly"
        description="Finish setting up your workspace to see your dashboard."
        action={
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 rounded-control bg-primary px-5 py-2.5 text-sm font-medium text-[#191918] transition-colors hover:bg-[#D97740]"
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

  const sixMonthsAgo = new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1)
  const startToday = new Date()
  startToday.setHours(0, 0, 0, 0)

  const [paidThisRes, paidLastRes, clientsRes, projectsRes, tasksRes, activityRes, paidAllRes, expensesRes, customersRes, bookingsRes, outstandingRes] = await Promise.all([
    supabase.from('invoices').select('amount').eq('business_id', business.id).eq('status', 'paid').gte('created_at', currentMonthStart.toISOString()),
    supabase.from('invoices').select('amount').eq('business_id', business.id).eq('status', 'paid').gte('created_at', lastMonthStart.toISOString()).lt('created_at', currentMonthStart.toISOString()),
    supabase.from('customers').select('id', { count: 'exact', head: true }).eq('business_id', business.id),
    supabase.from('projects').select('status').eq('business_id', business.id),
    supabase.from('tasks').select('id, title, priority, due_date, status, project:projects(name)').eq('business_id', business.id).neq('status', 'done').order('due_date', { ascending: true, nullsFirst: false }),
    supabase.from('activity_events').select('id, type, title, meta, created_at').eq('business_id', business.id).order('created_at', { ascending: false }).limit(8),
    supabase.from('invoices').select('amount, paid_at, created_at').eq('business_id', business.id).eq('status', 'paid').gte('created_at', sixMonthsAgo.toISOString()),
    supabase.from('expenses').select('amount, spent_at, created_at').eq('business_id', business.id).gte('spent_at', sixMonthsAgo.toISOString()),
    supabase.from('customers').select('id, name, tag, total_spent, last_visit, created_at').eq('business_id', business.id).order('created_at', { ascending: false }).limit(8),
    supabase.from('bookings').select('id, scheduled_at, status, service_name, customer:customers(name)').eq('business_id', business.id).gte('scheduled_at', startToday.toISOString()).order('scheduled_at', { ascending: true }).limit(6),
    supabase.from('invoices').select('amount').eq('business_id', business.id).neq('status', 'paid'),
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
  const priorities: PriorityTask[] = openTasks.slice(0, 5).map((t) => {
    const project = Array.isArray(t.project) ? t.project[0] : t.project
    return { id: t.id, title: t.title, priority: t.priority, due_date: t.due_date, projectName: project?.name ?? null }
  })

  const events = (activityRes.data || []) as EventRow[]

  const moneyFlow = buildMonthPoints(paidAllRes.data || [], expensesRes.data || [])

  const customers = (customersRes.data || []) as CustomerRow[]
  const bookings = (bookingsRes.data || []) as unknown as BookingRow[]
  const outstanding = (outstandingRes.data || []).reduce((s, r) => s + (Number(r.amount) || 0), 0)
  const outstandingCount = (outstandingRes.data || []).length

  return (
    <DashboardView
      moneyFlow={moneyFlow}
      businessName={business.name}
      revenueMonth={revenueMonth}
      revenueDelta={revenueDelta}
      activeClients={activeClients}
      openProjects={openProjects}
      inProgressProjects={inProgressProjects}
      tasksDueToday={tasksDueToday}
      priorities={priorities}
      events={events}
      customers={customers}
      bookings={bookings}
      outstanding={outstanding}
      outstandingCount={outstandingCount}
    />
  )
}

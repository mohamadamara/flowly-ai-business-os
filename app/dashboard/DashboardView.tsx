'use client'

import Link from 'next/link'
import { Activity, ArrowRight, Calendar, CheckCircle2, DollarSign, FolderKanban, ListChecks, Plus, Users } from 'lucide-react'
import Card from '@/components/ui/Card'
import StatCard from '@/components/ui/StatCard'
import EmptyState from '@/components/ui/EmptyState'
import Badge from '@/components/ui/Badge'
import ActivityItem, { type ActivityType } from '@/components/ui/ActivityItem'
import MoneyFlowChart, { type MonthPoint } from '@/components/charts/MoneyFlowChart'
import { hasMoneyFlow } from '@/lib/moneyFlow'
import { useT } from '@/lib/i18n'

export type PriorityTask = {
  id: string
  title: string
  priority: 'low' | 'medium' | 'high'
  due_date: string | null
  projectName: string | null
}
export type EventRow = { id: string; type: string; title: string; meta: string | null; created_at: string }

interface DashboardViewProps {
  businessName: string
  revenueMonth: number
  revenueDelta: number | null
  activeClients: number
  openProjects: number
  inProgressProjects: number
  tasksDueToday: number
  priorities: PriorityTask[]
  events: EventRow[]
  moneyFlow: MonthPoint[]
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

export default function DashboardView({
  businessName, revenueMonth, revenueDelta, activeClients, openProjects, inProgressProjects, tasksDueToday, priorities, events, moneyFlow,
}: DashboardViewProps) {
  const { t, locale } = useT()
  const intlLocale = locale === 'ar' ? 'ar' : 'en-US'

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat(intlLocale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v)

  function timeAgo(iso: string) {
    const d = new Date(iso)
    const diff = Date.now() - d.getTime()
    const m = Math.floor(diff / 60000), h = Math.floor(diff / 3600000), days = Math.floor(diff / 86400000)
    if (m < 1) return locale === 'ar' ? 'الآن' : 'now'
    if (m < 60) return `${m}${locale === 'ar' ? 'د' : 'm'}`
    if (h < 24) return `${h}${locale === 'ar' ? 'س' : 'h'}`
    if (days < 7) return `${days}${locale === 'ar' ? 'ي' : 'd'}`
    return d.toLocaleDateString(intlLocale, { month: 'short', day: 'numeric' })
  }
  function dueLabel(value: string | null) {
    if (!value) return locale === 'ar' ? 'بدون تاريخ' : 'No due date'
    return new Date(value).toLocaleDateString(intlLocale, { month: 'short', day: 'numeric' })
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? t('dash.morning') : hour < 18 ? t('dash.afternoon') : t('dash.evening')
  const dateLabel = new Date().toLocaleDateString(intlLocale, { weekday: 'long', month: 'long', day: 'numeric' })

  const summary =
    tasksDueToday === 0 && inProgressProjects === 0
      ? t('dash.caught')
      : t('dash.summary').replace('{t}', String(tasksDueToday)).replace('{p}', String(inProgressProjects))

  const revenueDeltaLabel =
    revenueDelta === null ? t('dash.firstMonth') : `${revenueDelta >= 0 ? '+' : ''}${revenueDelta}% ${t('dash.vsLast')}`

  return (
    <div className="space-y-7">
      {/* Welcome Hero */}
      <div className="animate-slide-up relative overflow-hidden rounded-card border border-line bg-surface p-6 lg:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(0,180,255,0.5), rgba(123,47,255,0.45), rgba(46,230,168,0.4), transparent)' }} />
        {/* Ambient color wash */}
        <div className="animate-aurora pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full opacity-[0.10] blur-[90px]" style={{ background: 'radial-gradient(circle, #00B4FF 0%, #7B2FFF 60%, transparent 75%)' }} />
        <div className="animate-aurora-alt pointer-events-none absolute -left-20 -bottom-36 h-64 w-64 rounded-full opacity-[0.07] blur-[80px]" style={{ background: 'radial-gradient(circle, #2EE6A8 0%, transparent 70%)' }} />
        <div className="relative">
          <p className="text-sm text-white/45">{dateLabel}</p>
          <h2 className="mt-1.5 font-syne text-2xl font-bold tracking-tight text-white lg:text-[28px]">
            {greeting}, {businessName}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-white/55">{summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/tasks"
              className="press-scale inline-flex items-center gap-2 rounded-control border border-black/10 bg-primary px-4 py-2.5 text-sm font-medium text-[#fff] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#33C2FF] hover:shadow-glow-primary"
            >
              {t('dash.viewToday')}
              <ArrowRight size={15} className="rtl:rotate-180" />
            </Link>
            <Link
              href="/dashboard/tasks"
              className="press-scale inline-flex items-center gap-2 rounded-control border border-line bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-white/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:text-white"
            >
              <Plus size={15} />
              {t('dash.newTask')}
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="animate-slide-up delay-100">
          <StatCard
            label={t('dash.kpi.revenue')}
            value={formatCurrency(revenueMonth)}
            icon={<DollarSign size={15} />}
            accent="#7B2FFF"
            delta={revenueDeltaLabel}
            deltaTone={revenueDelta === null ? 'neutral' : revenueDelta >= 0 ? 'up' : 'down'}
          />
        </div>
        <div className="animate-slide-up delay-200">
          <StatCard
            label={t('dash.kpi.clients')}
            value={activeClients}
            icon={<Users size={15} />}
            accent="#00B4FF"
            delta={activeClients === 1 ? '1 relationship' : `${activeClients} relationships`}
            deltaTone="neutral"
          />
        </div>
        <div className="animate-slide-up delay-300">
          <StatCard
            label={t('dash.kpi.projects')}
            value={openProjects}
            icon={<FolderKanban size={15} />}
            accent="#2EE6A8"
            delta={`${inProgressProjects} in progress`}
            deltaTone="neutral"
          />
        </div>
        <div className="animate-slide-up delay-400">
          <StatCard
            label={t('dash.kpi.tasksDue')}
            value={tasksDueToday}
            icon={<ListChecks size={15} />}
            accent="#FFB454"
            delta={tasksDueToday === 0 ? t('dash.caught') : `${tasksDueToday} need${tasksDueToday === 1 ? 's' : ''} attention`}
            deltaTone={tasksDueToday === 0 ? 'up' : 'neutral'}
          />
        </div>
      </div>

      {/* Money flow — last 6 months */}
      {hasMoneyFlow(moneyFlow) && (
        <div className="animate-slide-up delay-300">
          <MoneyFlowChart data={moneyFlow} />
        </div>
      )}

      {/* Activity + Priorities */}
      <div className="animate-slide-up delay-300 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-syne text-section-title text-white">{t('dash.recent')}</h2>
            <Activity size={16} className="text-white/30" />
          </div>
          {events.length === 0 ? (
            <EmptyState icon={<Activity size={20} />} title={t('dash.noActivity.title')} description={t('dash.noActivity.desc')} />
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

        <Card>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-syne text-section-title text-white">{t('dash.priorities')}</h2>
            <Link href="/dashboard/tasks" className="text-xs text-primary hover:underline">{t('common.viewAll')}</Link>
          </div>
          {priorities.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 size={20} />}
              title={t('dash.caught.title')}
              description={t('dash.caught.desc')}
              action={
                <Link href="/dashboard/tasks" className="inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2 text-sm font-medium text-[#fff] transition-colors hover:bg-[#33C2FF]">
                  <Plus size={15} />
                  {t('dash.newTask')}
                </Link>
              }
            />
          ) : (
            <div className="space-y-2">
              {priorities.map((task) => (
                <div
                  key={task.id}
                  className="group relative flex items-center gap-3 overflow-hidden rounded-control border border-line bg-white/[0.02] px-4 py-3 transition-all duration-200 hover:border-line-strong hover:bg-white/[0.04]"
                >
                  <span
                    className="absolute inset-y-0 left-0 w-[2.5px] opacity-70 transition-opacity duration-200 group-hover:opacity-100 rtl:left-auto rtl:right-0"
                    style={{ background: priorityDot(task.priority) }}
                  />
                  <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: priorityDot(task.priority), boxShadow: `0 0 8px ${priorityDot(task.priority)}55` }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">{task.title}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-white/40">
                      {task.projectName && <span className="truncate">{task.projectName}</span>}
                      <span className="inline-flex items-center gap-1"><Calendar size={11} />{dueLabel(task.due_date)}</span>
                    </p>
                  </div>
                  <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

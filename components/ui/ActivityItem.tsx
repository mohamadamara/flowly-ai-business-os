'use client'

import {
  UserPlus,
  FolderPlus,
  CheckCircle2,
  Receipt,
  Upload,
  Circle,
  ArrowDownCircle,
  type LucideIcon,
} from 'lucide-react'
import { useT } from '@/lib/i18n'

// ── Unified activity event types ──
// These are the canonical events the activity system records.
export type ActivityType =
  | 'client_added'
  | 'project_created'
  | 'task_completed'
  | 'invoice_paid'
  | 'document_uploaded'
  | 'expense_added'

type ActivityConfig = { icon: LucideIcon; color: string; verb: string }

export const ACTIVITY_CONFIG: Record<ActivityType, ActivityConfig> = {
  client_added: { icon: UserPlus, color: '#C15F2B', verb: 'Client added' },
  project_created: { icon: FolderPlus, color: '#8A4620', verb: 'Project created' },
  task_completed: { icon: CheckCircle2, color: '#22C55E', verb: 'Task completed' },
  invoice_paid: { icon: Receipt, color: '#22C55E', verb: 'Invoice paid' },
  document_uploaded: { icon: Upload, color: '#F59E0B', verb: 'Document uploaded' },
  expense_added: { icon: ArrowDownCircle, color: '#FF5C8A', verb: 'Expense added' },
}

interface ActivityItemProps {
  type: ActivityType
  /** main line, e.g. "Acme Studio" or "Invoice #1042" */
  title: string
  /** relative or absolute time label */
  time: string
  /** optional secondary line */
  meta?: string
  /** hide the connecting timeline line (e.g. last item) */
  isLast?: boolean
}

export default function ActivityItem({ type, title, time, meta, isLast }: ActivityItemProps) {
  const { t } = useT()
  const config = ACTIVITY_CONFIG[type] ?? { icon: Circle, color: 'rgba(255,255,255,0.4)', verb: 'Activity' }
  const Icon = config.icon
  const verb = ACTIVITY_CONFIG[type] ? t(`activity.${type}`) : config.verb

  return (
    <div className="relative flex gap-3 pb-5 last:pb-0">
      {/* Timeline connector */}
      {!isLast && <span className="absolute left-[15px] top-8 bottom-0 w-px bg-line" aria-hidden />}

      <span
        className="relative z-10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full"
        style={{ background: `${config.color}1A`, color: config.color }}
      >
        <Icon size={15} />
      </span>

      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm text-white/80">
          <span className="text-white/50">{verb}:</span> <span className="font-medium text-white">{title}</span>
        </p>
        {meta && <p className="mt-0.5 truncate text-xs text-white/40">{meta}</p>}
      </div>

      <span className="flex-shrink-0 text-xs text-white/30">{time}</span>
    </div>
  )
}

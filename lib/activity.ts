import type { SupabaseClient } from '@supabase/supabase-js'

// ═══════════════════════════════════════════════
// Activity event architecture
// ───────────────────────────────────────────────
// A single, append-only stream of meaningful actions.
// Any create/complete/pay/upload action should call
// logActivity(...) so it surfaces on the dashboard and
// (later) on client/project profiles.
// ═══════════════════════════════════════════════

export type ActivityType =
  | 'client_added'
  | 'project_created'
  | 'task_completed'
  | 'invoice_paid'
  | 'document_uploaded'
  | 'expense_added'

export type ActivityEntity = 'client' | 'project' | 'task' | 'invoice' | 'document' | 'expense'

export interface ActivityEvent {
  id: string
  business_id: string
  type: ActivityType
  title: string
  meta: string | null
  entity: ActivityEntity | null
  entity_id: string | null
  created_at: string
}

export interface LogActivityInput {
  type: ActivityType
  title: string
  meta?: string | null
  entity?: ActivityEntity | null
  entityId?: string | null
}

/**
 * Record an activity event. Safe to fire-and-forget — failures are
 * swallowed so logging can never break the primary action.
 *
 * Usage (e.g. after creating a client):
 *   await logActivity(supabase, business.id, {
 *     type: 'client_added', title: client.name, entity: 'client', entityId: client.id,
 *   })
 */
export async function logActivity(
  supabase: SupabaseClient,
  businessId: string,
  input: LogActivityInput
): Promise<void> {
  try {
    await supabase.from('activity_events').insert({
      business_id: businessId,
      type: input.type,
      title: input.title,
      meta: input.meta ?? null,
      entity: input.entity ?? null,
      entity_id: input.entityId ?? null,
    })
  } catch {
    // Non-critical: never let activity logging interrupt the main flow.
  }
}

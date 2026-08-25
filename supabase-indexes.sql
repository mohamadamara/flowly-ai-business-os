-- ============================================================================
-- Flowly — Phase 3 scaling indexes (idempotent; safe to re-run)
-- ============================================================================
-- These match the ACTUAL query patterns in the dashboard: every list query
-- filters by business_id and orders by a date/status column, and the customer
-- detail panel + relationships filter by customer_id. Composite indexes put the
-- leading business_id first, so they also cover plain `business_id` filters.
--
-- Run this once in the Supabase SQL editor. It creates nothing that changes
-- behavior — only makes existing (and future paginated) queries fast at scale.
-- `IF NOT EXISTS` makes it safe to run repeatedly.
-- ============================================================================

-- Customers: list (business_id + created_at), tag filter, growth lapsed (last_visit)
create index if not exists idx_customers_biz_created   on public.customers (business_id, created_at desc);
create index if not exists idx_customers_biz_tag        on public.customers (business_id, tag);
create index if not exists idx_customers_biz_lastvisit  on public.customers (business_id, last_visit);

-- Tasks: list, status filter, due-date ordering
create index if not exists idx_tasks_biz_created        on public.tasks (business_id, created_at desc);
create index if not exists idx_tasks_biz_status         on public.tasks (business_id, status);
create index if not exists idx_tasks_biz_due            on public.tasks (business_id, due_date);
create index if not exists idx_tasks_project            on public.tasks (project_id);

-- Projects: list, status filter, customer relationship
create index if not exists idx_projects_biz_created     on public.projects (business_id, created_at desc);
create index if not exists idx_projects_biz_status      on public.projects (business_id, status);
create index if not exists idx_projects_customer        on public.projects (customer_id);

-- Invoices: list, status filter, revenue-by-date, customer relationship
create index if not exists idx_invoices_biz_created     on public.invoices (business_id, created_at desc);
create index if not exists idx_invoices_biz_status      on public.invoices (business_id, status);
create index if not exists idx_invoices_customer        on public.invoices (customer_id);

-- Documents: list + customer relationship
create index if not exists idx_documents_biz_created    on public.documents (business_id, created_at desc);
create index if not exists idx_documents_customer       on public.documents (customer_id);

-- Bookings: schedule ordering, status filter, customer relationship
create index if not exists idx_bookings_biz_scheduled   on public.bookings (business_id, scheduled_at);
create index if not exists idx_bookings_biz_status      on public.bookings (business_id, status);
create index if not exists idx_bookings_customer        on public.bookings (customer_id);

-- Expenses: money-out by date
create index if not exists idx_expenses_biz_spent       on public.expenses (business_id, spent_at desc);

-- Messages / inbox: conversation grouping + ordering
create index if not exists idx_messages_biz_created     on public.messages (business_id, created_at);
create index if not exists idx_messages_biz_phone       on public.messages (business_id, customer_phone);

-- Activity feed
create index if not exists idx_activity_biz_created     on public.activity_events (business_id, created_at desc);

-- Services (booking form lookup)
create index if not exists idx_services_biz             on public.services (business_id);

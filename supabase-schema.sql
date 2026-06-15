-- ═══════════════════════════════════════════════
-- FLOWLY — Complete Database Schema
-- Run this in your Supabase SQL editor
-- ═══════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────
-- 1. BUSINESSES
-- One row per business owner account
-- ─────────────────────────────────────────────
create table businesses (
  id                uuid primary key default uuid_generate_v4(),
  owner_id          uuid references auth.users(id) on delete cascade not null,
  name              text not null,
  phone             text,
  whatsapp_number   text,
  email             text,
  address           text,
  category          text,             -- salon, plumber, tutor, freelancer, etc.
  ai_tone           text default 'friendly',  -- friendly, professional, casual
  ai_persona        text,             -- custom AI name e.g. "Sarah from FlowCuts"
  plan              text default 'free',       -- free, starter, pro, team
  stripe_customer_id text,
  stripe_subscription_id text,
  is_active         boolean default true,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

-- ─────────────────────────────────────────────
-- 2. SERVICES
-- What the business offers and at what price
-- ─────────────────────────────────────────────
create table services (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  name            text not null,
  description     text,
  price           numeric(10,2) not null default 0,
  duration_min    integer default 60,
  is_active       boolean default true,
  created_at      timestamptz default now()
);

-- ─────────────────────────────────────────────
-- 3. CUSTOMERS
-- Every person who contacted the business
-- ─────────────────────────────────────────────
create table customers (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  name            text not null,
  phone           text,
  email           text,
  notes           text,
  tag             text default 'new',   -- new, regular, vip, lapsed, at-risk
  total_spent     numeric(10,2) default 0,
  visit_count     integer default 0,
  last_visit      timestamptz,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ─────────────────────────────────────────────
-- 4. BOOKINGS
-- All appointments — manual and AI-created
-- ─────────────────────────────────────────────
create table bookings (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  customer_id     uuid references customers(id) on delete set null,
  service_id      uuid references services(id) on delete set null,
  service_name    text,               -- snapshot of service name
  price           numeric(10,2),      -- snapshot of price at booking time
  scheduled_at    timestamptz not null,
  duration_min    integer default 60,
  status          text default 'confirmed',  -- confirmed, completed, cancelled, no-show
  notes           text,
  ai_created      boolean default false,     -- was this booked by the AI?
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ─────────────────────────────────────────────
-- 5. INVOICES
-- Every invoice with payment tracking
-- ─────────────────────────────────────────────
create table invoices (
  id                uuid primary key default uuid_generate_v4(),
  business_id       uuid references businesses(id) on delete cascade not null,
  customer_id       uuid references customers(id) on delete set null,
  booking_id        uuid references bookings(id) on delete set null,
  invoice_number    text,             -- e.g. "INV-0042"
  items             jsonb default '[]',   -- [{name, qty, price}]
  subtotal          numeric(10,2) default 0,
  amount            numeric(10,2) not null default 0,
  status            text default 'draft',  -- draft, sent, paid, overdue, cancelled
  due_date          timestamptz,
  paid_at           timestamptz,
  stripe_payment_link text,
  stripe_payment_intent_id text,
  reminder_count    integer default 0,
  notes             text,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

-- ─────────────────────────────────────────────
-- 6. MESSAGES
-- Full conversation history per customer
-- ─────────────────────────────────────────────
create table messages (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  customer_id     uuid references customers(id) on delete set null,
  customer_phone  text,               -- raw phone for unmatched contacts
  body            text not null,
  direction       text not null,      -- inbound | outbound
  channel         text default 'whatsapp',  -- whatsapp | sms | web
  ai_handled      boolean default false,
  ai_action       text,               -- 'booked', 'replied', 'escalated', null
  twilio_sid      text,               -- Twilio message SID for tracking
  read_at         timestamptz,
  created_at      timestamptz default now()
);

-- ─────────────────────────────────────────────
-- 7. PROJECTS
-- A unit of work, optionally tied to a client
-- ─────────────────────────────────────────────
create table projects (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  customer_id     uuid references customers(id) on delete set null,
  name            text not null,
  description     text,
  status          text default 'planned',    -- planned, in_progress, review, completed
  priority        text default 'medium',     -- low, medium, high
  deadline        timestamptz,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ─────────────────────────────────────────────
-- 8. TASKS
-- Individual to-dos, optionally tied to a project
-- ─────────────────────────────────────────────
create table tasks (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  project_id      uuid references projects(id) on delete set null,
  title           text not null,
  description     text,
  status          text default 'todo',       -- todo, in_progress, done
  priority        text default 'medium',     -- low, medium, high
  due_date        timestamptz,
  assigned_user   uuid references auth.users(id) on delete set null,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ─────────────────────────────────────────────
-- 9. DOCUMENTS
-- File metadata. Files live in Supabase Storage
-- (bucket: documents). Optionally tied to a
-- client and/or a project.
-- ─────────────────────────────────────────────
create table documents (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  customer_id     uuid references customers(id) on delete set null,
  project_id      uuid references projects(id) on delete set null,
  name            text not null,
  file_path       text not null,             -- path inside the documents bucket
  file_type       text,                      -- mime type
  size_bytes      bigint,
  created_at      timestamptz default now()
);

-- ─────────────────────────────────────────────
-- 10. ACTIVITY EVENTS
-- A unified, append-only timeline of important
-- actions across the whole business. Powers the
-- dashboard feed and (later) entity profiles.
-- ─────────────────────────────────────────────
create table activity_events (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  type            text not null,   -- client_added, project_created, task_completed, invoice_paid, document_uploaded
  title           text not null,   -- main subject, e.g. "Acme Studio" or "INV-1042"
  meta            text,            -- optional secondary line
  entity          text,            -- client | project | task | invoice | document
  entity_id       uuid,            -- id of the related record (entity table varies, so no FK)
  created_at      timestamptz default now()
);

-- ═══════════════════════════════════════════════
-- INDEXES — for fast queries
-- ═══════════════════════════════════════════════
create index idx_businesses_owner on businesses(owner_id);
create index idx_services_business on services(business_id);
create index idx_customers_business on customers(business_id);
create index idx_customers_phone on customers(phone);
create index idx_bookings_business on bookings(business_id);
create index idx_bookings_scheduled on bookings(scheduled_at);
create index idx_invoices_business on invoices(business_id);
create index idx_invoices_status on invoices(status);
create index idx_messages_business on messages(business_id);
create index idx_messages_customer on messages(customer_id);
create index idx_messages_phone on messages(customer_phone);
create index idx_projects_business on projects(business_id);
create index idx_projects_customer on projects(customer_id);
create index idx_projects_status on projects(status);
create index idx_tasks_business on tasks(business_id);
create index idx_tasks_project on tasks(project_id);
create index idx_tasks_status on tasks(status);
create index idx_documents_business on documents(business_id);
create index idx_documents_customer on documents(customer_id);
create index idx_documents_project on documents(project_id);
create index idx_activity_business on activity_events(business_id);
create index idx_activity_created on activity_events(created_at);

-- ═══════════════════════════════════════════════
-- ROW LEVEL SECURITY — owners only see their data
-- ═══════════════════════════════════════════════
alter table businesses enable row level security;
alter table services enable row level security;
alter table customers enable row level security;
alter table bookings enable row level security;
alter table invoices enable row level security;
alter table messages enable row level security;
alter table projects enable row level security;
alter table tasks enable row level security;
alter table documents enable row level security;
alter table activity_events enable row level security;

-- Businesses: owner sees only their business
create policy "owner_access_businesses" on businesses
  for all using (owner_id = auth.uid());

-- All other tables: user sees records from their business
create policy "owner_access_services" on services
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

create policy "owner_access_customers" on customers
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

create policy "owner_access_bookings" on bookings
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

create policy "owner_access_invoices" on invoices
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

create policy "owner_access_messages" on messages
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

create policy "owner_access_projects" on projects
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

create policy "owner_access_tasks" on tasks
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

create policy "owner_access_documents" on documents
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

create policy "owner_access_activity" on activity_events
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

-- ═══════════════════════════════════════════════
-- UPDATED_AT trigger — auto-update timestamps
-- ═══════════════════════════════════════════════
create or replace function handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at_businesses before update on businesses
  for each row execute function handle_updated_at();
create trigger set_updated_at_customers before update on customers
  for each row execute function handle_updated_at();
create trigger set_updated_at_bookings before update on bookings
  for each row execute function handle_updated_at();
create trigger set_updated_at_invoices before update on invoices
  for each row execute function handle_updated_at();
create trigger set_updated_at_projects before update on projects
  for each row execute function handle_updated_at();
create trigger set_updated_at_tasks before update on tasks
  for each row execute function handle_updated_at();

-- ═══════════════════════════════════════════════
-- STORAGE — documents bucket
-- Files are stored under a per-business folder:
--   documents/<business_id>/<filename>
-- so owners can only touch their own files.
-- ═══════════════════════════════════════════════
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy "owner_read_documents" on storage.objects
  for select using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] in (select id::text from businesses where owner_id = auth.uid())
  );

create policy "owner_insert_documents" on storage.objects
  for insert with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] in (select id::text from businesses where owner_id = auth.uid())
  );

create policy "owner_delete_documents" on storage.objects
  for delete using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] in (select id::text from businesses where owner_id = auth.uid())
  );

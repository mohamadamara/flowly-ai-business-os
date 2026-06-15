-- ════════════════════════════════════════════════════════════
-- FLOWLY — Migration for existing databases
-- ────────────────────────────────────────────────────────────
-- Run this in the Supabase SQL editor. It ONLY adds the new
-- objects introduced after the original schema:
--   • projects        table
--   • tasks           table
--   • documents       table
--   • activity_events table
--   • the `documents` storage bucket + its policies
--
-- It is idempotent — safe to run more than once. It uses
-- IF NOT EXISTS / ON CONFLICT / DROP ... IF EXISTS so it will
-- not error on objects that already exist.
-- ════════════════════════════════════════════════════════════

-- Ensure the shared updated_at helper exists (it already does in the base schema)
create or replace function handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ─────────────────────────────────────────────
-- PROJECTS
-- ─────────────────────────────────────────────
create table if not exists projects (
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

create index if not exists idx_projects_business on projects(business_id);
create index if not exists idx_projects_customer on projects(customer_id);
create index if not exists idx_projects_status on projects(status);

alter table projects enable row level security;

drop policy if exists "owner_access_projects" on projects;
create policy "owner_access_projects" on projects
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

drop trigger if exists set_updated_at_projects on projects;
create trigger set_updated_at_projects before update on projects
  for each row execute function handle_updated_at();

-- ─────────────────────────────────────────────
-- TASKS
-- ─────────────────────────────────────────────
create table if not exists tasks (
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

create index if not exists idx_tasks_business on tasks(business_id);
create index if not exists idx_tasks_project on tasks(project_id);
create index if not exists idx_tasks_status on tasks(status);

alter table tasks enable row level security;

drop policy if exists "owner_access_tasks" on tasks;
create policy "owner_access_tasks" on tasks
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

drop trigger if exists set_updated_at_tasks on tasks;
create trigger set_updated_at_tasks before update on tasks
  for each row execute function handle_updated_at();

-- ─────────────────────────────────────────────
-- DOCUMENTS  (metadata; files live in storage)
-- ─────────────────────────────────────────────
create table if not exists documents (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  customer_id     uuid references customers(id) on delete set null,
  project_id      uuid references projects(id) on delete set null,
  name            text not null,
  file_path       text not null,
  file_type       text,
  size_bytes      bigint,
  created_at      timestamptz default now()
);

create index if not exists idx_documents_business on documents(business_id);
create index if not exists idx_documents_customer on documents(customer_id);
create index if not exists idx_documents_project on documents(project_id);

alter table documents enable row level security;

drop policy if exists "owner_access_documents" on documents;
create policy "owner_access_documents" on documents
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

-- ─────────────────────────────────────────────
-- ACTIVITY EVENTS  (dashboard timeline feed)
-- ─────────────────────────────────────────────
create table if not exists activity_events (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  type            text not null,   -- client_added, project_created, task_completed, invoice_paid, document_uploaded
  title           text not null,
  meta            text,
  entity          text,            -- client | project | task | invoice | document
  entity_id       uuid,
  created_at      timestamptz default now()
);

create index if not exists idx_activity_business on activity_events(business_id);
create index if not exists idx_activity_created on activity_events(created_at);

alter table activity_events enable row level security;

drop policy if exists "owner_access_activity" on activity_events;
create policy "owner_access_activity" on activity_events
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

-- ─────────────────────────────────────────────
-- STORAGE — documents bucket
-- Files are stored under documents/<business_id>/<filename>
-- so owners can only touch their own files.
-- ─────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

drop policy if exists "owner_read_documents" on storage.objects;
create policy "owner_read_documents" on storage.objects
  for select using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] in (select id::text from businesses where owner_id = auth.uid())
  );

drop policy if exists "owner_insert_documents" on storage.objects;
create policy "owner_insert_documents" on storage.objects
  for insert with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] in (select id::text from businesses where owner_id = auth.uid())
  );

drop policy if exists "owner_delete_documents" on storage.objects;
create policy "owner_delete_documents" on storage.objects
  for delete using (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] in (select id::text from businesses where owner_id = auth.uid())
  );

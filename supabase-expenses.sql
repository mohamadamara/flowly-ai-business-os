-- ═══════════════════════════════════════════════
-- FLOWLY — EXPENSES (money out)
-- Run this in Supabase → SQL Editor.
-- Safe to run more than once.
-- Powers the Revenue page: money in comes from paid
-- invoices, money out comes from this table.
-- ═══════════════════════════════════════════════

create table if not exists expenses (
  id              uuid primary key default uuid_generate_v4(),
  business_id     uuid references businesses(id) on delete cascade not null,
  name            text not null,             -- what the money was spent on
  category        text default 'other',      -- rent, supplies, software, marketing, salary, other
  amount          numeric not null check (amount >= 0),
  spent_at        timestamptz default now(), -- when the money went out
  notes           text,
  created_at      timestamptz default now()
);

create index if not exists idx_expenses_business on expenses(business_id, spent_at desc);

alter table expenses enable row level security;

drop policy if exists "owner_access_expenses" on expenses;
create policy "owner_access_expenses" on expenses
  for all using (business_id in (select id from businesses where owner_id = auth.uid()));

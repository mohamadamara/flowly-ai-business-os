# 🌊 Flowly — The AI Operating System for Small Businesses

> Run your whole business from one place — clients, projects, tasks, documents, and revenue.

Flowly is a calm, focused command center for small businesses, freelancers, agencies, and consultants. Instead of juggling a CRM, a project tool, a file drive, and an invoicing app, owners manage everything in one workspace and always know what to focus on next.

---

## What Flowly Does

- **Dashboard** — a live overview: revenue, active clients, open projects, tasks due today, and a recent‑activity timeline.
- **Clients** — a lightweight CRM: contact info, notes, tags, and a side panel showing each client's projects, documents, and invoices.
- **Projects** — a Linear‑style Kanban board (Planned → In Progress → Review → Completed) with drag‑and‑drop, priority, deadlines, and client linking.
- **Tasks** — fast task management with Today / Upcoming / Completed views and one‑click completion.
- **Documents** — a document center with drag‑and‑drop upload (contracts, proposals, invoices, notes) backed by Supabase Storage.
- **Invoices** — Stripe‑style tracking with Paid / Pending / Overdue / Total tiles and a clean invoice table.
- **Activity timeline** — every important action (client added, project created, task completed, invoice paid, document uploaded) is recorded and surfaced on the dashboard.

### Experience
- **Dark & light mode** with a toggle (remembered per device).
- **English & Arabic** with a language switcher and full **right‑to‑left (RTL)** layout.
- A cohesive design system (Syne for headings, Inter for body) inspired by Linear, Notion, and Stripe.

> **Note:** Messaging (WhatsApp / SMS via Twilio), AI features (auto‑replies, re‑engagement, promos), and Bookings are **not part of the current MVP**. Their code still lives in the repo but is unlinked from the app and may return in a future version.

---

## Tech Stack

| What | Technology |
|------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS (CSS‑variable theming) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| File storage | Supabase Storage |
| Payments | PayPal (subscriptions) |
| Deployment | Vercel |
| Deferred (future) | Twilio (WhatsApp/SMS), Anthropic Claude (AI) |

---

## Run Locally — Step by Step

### 1. Install Node.js
Install the LTS version from https://nodejs.org and restart your terminal.

### 2. Install packages
```bash
npm install
```

### 3. Create your environment file
At the project root, create `.env.local` and copy the values from `.env.local.example`, filling in your own keys (see [Environment Variables](#environment-variables)).

### 4. Set up the Supabase database
Open your Supabase project → **SQL Editor**, then:

- **Fresh database:** run all of `supabase-schema.sql`.
- **Existing database (already had the original schema):** run `supabase-migration.sql` instead — it only adds the new objects (`projects`, `tasks`, `documents`, `activity_events`, and the `documents` storage bucket) and is safe to run more than once.

> ⚠️ **Billing columns:** the PayPal webhook expects `paypal_subscription_id` and `paypal_payer_id` on the `businesses` table. If your database still has the old Stripe columns, run:
> ```sql
> alter table businesses
>   drop column if exists stripe_customer_id,
>   drop column if exists stripe_subscription_id,
>   add column if not exists paypal_subscription_id text,
>   add column if not exists paypal_payer_id text;
> ```

### 5. Auth setting for local testing
In Supabase → **Authentication → Sign In / Providers → Email**, turn **"Confirm email" OFF** while developing. This lets signup create a session immediately (so onboarding can save your workspace) and avoids the built‑in email rate limit. Turn it back on for production.

### 6. Start the app
```bash
npm run dev
```
Open http://localhost:3000

---

## Environment Variables

Use `.env.local.example` as your template.

### Supabase
- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public anon key (browser)
- `SUPABASE_SERVICE_ROLE_KEY` — secret server key (never expose)

### PayPal
- `NEXT_PUBLIC_PAYPAL_CLIENT_ID` — public PayPal client ID
- `PAYPAL_CLIENT_SECRET` — private PayPal secret
- `PAYPAL_MODE` — `sandbox` for testing, `live` for production
- `PAYPAL_PLAN_STARTER` / `PAYPAL_PLAN_PRO` / `PAYPAL_PLAN_TEAM` — subscription plan IDs

### App
- `NEXT_PUBLIC_APP_URL` — full app URL (local: `http://localhost:3000`, prod: your Vercel URL). Used for PayPal redirect URLs.

### Deferred (only needed when messaging/AI return)
- `ANTHROPIC_API_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_NUMBER`

---

## Project Structure

```text
app/
├─ (auth)/                 login, signup, shared auth layout
├─ api/
│  ├─ auth/signout
│  ├─ paypal/              subscribe, webhook
│  └─ ai/ · messages/ · webhook/   (deferred: messaging/AI)
├─ dashboard/
│  ├─ page.tsx + DashboardView.tsx  (overview)
│  ├─ customers/           Clients
│  ├─ projects/            Kanban board
│  ├─ tasks/
│  ├─ documents/
│  ├─ invoices/
│  ├─ settings/            Workspace · Billing · Security
│  ├─ inbox/ · bookings/ · growth/   (deferred)
│  └─ layout.tsx           auth guard + app shell
├─ onboarding/             workspace setup wizard
├─ page.tsx                marketing landing page
├─ layout.tsx              fonts + theme/lang bootstrap
└─ globals.css             design tokens + themes

components/
├─ shell/                  Sidebar, TopBar, DashboardShell, Theme/Language toggles
├─ ui/                     Button, Card, StatCard, Badge, DataTable, EmptyState,
│                          ActivityItem, Dropdown, Modal, SidePanel, Toast, Logo, …
└─ billing/                PayPalBilling

lib/
├─ supabase/               client + server (incl. service‑role)
├─ activity.ts             activity‑event logging
├─ i18n.tsx                EN/AR translations + RTL
├─ navigation.ts           nav items, "+ New" menu, route titles
├─ paypal.ts               subscription create/get/cancel
└─ ai.ts · twilio.ts       (deferred)

types/index.ts             shared TypeScript models
supabase-schema.sql        full schema (fresh setup)
supabase-migration.sql     additive migration (existing databases)
public/flowly-logo.svg     brand mark
```

---

## Database Overview

Core tables, all scoped per business via Row Level Security (`owner_id = auth.uid()`):

`businesses` · `customers` (clients) · `projects` · `tasks` · `documents` · `invoices` · `activity_events`

Plus the deferred‑feature tables `services`, `bookings`, and `messages`, and a private Supabase Storage bucket `documents` (files stored under `documents/<business_id>/…`).

---

## Deploy to Vercel

1. Push the project to GitHub.
2. Import the repo at https://vercel.com.
3. Add every variable from `.env.local` to **Project → Settings → Environment Variables**.
4. Deploy, then set `NEXT_PUBLIC_APP_URL` to your production URL and update the PayPal webhook URL to `https://yourdomain.com/api/paypal/webhook`.

---

## Quick Start Checklist

1. `npm install`
2. Create `.env.local` from `.env.local.example` and fill in keys
3. Run `supabase-schema.sql` (fresh) **or** `supabase-migration.sql` (existing)
4. Apply the PayPal billing columns (if upgrading from the old schema)
5. Turn off "Confirm email" in Supabase for local testing
6. `npm run dev` → http://localhost:3000

Flowly is ready to use.

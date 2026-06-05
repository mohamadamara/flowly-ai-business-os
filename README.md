# 🌊 Flowly — AI Employee for Small Business

> Reply to customers. Book appointments. Send invoices. Automatically.

Flowly is an AI-powered front desk for small businesses — salons, barbershops, plumbers, tutors, freelancers, and fitness studios. It automatically replies to customer messages on WhatsApp and SMS, books appointments, sends invoices, follows up on unpaid bills, and brings back lapsed customers. The business owner sets it up once and it runs 24/7.

---

## What Flowly Does

- **AI Inbox** — replies to every customer message instantly in the owner's voice
- **Auto Booking** — reads the calendar and confirms appointments automatically
- **Smart Invoices** — sends invoices after every job and follows up if unpaid
- **Customer CRM** — tracks every customer, their history, and their value
- **Growth Tools** — re-engages lapsed customers and asks for reviews automatically
- **Dashboard** — simple weekly summary of revenue, bookings, and alerts

---

## Tech Stack

| What | Technology |
|------|-----------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| AI | Claude Haiku (Anthropic) |
| Messaging | Twilio WhatsApp + SMS |
| Payments | PayPal (subscriptions + card payments) |
| Deployment | Vercel |

---

## How to Run Locally — Step by Step

### Step 1 — Install Node.js
If you don't have Node.js installed, go to https://nodejs.org and download the LTS version. Install it and restart your computer.

### Step 2 — Download the project
Download the project zip file and unzip it. Open the folder in VS Code.

### Step 3 — Open the terminal
In VS Code press Ctrl + ` (backtick key) to open the terminal at the bottom.

### Step 4 — Install packages
In the terminal type this and press Enter:

```bash
npm install
```

Wait until installation finishes.

### Step 5 — Create your environment file
At the project root, create a file called `.env.local`.

Then copy all variables from `.env.local.example` and fill in your real values.

### Step 6 — Set up Supabase database
Open Supabase, go to your project, then SQL Editor.

Run the SQL from `supabase-schema.sql`.

After that, run the PayPal migration SQL if needed:

```sql
alter table businesses
  drop column if exists stripe_customer_id,
  drop column if exists stripe_subscription_id,
  add column if not exists paypal_subscription_id text,
  add column if not exists paypal_payer_id text;
```

### Step 7 — Start the app
In terminal run:

```bash
npm run dev
```

Open your browser and go to:

```text
http://localhost:3000
```

---

## Environment Variables (Simple Guide)

Use `.env.local.example` as your template.  
Below is what each variable means.

### Supabase
1. `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL  
2. `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public key used in browser  
3. `SUPABASE_SERVICE_ROLE_KEY` — secret server key (never expose)

### Anthropic
4. `ANTHROPIC_API_KEY` — secret key for Claude AI

### PayPal
5. `NEXT_PUBLIC_PAYPAL_CLIENT_ID` — public PayPal client ID  
6. `PAYPAL_CLIENT_SECRET` — private PayPal secret  
7. `PAYPAL_MODE` — `sandbox` for testing, `live` for production  
8. `PAYPAL_PLAN_STARTER` — plan ID for Starter  
9. `PAYPAL_PLAN_PRO` — plan ID for Pro  
10. `PAYPAL_PLAN_TEAM` — plan ID for Team

### Twilio
11. `TWILIO_ACCOUNT_SID` — Twilio account SID  
12. `TWILIO_AUTH_TOKEN` — Twilio secret token  
13. `TWILIO_WHATSAPP_NUMBER` — WhatsApp sender number

### App URL
14. `NEXT_PUBLIC_APP_URL` — app URL (local or production)

---

## Supabase Setup (Numbered)

1. Create account at https://supabase.com  
2. Create a new project  
3. Go to **Settings → API** and copy URL + keys  
4. Put those keys in `.env.local`  
5. Go to **SQL Editor**  
6. Run `supabase-schema.sql`  
7. Run PayPal migration SQL (if not already applied)

---

## PayPal Setup (Numbered)

1. Go to https://developer.paypal.com  
2. Create a developer app  
3. Copy **Client ID** and **Secret** into `.env.local`  
4. Set `PAYPAL_MODE=sandbox` while testing  
5. Create 3 subscription plans:
   - Starter ($19/month)
   - Pro ($49/month)
   - Team ($99/month)
6. Copy each plan ID into:
   - `PAYPAL_PLAN_STARTER`
   - `PAYPAL_PLAN_PRO`
   - `PAYPAL_PLAN_TEAM`
7. Add webhook URL:
   - `https://yourdomain.com/api/paypal/webhook`
8. Enable webhook events:
   - `BILLING.SUBSCRIPTION.ACTIVATED`
   - `BILLING.SUBSCRIPTION.CANCELLED`
   - `BILLING.SUBSCRIPTION.EXPIRED`

---

## Twilio WhatsApp Setup (Numbered)

1. Create account at https://www.twilio.com  
2. Open Twilio Console and copy:
   - Account SID
   - Auth Token
3. Add them to `.env.local`  
4. Set your WhatsApp number in `TWILIO_WHATSAPP_NUMBER`  
5. In Twilio webhook settings, set incoming message webhook to:
   - `https://yourdomain.com/api/webhook/whatsapp`

For local testing, use a tunnel URL (for example ngrok) and set that webhook URL.

---

## Anthropic API Key Setup (Numbered)

1. Go to https://console.anthropic.com  
2. Create an API key  
3. Paste it into `.env.local` as `ANTHROPIC_API_KEY`  
4. Save the file

---

## Deploy to Vercel (Numbered)

1. Push your project to GitHub  
2. Go to https://vercel.com and import the repo  
3. Add all `.env.local` variables into Vercel Environment Variables  
4. Deploy  
5. After deploy, update:
   - `NEXT_PUBLIC_APP_URL` to your production URL
   - PayPal webhook URL to production
   - Twilio webhook URL to production

---

## Project Folder Structure

```text
flowly/
├─ app/
│  ├─ (auth)/
│  ├─ api/
│  │  ├─ paypal/
│  │  └─ webhook/
│  ├─ dashboard/
│  ├─ globals.css
│  ├─ layout.tsx
│  └─ page.tsx
├─ components/
│  └─ billing/
├─ lib/
│  ├─ ai.ts
│  ├─ paypal.ts
│  ├─ twilio.ts
│  └─ supabase/
├─ types/
├─ public/
├─ styles/
├─ supabase-schema.sql
├─ .env.local.example
├─ .gitignore
├─ package.json
└─ README.md
```

---

## Quick Start Checklist

1. Install Node.js  
2. Run `npm install`  
3. Create `.env.local` from `.env.local.example`  
4. Fill all required keys  
5. Run Supabase SQL  
6. Configure PayPal plans + webhook  
7. Configure Twilio webhook  
8. Run `npm run dev`  
9. Open `http://localhost:3000`

Flowly is ready to use.

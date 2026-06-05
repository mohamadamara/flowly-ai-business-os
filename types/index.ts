// ═══════════════════════════════════════════════
// FLOWLY — TypeScript Types
// ═══════════════════════════════════════════════

export type BusinessPlan = 'free' | 'starter' | 'pro' | 'team'
export type BusinessCategory = 'salon' | 'barbershop' | 'plumber' | 'electrician' | 'tutor' | 'coach' | 'fitness' | 'food' | 'freelancer' | 'other'
export type AiTone = 'friendly' | 'professional' | 'casual'

export type BookingStatus = 'confirmed' | 'completed' | 'cancelled' | 'no-show'
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled'
export type CustomerTag = 'new' | 'regular' | 'vip' | 'lapsed' | 'at-risk'
export type MessageDirection = 'inbound' | 'outbound'
export type MessageChannel = 'whatsapp' | 'sms' | 'web'

// ─────────────────────────────────────────────
export interface Business {
  id: string
  owner_id: string
  name: string
  phone: string | null
  whatsapp_number: string | null
  email: string | null
  address: string | null
  category: BusinessCategory | null
  ai_tone: AiTone
  ai_persona: string | null
  plan: BusinessPlan
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

// ─────────────────────────────────────────────
export interface Service {
  id: string
  business_id: string
  name: string
  description: string | null
  price: number
  duration_min: number
  is_active: boolean
  created_at: string
}

// ─────────────────────────────────────────────
export interface Customer {
  id: string
  business_id: string
  name: string
  phone: string | null
  email: string | null
  notes: string | null
  tag: CustomerTag
  total_spent: number
  visit_count: number
  last_visit: string | null
  created_at: string
  updated_at: string
}

// ─────────────────────────────────────────────
export interface Booking {
  id: string
  business_id: string
  customer_id: string | null
  service_id: string | null
  service_name: string | null
  price: number | null
  scheduled_at: string
  duration_min: number
  status: BookingStatus
  notes: string | null
  ai_created: boolean
  created_at: string
  updated_at: string
  // joined
  customer?: Customer
  service?: Service
}

// ─────────────────────────────────────────────
export interface InvoiceItem {
  name: string
  qty: number
  price: number
}

export interface Invoice {
  id: string
  business_id: string
  customer_id: string | null
  booking_id: string | null
  invoice_number: string | null
  items: InvoiceItem[]
  subtotal: number
  amount: number
  status: InvoiceStatus
  due_date: string | null
  paid_at: string | null
  stripe_payment_link: string | null
  stripe_payment_intent_id: string | null
  reminder_count: number
  notes: string | null
  created_at: string
  updated_at: string
  // joined
  customer?: Customer
}

// ─────────────────────────────────────────────
export interface Message {
  id: string
  business_id: string
  customer_id: string | null
  customer_phone: string | null
  body: string
  direction: MessageDirection
  channel: MessageChannel
  ai_handled: boolean
  ai_action: string | null
  twilio_sid: string | null
  read_at: string | null
  created_at: string
  // joined
  customer?: Customer
}

// ─────────────────────────────────────────────
// Dashboard stats
// ─────────────────────────────────────────────
export interface DashboardStats {
  bookings_today: number
  bookings_week: number
  revenue_month: number
  revenue_last_month: number
  unpaid_invoices: number
  unpaid_amount: number
  new_customers_week: number
  unread_messages: number
}

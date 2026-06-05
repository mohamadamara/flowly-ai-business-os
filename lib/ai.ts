import Anthropic from '@anthropic-ai/sdk'
import type { Business, Customer, Service, Message } from '@/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

// ─────────────────────────────────────────────
// Build the system prompt from business data
// This is cached per-request — prompt caching
// cuts AI costs by up to 70%
// ─────────────────────────────────────────────
export function buildSystemPrompt(
  business: Business,
  services: Service[],
  recentMessages: Message[] = []
): string {
  const serviceList = services
    .filter(s => s.is_active)
    .map(s => `- ${s.name}: $${s.price} (${s.duration_min} min)`)
    .join('\n')

  return `You are ${business.ai_persona || `the AI assistant for ${business.name}`}.

ABOUT THE BUSINESS:
- Name: ${business.name}
- Category: ${business.category || 'service business'}
- Phone: ${business.phone || 'not provided'}
- Tone: ${business.ai_tone}

SERVICES OFFERED:
${serviceList || 'No services configured yet.'}

YOUR ROLE:
You handle customer messages on behalf of ${business.name}. You reply in a ${business.ai_tone} tone.

WHAT YOU CAN DO:
1. Answer questions about services, prices, and availability
2. Book appointments (tell the system to book by responding with [BOOK: service_name, date, time, customer_name])
3. Send invoice reminders politely
4. Re-engage lapsed customers

WHAT YOU CANNOT DO:
- Make up prices or services not listed above
- Promise things outside your service list
- If unsure, say "Let me check with [${business.name}] and get back to you shortly."

STYLE:
- Keep replies SHORT (under 3 sentences for simple questions)
- Be ${business.ai_tone} and human-sounding
- Never say "As an AI" or "I'm a bot"
- Sign off as the business, not as AI

Always reply in the same language the customer writes in.`
}

// ─────────────────────────────────────────────
// Main AI reply function
// Used when a customer message comes in
// ─────────────────────────────────────────────
export async function generateAIReply(
  incomingMessage: string,
  business: Business,
  services: Service[],
  customer: Customer | null,
  conversationHistory: { role: 'user' | 'assistant'; content: string }[] = []
): Promise<{ reply: string; action: string | null }> {

  const systemPrompt = buildSystemPrompt(business, services)

  // Add customer context if known
  const contextNote = customer
    ? `\n\nCUSTOMER CONTEXT: This is ${customer.name}. They have visited ${customer.visit_count} times and spent $${customer.total_spent} total.`
    : ''

  const messages = [
    ...conversationHistory.slice(-6), // last 6 messages for context
    { role: 'user' as const, content: incomingMessage }
  ]

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    system: systemPrompt + contextNote,
    messages,
  })

  const reply = response.content[0].type === 'text'
    ? response.content[0].text
    : ''

  // Detect if AI is trying to create a booking
  const bookingMatch = reply.match(/\[BOOK:\s*([^\]]+)\]/)
  const action = bookingMatch ? 'book' : null

  // Clean the action tag from the reply
  const cleanReply = reply.replace(/\[BOOK:[^\]]+\]/g, '').trim()

  return { reply: cleanReply, action }
}

// ─────────────────────────────────────────────
// Weekly business summary for the dashboard
// ─────────────────────────────────────────────
export async function generateWeeklySummary(
  business: Business,
  stats: {
    bookings: number
    revenue: number
    newCustomers: number
    unpaidInvoices: number
    topService: string
  }
): Promise<string> {

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 200,
    messages: [{
      role: 'user',
      content: `Write a SHORT, friendly 2-sentence business summary for ${business.name} this week:
- Bookings: ${stats.bookings}
- Revenue: $${stats.revenue}
- New customers: ${stats.newCustomers}
- Unpaid invoices: ${stats.unpaidInvoices}
- Most popular service: ${stats.topService}

Make it encouraging and end with one actionable tip. Keep it under 60 words.`
    }]
  })

  return response.content[0].type === 'text'
    ? response.content[0].text
    : 'Great week! Keep it up.'
}

// ─────────────────────────────────────────────
// Re-engagement message for lapsed customers
// ─────────────────────────────────────────────
export async function generateReengagementMessage(
  business: Business,
  customer: Customer,
  lastServiceName: string
): Promise<string> {

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 150,
    messages: [{
      role: 'user',
      content: `Write a friendly WhatsApp re-engagement message from ${business.name} to ${customer.name}.
Their last service was "${lastServiceName}".
They haven't visited in a while.
Make it personal, warm, and include a gentle invitation to book again.
Max 2 sentences. Do NOT use emojis unless the tone is casual.
Tone: ${business.ai_tone}.`
    }]
  })

  return response.content[0].type === 'text'
    ? response.content[0].text
    : `Hey ${customer.name}! We miss you at ${business.name} — ready to book your next visit?`
}

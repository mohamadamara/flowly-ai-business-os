import twilio from 'twilio'

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID!,
  process.env.TWILIO_AUTH_TOKEN!
)

const FROM = process.env.TWILIO_WHATSAPP_NUMBER!

// ─────────────────────────────────────────────
// Send a WhatsApp message
// ─────────────────────────────────────────────
export async function sendWhatsApp(
  to: string,
  body: string
): Promise<string | null> {
  try {
    // Ensure phone has whatsapp: prefix
    const toFormatted = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`

    const message = await client.messages.create({
      from: FROM,
      to: toFormatted,
      body,
    })

    return message.sid
  } catch (error) {
    console.error('Twilio send error:', error)
    return null
  }
}

// ─────────────────────────────────────────────
// Send SMS (fallback)
// ─────────────────────────────────────────────
export async function sendSMS(to: string, body: string): Promise<string | null> {
  try {
    const message = await client.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER!,
      to,
      body,
    })
    return message.sid
  } catch (error) {
    console.error('Twilio SMS error:', error)
    return null
  }
}

// ─────────────────────────────────────────────
// Validate Twilio webhook signature
// ─────────────────────────────────────────────
export function validateWebhook(
  url: string,
  params: Record<string, string>,
  signature: string
): boolean {
  return twilio.validateRequest(
    process.env.TWILIO_AUTH_TOKEN!,
    signature,
    url,
    params
  )
}

// ─────────────────────────────────────────────
// Format phone to E.164
// ─────────────────────────────────────────────
export function formatPhone(phone: string): string {
  // Strip all non-numeric except leading +
  const cleaned = phone.replace(/[^\d+]/g, '')
  if (!cleaned.startsWith('+')) return `+${cleaned}`
  return cleaned
}

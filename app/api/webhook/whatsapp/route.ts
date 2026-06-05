import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { generateAIReply } from '@/lib/ai'
import { sendWhatsApp, validateWebhook } from '@/lib/twilio'
import type { Business, Customer, Service, Message } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.text()
    const params = Object.fromEntries(new URLSearchParams(body))

    // Validate this is really from Twilio
    const signature = req.headers.get('x-twilio-signature') || ''
    const url = process.env.NEXT_PUBLIC_APP_URL + '/api/webhook/whatsapp'

    if (!validateWebhook(url, params, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 403 })
    }

    const fromRaw = params.From || ''          // e.g. "whatsapp:+15551234567"
    const messageBody = params.Body || ''
    const customerPhone = fromRaw.replace('whatsapp:', '')

    if (!customerPhone || !messageBody) {
      return NextResponse.json({ ok: true })
    }

    const supabase = createServiceClient()

    // ── 1. Find which business owns this WhatsApp number ──
    const toNumber = (params.To || '').replace('whatsapp:', '')
    const { data: business } = await supabase
      .from('businesses')
      .select('*')
      .eq('whatsapp_number', toNumber)
      .single() as { data: Business | null }

    if (!business) {
      console.error('No business found for WhatsApp number:', toNumber)
      return NextResponse.json({ ok: true })
    }

    // ── 2. Find or create customer ─────────────────────
    let customer: Customer | null = null
    const { data: existingCustomer } = await supabase
      .from('customers')
      .select('*')
      .eq('business_id', business.id)
      .eq('phone', customerPhone)
      .single()

    if (existingCustomer) {
      customer = existingCustomer
    } else {
      // Create new customer from this contact
      const { data: newCustomer } = await supabase
        .from('customers')
        .insert({
          business_id: business.id,
          name: params.ProfileName || customerPhone,
          phone: customerPhone,
          tag: 'new',
        })
        .select()
        .single()
      customer = newCustomer
    }

    // ── 3. Save the inbound message ────────────────────
    await supabase.from('messages').insert({
      business_id: business.id,
      customer_id: customer?.id || null,
      customer_phone: customerPhone,
      body: messageBody,
      direction: 'inbound',
      channel: 'whatsapp',
      twilio_sid: params.MessageSid,
    })

    // ── 4. Get services and conversation history ────────
    const { data: services } = await supabase
      .from('services')
      .select('*')
      .eq('business_id', business.id)
      .eq('is_active', true)

    const { data: recentMessages } = await supabase
      .from('messages')
      .select('*')
      .eq('business_id', business.id)
      .eq('customer_phone', customerPhone)
      .order('created_at', { ascending: false })
      .limit(10)

    // Build conversation history for Claude
    const history = (recentMessages || [])
      .reverse()
      .slice(0, -1) // exclude the message we just saved
      .map((m: Message) => ({
        role: m.direction === 'inbound' ? 'user' as const : 'assistant' as const,
        content: m.body,
      }))

    // ── 5. Generate AI reply ────────────────────────────
    const { reply, action } = await generateAIReply(
      messageBody,
      business,
      services || [],
      customer,
      history
    )

    // ── 6. Handle booking action if AI detected one ─────
    if (action === 'book' && customer) {
      // AI wants to create a booking — log it for manual review
      // In a full build this would parse the booking details
      console.log('AI booking action detected for customer:', customer.id)
    }

    // ── 7. Send reply via Twilio ────────────────────────
    const twilioSid = await sendWhatsApp(fromRaw, reply)

    // ── 8. Save the outbound AI message ────────────────
    await supabase.from('messages').insert({
      business_id: business.id,
      customer_id: customer?.id || null,
      customer_phone: customerPhone,
      body: reply,
      direction: 'outbound',
      channel: 'whatsapp',
      ai_handled: true,
      ai_action: action,
      twilio_sid: twilioSid,
    })

    return NextResponse.json({ ok: true, reply })

  } catch (error) {
    console.error('WhatsApp webhook error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

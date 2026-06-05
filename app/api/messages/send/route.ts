import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendWhatsApp } from '@/lib/twilio'

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { customer_phone, message, business_id } = await req.json()

    const sid = await sendWhatsApp(customer_phone, message)

    await supabase.from('messages').insert({
      business_id,
      customer_phone,
      body: message,
      direction: 'outbound',
      channel: 'whatsapp',
      ai_handled: false,
    })

    return NextResponse.json({ ok: true, sid })
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

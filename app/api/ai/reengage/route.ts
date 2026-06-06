import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateReengagementMessage } from '@/lib/ai'

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { customer_id } = await req.json()

    const { data: customer } = await supabase
      .from('customers')
      .select('*')
      .eq('id', customer_id)
      .single()

    const { data: business } = await supabase
      .from('businesses')
      .select('*')
      .eq('owner_id', user.id)
      .single()

    const { data: lastBooking } = await supabase
      .from('bookings')
      .select('service_name')
      .eq('customer_id', customer_id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    const message = await generateReengagementMessage(
      business,
      customer,
      lastBooking?.service_name || 'our service'
    )

    return NextResponse.json({ message })
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

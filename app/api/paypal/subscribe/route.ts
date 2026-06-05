import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createSubscription, type PlanKey } from '@/lib/paypal'

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { plan } = await req.json() as { plan: PlanKey }
    if (!['starter','pro','team'].includes(plan))
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    const { id, approveUrl } = await createSubscription(plan)
    return NextResponse.json({ approveUrl, subscriptionId: id })
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}

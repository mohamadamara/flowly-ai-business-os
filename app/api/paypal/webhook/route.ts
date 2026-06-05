import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getSubscription } from '@/lib/paypal'

export async function POST(req: NextRequest) {
  try {
    const body = await req.text()
    const event = JSON.parse(body)
    const supabase = createServiceClient()
    const eventType = event.event_type
    const resource = event.resource

    if (eventType === 'BILLING.SUBSCRIPTION.ACTIVATED') {
      const subscriptionId = resource.id
      const subscription = await getSubscription(subscriptionId)
      const planMap: Record<string, string> = {
        [process.env.PAYPAL_PLAN_STARTER!]: 'starter',
        [process.env.PAYPAL_PLAN_PRO!]: 'pro',
        [process.env.PAYPAL_PLAN_TEAM!]: 'team',
      }
      const plan = planMap[subscription.plan_id] || 'starter'
      await supabase
        .from('businesses')
        .update({ plan, paypal_subscription_id: subscriptionId })
        .eq('paypal_subscription_id', subscriptionId)
    }

    if (['BILLING.SUBSCRIPTION.CANCELLED','BILLING.SUBSCRIPTION.EXPIRED'].includes(eventType)) {
      await supabase
        .from('businesses')
        .update({ plan: 'free' })
        .eq('paypal_subscription_id', resource.id)
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 })
  }
}

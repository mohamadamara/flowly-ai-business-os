const PAYPAL_BASE = process.env.PAYPAL_MODE === 'sandbox'
  ? 'https://api-m.sandbox.paypal.com'
  : 'https://api-m.paypal.com'

async function getAccessToken(): Promise<string> {
  const credentials = Buffer.from(
    `${process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
  ).toString('base64')
  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })
  const data = await res.json()
  return data.access_token
}

// Prices in NIS (₪). First-user discount: Pro ₪250 (originally ₪350), Team ₪400 (originally ₪550).
// The amount actually charged is defined on the PayPal plan (planId), so keep it in sync there.
export const PLANS = {
  pro:  { name: 'Pro',  price: 250, planId: process.env.PAYPAL_PLAN_PRO! },
  team: { name: 'Team', price: 400, planId: process.env.PAYPAL_PLAN_TEAM! },
} as const

export type PlanKey = keyof typeof PLANS

export async function createSubscription(planKey: PlanKey) {
  const token = await getAccessToken()
  const plan = PLANS[planKey]
  const res = await fetch(`${PAYPAL_BASE}/v1/billing/subscriptions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      plan_id: plan.planId,
      application_context: {
        brand_name: 'Flowly',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'SUBSCRIBE_NOW',
        payment_method: {
          payer_selected: 'PAYPAL',
          payee_preferred: 'IMMEDIATE_PAYMENT_REQUIRED',
        },
        return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings?payment=success&plan=${planKey}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings?payment=cancelled`,
      },
    }),
  })
  const data = await res.json()
  const approveUrl = data.links?.find((l: any) => l.rel === 'approve')?.href
  return { id: data.id, approveUrl }
}

export async function getSubscription(subscriptionId: string) {
  const token = await getAccessToken()
  const res = await fetch(`${PAYPAL_BASE}/v1/billing/subscriptions/${subscriptionId}`, {
    headers: { 'Authorization': `Bearer ${token}` },
  })
  return res.json()
}

export async function cancelSubscription(subscriptionId: string) {
  const token = await getAccessToken()
  const res = await fetch(`${PAYPAL_BASE}/v1/billing/subscriptions/${subscriptionId}/cancel`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason: 'User requested cancellation' }),
  })
  return res.status === 204
}

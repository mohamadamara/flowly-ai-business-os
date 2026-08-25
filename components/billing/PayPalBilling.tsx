'use client'
import { useState } from 'react'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'
import { Check, Zap, CreditCard } from 'lucide-react'

const plans = [
  {
    key: 'pro', name: 'Pro', price: 250, original: 350, desc: 'For growing businesses', highlighted: true,
    features: ['Unlimited clients','Unlimited projects & tasks','Document storage','Invoice tracking','Revenue dashboard','Activity timeline'],
  },
  {
    key: 'team', name: 'Team', price: 400, original: 550, desc: 'For teams & agencies',
    features: ['Everything in Pro','Team workspaces','Roles & permissions','Advanced reporting','Priority support'],
  },
]

export default function PayPalBilling({ currentPlan }: { currentPlan: string }) {
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleUpgrade = async (planKey: string) => {
    setLoading(planKey)
    setError(null)
    try {
      const res = await fetch('/api/paypal/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planKey }),
      })
      const data = await res.json()
      if (data.approveUrl) {
        window.location.href = data.approveUrl
      } else {
        setError('Failed to start checkout. Try again.')
      }
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div>
      <div className="mb-4 p-3 rounded-xl border border-white/8 bg-white/3 flex items-center gap-3">
        <CreditCard size={16} className="text-[#C15F2B]" />
        <p className="text-white/60 text-sm">
          Pay with <strong className="text-white">PayPal</strong> or any <strong className="text-white">Visa / Mastercard / Amex</strong> — all processed securely through PayPal. Money goes directly to the Flowly account.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {plans.map((plan) => {
          const isCurrent = currentPlan === plan.key
          return (
            <div key={plan.key} className="rounded-2xl p-5 border"
              style={{
                background: plan.highlighted ? 'linear-gradient(135deg,rgba(193,95,43,0.08),rgba(138,70,32,0.10))' : 'var(--fl-panel)',
                borderColor: plan.highlighted ? 'rgba(193,95,43,0.45)' : 'var(--fl-line)',
                borderWidth: plan.highlighted ? 2 : 1,
              }}>
              <h3 className="font-semibold text-white mb-1">{plan.name}</h3>
              <p className="text-white/40 text-xs mb-4">{plan.desc}</p>
              <div className="mb-1 flex items-end gap-2">
                <span className="text-3xl font-bold text-white">₪{plan.price}</span>
                <span className="text-white/40 text-sm">/mo</span>
                <span className="text-white/30 text-base line-through">₪{plan.original}</span>
              </div>
              <p className="mb-4 inline-block rounded-full bg-green-500/10 px-2 py-0.5 text-[11px] font-semibold text-green-400">
                First-user discount · original price ₪{plan.original}/mo
              </p>
              <ul className="space-y-2 mb-5">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-white/60">
                    <Check size={11} className="text-[#C15F2B] flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <div className="w-full py-2.5 rounded-xl text-center text-sm text-white/30 border border-white/8">Current Plan</div>
              ) : (
                <button onClick={() => handleUpgrade(plan.key)} disabled={!!loading}
                  className="w-full py-2.5 rounded-xl text-sm font-semibold text-[#191918] flex items-center justify-center gap-2 disabled:opacity-50 transition-opacity"
                  style={{ background: 'linear-gradient(135deg,#C15F2B,#8A4620)' }}>
                  {loading === plan.key
                    ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <><Zap size={13} /> Upgrade — PayPal or Card</>}
                </button>
              )}
            </div>
          )
        })}
      </div>

      <div className="text-center text-xs text-white/25 space-y-1">
        <p>🔒 Secured by PayPal · Accepts Visa, Mastercard, Amex, PayPal</p>
        <p>Cancel anytime · No hidden fees · Instant activation</p>
      </div>
    </div>
  )
}

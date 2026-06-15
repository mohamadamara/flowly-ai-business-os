'use client'

import { FormEvent, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import type { BusinessCategory } from '@/types'
import { createClient } from '@/lib/supabase/client'

type WizardStep = 1 | 2

const categories: BusinessCategory[] = [
  'salon',
  'barbershop',
  'plumber',
  'electrician',
  'tutor',
  'coach',
  'fitness',
  'food',
  'freelancer',
  'other',
]

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [step, setStep] = useState<WizardStep>(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [businessName, setBusinessName] = useState('')
  const [category, setCategory] = useState<BusinessCategory>('freelancer')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')

  const nextFromStep1 = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!businessName.trim()) {
      setError('Business name is required')
      return
    }
    setStep(2)
  }

  const saveAndFinish = async () => {
    setError('')
    setLoading(true)

    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData.user) {
      setError(userError?.message || 'Unable to get current user')
      setLoading(false)
      return
    }

    const { error: businessError } = await supabase
      .from('businesses')
      .insert({
        owner_id: userData.user.id,
        name: businessName.trim(),
        phone: phone.trim() || null,
        email: email.trim() || null,
        category,
      })
      .select('id')
      .single()

    if (businessError) {
      setError(businessError.message || 'Failed to save business')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-[#080810] px-4 py-10">
      <div className="mx-auto flex w-full max-w-[520px] flex-col items-center">
        <div className="mb-6 flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)', fontFamily: "'Syne', sans-serif" }}
          >
            F
          </div>
          <span className="text-[20px] font-semibold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
            Flowly
          </span>
        </div>

        <div className="mb-8 flex w-full items-center gap-3">
          {[1, 2].map((dot, index) => (
            <div key={dot} className="flex flex-1 items-center gap-3">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={
                  step >= dot
                    ? { background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }
                    : { background: 'rgba(255,255,255,0.15)' }
                }
              />
              {index < 1 ? <div className="h-px flex-1 bg-white/10" /> : null}
            </div>
          ))}
        </div>

        <div className="w-full rounded-2xl border border-white/10 bg-[#0E0E1A] p-8">
          {step === 1 && (
            <form onSubmit={nextFromStep1} className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
                  Set up your workspace
                </h1>
                <p className="mt-2 text-sm text-white/50">Tell us about your business to get started</p>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-white/65">Business name</label>
                <input
                  placeholder="e.g. Northwind Studio"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-[#00B4FF]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-white/65">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BusinessCategory)}
                  className="w-full rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white outline-none focus:border-[#00B4FF] capitalize"
                >
                  {categories.map((item) => (
                    <option key={item} value={item} className="bg-[#141422]">
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-white/65">Business phone (optional)</label>
                <input
                  placeholder="+1 234 567 8900"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-[#00B4FF]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-white/65">Business email (optional)</label>
                <input
                  type="email"
                  placeholder="hello@yourbusiness.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-[#00B4FF]"
                />
              </div>

              {error ? <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div> : null}

              <button
                type="submit"
                className="w-full rounded-xl py-3 font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
              >
                Continue
              </button>
            </form>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
                  You&apos;re all set! 🎉
                </h1>
                <p className="mt-2 text-sm text-white/50">Your Flowly workspace is ready</p>
              </div>

              <div className="space-y-3 rounded-xl bg-[#141422] p-4">
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <Check size={16} className="text-[#7B2FFF]" />
                  <span>{businessName || 'Business name'} created</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <Check size={16} className="text-[#7B2FFF]" />
                  <span className="capitalize">Category: {category}</span>
                </div>
                {email.trim() ? (
                  <div className="flex items-center gap-3 text-sm text-white/70">
                    <Check size={16} className="text-[#7B2FFF]" />
                    <span>Contact email: {email}</span>
                  </div>
                ) : null}
              </div>

              <p className="text-sm text-white/50">
                Next, add your clients, create projects, and start tracking your work from the dashboard.
              </p>

              {error ? <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div> : null}

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setStep(1)
                  }}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70 transition hover:bg-white/5"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={saveAndFinish}
                  disabled={loading}
                  className="flex-1 rounded-xl py-3 font-semibold text-white disabled:opacity-70"
                  style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
                >
                  {loading ? 'Saving...' : 'Go to my Dashboard'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

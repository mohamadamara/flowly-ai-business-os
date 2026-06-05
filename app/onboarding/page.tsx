'use client'

import { FormEvent, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X } from 'lucide-react'
import type { AiTone, BusinessCategory } from '@/types'
import { createClient } from '@/lib/supabase/client'

type WizardStep = 1 | 2 | 3 | 4

type DraftService = {
  id: string
  name: string
  price: string
  duration_min: number
}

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

const toneCards: { value: AiTone; title: string; desc: string }[] = [
  {
    value: 'friendly',
    title: 'Friendly 😊',
    desc: 'Warm, casual, uses first names. Great for salons and tutors.',
  },
  {
    value: 'professional',
    title: 'Professional 💼',
    desc: 'Formal and polished. Great for consultants and clinics.',
  },
  {
    value: 'casual',
    title: 'Casual 🤙',
    desc: 'Relaxed and fun. Great for gyms and food businesses.',
  },
]

const previewByTone: Record<AiTone, string> = {
  friendly:
    "Hey! 👋 Thanks for reaching out to [Business]. I'd love to help you book an appointment! What service were you thinking?",
  professional:
    'Thank you for contacting [Business]. I would be happy to assist you with scheduling an appointment. Which of our services are you interested in?',
  casual:
    "Hey! What's up 🤙 Looking to book something with us? Tell me what you need!",
}

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [step, setStep] = useState<WizardStep>(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [businessName, setBusinessName] = useState('')
  const [category, setCategory] = useState<BusinessCategory>('salon')
  const [phone, setPhone] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')

  const [serviceName, setServiceName] = useState('')
  const [servicePrice, setServicePrice] = useState('')
  const [serviceDuration, setServiceDuration] = useState<number>(30)
  const [services, setServices] = useState<DraftService[]>([])

  const [tone, setTone] = useState<AiTone>('friendly')
  const [persona, setPersona] = useState('')

  const nextFromStep1 = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!businessName.trim()) {
      setError('Business name is required')
      return
    }
    setStep(2)
  }

  const addService = () => {
    setError('')
    if (!serviceName.trim() || !servicePrice.trim()) {
      setError('Please add service name and price')
      return
    }

    const parsedPrice = Number(servicePrice)
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid service price')
      return
    }

    const next: DraftService = {
      id: crypto.randomUUID(),
      name: serviceName.trim(),
      price: servicePrice,
      duration_min: serviceDuration,
    }

    setServices((prev) => [...prev, next])
    setServiceName('')
    setServicePrice('')
    setServiceDuration(30)
  }

  const removeService = (id: string) => {
    setServices((prev) => prev.filter((service) => service.id !== id))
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

    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .insert({
        owner_id: userData.user.id,
        name: businessName.trim(),
        phone: phone.trim() || null,
        whatsapp_number: whatsappNumber.trim() || null,
        category,
        ai_tone: tone,
        ai_persona: persona.trim() || null,
      })
      .select('id')
      .single()

    if (businessError || !businessData) {
      setError(businessError?.message || 'Failed to save business')
      setLoading(false)
      return
    }

    if (services.length > 0) {
      const payload = services.map((service) => ({
        business_id: businessData.id,
        name: service.name,
        price: Number(service.price),
        duration_min: service.duration_min,
      }))

      const { error: serviceError } = await supabase.from('services').insert(payload)
      if (serviceError) {
        setError(serviceError.message)
        setLoading(false)
        return
      }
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
          {[1, 2, 3, 4].map((dot, index) => (
            <div key={dot} className="flex flex-1 items-center gap-3">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={
                  step >= dot
                    ? { background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }
                    : { background: 'rgba(255,255,255,0.15)' }
                }
              />
              {index < 3 ? <div className="h-px flex-1 bg-white/10" /> : null}
            </div>
          ))}
        </div>

        <div className="w-full rounded-2xl border border-white/10 bg-[#0E0E1A] p-8">
          {step === 1 && (
            <form onSubmit={nextFromStep1} className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
                  Tell us about your business
                </h1>
                <p className="mt-2 text-sm text-white/50">This helps Flowly set up your AI correctly</p>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-white/65">Business name</label>
                <input
                  placeholder="e.g. FlowCuts Barbershop"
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
                  className="w-full rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white outline-none focus:border-[#00B4FF]"
                >
                  {categories.map((item) => (
                    <option key={item} value={item} className="bg-[#141422]">
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-white/65">Phone number</label>
                <input
                  placeholder="+1 234 567 8900"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-[#00B4FF]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-white/65">WhatsApp number</label>
                <input
                  placeholder="+1 234 567 8900"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-[#00B4FF]"
                />
                <p className="mt-1 text-xs text-white/40">(customers will message you here)</p>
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
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
                  What services do you offer?
                </h1>
                <p className="mt-2 text-sm text-white/50">Add at least one service so Flowly knows your prices</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  placeholder="e.g. Haircut"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-[#00B4FF]"
                />
                <input
                  type="number"
                  placeholder="35"
                  value={servicePrice}
                  onChange={(e) => setServicePrice(e.target.value)}
                  className="rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-[#00B4FF]"
                />
                <select
                  value={serviceDuration}
                  onChange={(e) => setServiceDuration(Number(e.target.value))}
                  className="rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white outline-none focus:border-[#00B4FF]"
                >
                  {[15, 30, 45, 60, 90, 120].map((minutes) => (
                    <option key={minutes} value={minutes} className="bg-[#141422]">
                      {minutes} minutes
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={addService}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white/80 transition hover:bg-white/5"
              >
                Add Service
              </button>

              <div className="space-y-2">
                {services.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between rounded-xl bg-[#141422] px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{service.name}</p>
                      <p className="text-xs text-white/50">
                        ${service.price} • {service.duration_min} min
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeService(service.id)}
                      className="rounded-md p-1 text-white/45 transition hover:bg-white/10 hover:text-white"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>

              {error ? <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div> : null}

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setStep(3)
                  }}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70 transition hover:bg-white/5"
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setStep(3)
                  }}
                  className="flex-1 rounded-xl py-3 text-sm font-semibold text-white"
                  style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
                  How should your AI sound?
                </h1>
                <p className="mt-2 text-sm text-white/50">Flowly will reply to customers in this style</p>
              </div>

              <div className="space-y-3">
                {toneCards.map((card) => {
                  const selected = tone === card.value
                  return (
                    <button
                      type="button"
                      key={card.value}
                      onClick={() => setTone(card.value)}
                      className="w-full rounded-xl border p-4 text-left transition"
                      style={
                        selected
                          ? { borderColor: '#7B2FFF', background: '#7B2FFF10' }
                          : { borderColor: 'rgba(255,255,255,0.08)', background: '#141422' }
                      }
                    >
                      <p className="text-sm font-semibold text-white">{card.title}</p>
                      <p className="mt-1 text-xs text-white/55">{card.desc}</p>
                    </button>
                  )
                })}
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-white/65">AI assistant name (optional)</label>
                <input
                  placeholder="e.g. Sarah — leave blank to use your business name"
                  value={persona}
                  onChange={(e) => setPersona(e.target.value)}
                  className="w-full rounded-[10px] border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-[#00B4FF]"
                />
              </div>

              <div>
                <p className="mb-1.5 text-[13px] text-white/65">Preview — how your AI will reply:</p>
                <div className="rounded-xl bg-[#141422] p-4 text-sm text-white/80">
                  {previewByTone[tone].replace('[Business]', businessName || 'your business')}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setError('')
                  setStep(4)
                }}
                className="w-full rounded-xl py-3 font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
              >
                Continue
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
                  You&apos;re all set! 🎉
                </h1>
                <p className="mt-2 text-sm text-white/50">Flowly is ready to start working for you</p>
              </div>

              <div className="space-y-3 rounded-xl bg-[#141422] p-4">
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <Check size={16} className="text-[#7B2FFF]" />
                  <span>{businessName || 'Business name'} set</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <Check size={16} className="text-[#7B2FFF]" />
                  <span>{services.length} service(s) added</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white/70">
                  <Check size={16} className="text-[#7B2FFF]" />
                  <span>AI tone: {tone}</span>
                </div>
                {whatsappNumber.trim() ? (
                  <div className="flex items-center gap-3 text-sm text-white/70">
                    <Check size={16} className="text-[#7B2FFF]" />
                    <span>WhatsApp: {whatsappNumber}</span>
                  </div>
                ) : null}
              </div>

              {error ? <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div> : null}

              <button
                type="button"
                onClick={saveAndFinish}
                disabled={loading}
                className="w-full rounded-xl py-3 font-semibold text-white disabled:opacity-70"
                style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
              >
                {loading ? 'Saving...' : 'Go to my Dashboard'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

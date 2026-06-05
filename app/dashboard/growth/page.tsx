'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Megaphone, Send, Star, TrendingUp, Users } from 'lucide-react'
import type { Booking, Business, Customer } from '@/types'

type BookingWithCustomer = Booking & {
  customer?: Customer | Customer[] | null
}

export default function GrowthPage() {
  const supabase = createClient()

  const [business, setBusiness] = useState<Business | null>(null)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [lapsedCustomers, setLapsedCustomers] = useState<Customer[]>([])
  const [reviewBookings, setReviewBookings] = useState<BookingWithCustomer[]>([])
  const [loading, setLoading] = useState(true)

  const [reengageMessages, setReengageMessages] = useState<Record<string, string>>({})
  const [reengageGenerating, setReengageGenerating] = useState<Record<string, boolean>>({})
  const [reengageSending, setReengageSending] = useState<Record<string, boolean>>({})
  const [reengageSent, setReengageSent] = useState<Record<string, boolean>>({})

  const [selectedPromoCustomers, setSelectedPromoCustomers] = useState<Record<string, boolean>>({})
  const [promoMessage, setPromoMessage] = useState('')
  const [promoGenerating, setPromoGenerating] = useState(false)
  const [promoSending, setPromoSending] = useState(false)
  const [promoProgress, setPromoProgress] = useState({ current: 0, total: 0, done: false })

  const [reviewSending, setReviewSending] = useState<Record<string, boolean>>({})
  const [reviewSent, setReviewSent] = useState<Record<string, boolean>>({})

  useEffect(() => {
    async function fetchAll() {
      setLoading(true)
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          setLoading(false)
          return
        }

        const { data: businessData } = await supabase
          .from('businesses')
          .select('*')
          .eq('owner_id', user.id)
          .single<Business>()

        if (!businessData) {
          setLoading(false)
          return
        }

        setBusiness(businessData)

        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

        const fourteenDaysAgo = new Date()
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14)

        const [{ data: allCustomers }, { data: lapsed }, { data: completedBookings }] = await Promise.all([
          supabase.from('customers').select('*').eq('business_id', businessData.id).order('name', { ascending: true }),
          supabase
            .from('customers')
            .select('*')
            .eq('business_id', businessData.id)
            .lt('last_visit', thirtyDaysAgo.toISOString())
            .order('last_visit', { ascending: true }),
          supabase
            .from('bookings')
            .select('*, customer:customers(*)')
            .eq('business_id', businessData.id)
            .eq('status', 'completed')
            .gte('scheduled_at', fourteenDaysAgo.toISOString())
            .order('scheduled_at', { ascending: false }),
        ])

        setCustomers((allCustomers || []) as Customer[])
        setLapsedCustomers((lapsed || []) as Customer[])
        setReviewBookings((completedBookings || []) as BookingWithCustomer[])
      } catch {
        setCustomers([])
        setLapsedCustomers([])
        setReviewBookings([])
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [supabase])

  const selectedCount = useMemo(
    () => Object.values(selectedPromoCustomers).filter(Boolean).length,
    [selectedPromoCustomers]
  )

  function initials(name: string) {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  function formatDate(value: string | null) {
    if (!value) return '—'
    return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  async function generateReengageMessage(customerId: string) {
    setReengageGenerating((prev) => ({ ...prev, [customerId]: true }))
    try {
      const res = await fetch('/api/ai/reengage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: customerId }),
      })
      const json = await res.json()
      setReengageMessages((prev) => ({ ...prev, [customerId]: json.message || '' }))
    } catch {
      setReengageMessages((prev) => ({ ...prev, [customerId]: '' }))
    } finally {
      setReengageGenerating((prev) => ({ ...prev, [customerId]: false }))
    }
  }

  async function sendWhatsApp(customer: Customer) {
    if (!business || !customer.phone || !(reengageMessages[customer.id] || '').trim()) return
    setReengageSending((prev) => ({ ...prev, [customer.id]: true }))
    try {
      await fetch('/api/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_phone: customer.phone,
          message: reengageMessages[customer.id],
          business_id: business.id,
        }),
      })
      setReengageSent((prev) => ({ ...prev, [customer.id]: true }))
    } catch {
      setReengageSent((prev) => ({ ...prev, [customer.id]: false }))
    } finally {
      setReengageSending((prev) => ({ ...prev, [customer.id]: false }))
    }
  }

  async function generatePromoWithAI() {
    if (!business) return
    setPromoGenerating(true)
    try {
      const res = await fetch('/api/ai/promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business_name: business.name, tone: business.ai_tone }),
      })
      const json = await res.json()
      setPromoMessage(json.message || '')
    } catch {
      setPromoMessage('')
    } finally {
      setPromoGenerating(false)
    }
  }

  async function sendPromoBlast() {
    if (!business || !promoMessage.trim() || selectedCount === 0) return
    const selected = customers.filter((c) => selectedPromoCustomers[c.id] && c.phone)
    setPromoSending(true)
    setPromoProgress({ current: 0, total: selected.length, done: false })

    try {
      for (let i = 0; i < selected.length; i += 1) {
        const customer = selected[i]
        try {
          await fetch('/api/messages/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              customer_phone: customer.phone,
              message: promoMessage,
              business_id: business.id,
            }),
          })
        } catch {}
        setPromoProgress({ current: i + 1, total: selected.length, done: i + 1 === selected.length })
      }
    } finally {
      setPromoSending(false)
    }
  }

  async function sendReviewRequest(booking: BookingWithCustomer) {
    const customer = Array.isArray(booking.customer) ? booking.customer[0] : booking.customer
    if (!business || !customer || !customer.phone) return

    setReviewSending((prev) => ({ ...prev, [booking.id]: true }))
    try {
      const message = `Hi ${customer.name}! Thanks for visiting ${business.name}. We would love your feedback — could you leave us a review? It really helps! 🙏`
      await fetch('/api/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_phone: customer.phone,
          message,
          business_id: business.id,
        }),
      })
      setReviewSent((prev) => ({ ...prev, [booking.id]: true }))
    } catch {
      setReviewSent((prev) => ({ ...prev, [booking.id]: false }))
    } finally {
      setReviewSending((prev) => ({ ...prev, [booking.id]: false }))
    }
  }

  return (
    <div className="min-h-screen bg-[#080810] space-y-6 p-1">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-white/10 bg-[#0E0E1A] p-2 text-[#00B4FF]">
          <TrendingUp size={18} />
        </div>
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
          Growth
        </h1>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-8 text-center text-white/70">
          <Loader2 className="mx-auto mb-2 animate-spin text-white/60" />
          Loading growth tools...
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Star size={16} className="text-[#00B4FF]" />
              <h2 className="text-lg font-semibold text-white">Re-engage Lapsed Customers</h2>
            </div>

            <div className="space-y-4">
              {lapsedCustomers.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#141422] p-6 text-center text-white/60">
                  <Users className="mx-auto mb-2 text-white/30" size={20} />
                  No lapsed customers right now.
                </div>
              ) : (
                lapsedCustomers.map((customer) => (
                  <div key={customer.id} className="rounded-xl border border-white/10 bg-[#141422] p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white">
                          {initials(customer.name)}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{customer.name}</p>
                          <p className="text-xs text-white/50">Last visit: {formatDate(customer.last_visit)}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => generateReengageMessage(customer.id)}
                        disabled={!!reengageGenerating[customer.id]}
                        className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-60 inline-flex items-center gap-2"
                        style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
                      >
                        {reengageGenerating[customer.id] && <Loader2 size={14} className="animate-spin" />}
                        {reengageGenerating[customer.id] ? 'Generating...' : 'Generate Message'}
                      </button>
                    </div>

                    <textarea
                      value={reengageMessages[customer.id] || ''}
                      onChange={(e) => setReengageMessages((prev) => ({ ...prev, [customer.id]: e.target.value }))}
                      placeholder="Generated AI message will appear here..."
                      rows={3}
                      className="mt-3 bg-[#141422] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:border-[#00B4FF] outline-none transition-colors w-full"
                    />

                    <div className="mt-3 flex items-center gap-3">
                      <button
                        onClick={() => sendWhatsApp(customer)}
                        disabled={!reengageMessages[customer.id] || !customer.phone || !!reengageSending[customer.id]}
                        className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-50 inline-flex items-center gap-2"
                        style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
                      >
                        {reengageSending[customer.id] ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                        {reengageSending[customer.id] ? 'Sending...' : 'Send WhatsApp'}
                      </button>
                      {reengageSent[customer.id] && <span className="text-green-400 text-sm">Sent ✓</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Megaphone size={16} className="text-[#00B4FF]" />
              <h2 className="text-lg font-semibold text-white">Promo Blast</h2>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
              <div className="rounded-xl border border-white/10 bg-[#141422] p-4">
                <p className="mb-3 text-sm text-white/70">Select customers</p>
                <div className="max-h-56 space-y-2 overflow-auto pr-1">
                  {customers.length === 0 ? (
                    <div className="text-center text-white/50 text-sm py-4">No customers yet.</div>
                  ) : (
                    customers.map((customer) => (
                      <label key={customer.id} className="flex items-center gap-3 rounded-lg border border-white/10 px-3 py-2">
                        <input
                          type="checkbox"
                          checked={!!selectedPromoCustomers[customer.id]}
                          onChange={(e) =>
                            setSelectedPromoCustomers((prev) => ({ ...prev, [customer.id]: e.target.checked }))
                          }
                        />
                        <span className="text-sm text-white">{customer.name}</span>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2">
                  <button
                    onClick={generatePromoWithAI}
                    disabled={promoGenerating}
                    className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-60 inline-flex items-center gap-2"
                    style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
                  >
                    {promoGenerating && <Loader2 size={14} className="animate-spin" />}
                    {promoGenerating ? 'Generating...' : 'Generate with AI'}
                  </button>
                </div>

                <textarea
                  value={promoMessage}
                  onChange={(e) => setPromoMessage(e.target.value)}
                  placeholder="Write your promo message here..."
                  rows={6}
                  className="bg-[#141422] border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:border-[#00B4FF] outline-none transition-colors w-full"
                />

                <div className="mt-3">
                  <button
                    onClick={sendPromoBlast}
                    disabled={promoSending || selectedCount === 0 || !promoMessage.trim()}
                    className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-50 inline-flex items-center gap-2"
                    style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
                  >
                    {promoSending && <Loader2 size={14} className="animate-spin" />}
                    {promoSending ? 'Sending...' : `Send to ${selectedCount} customers`}
                  </button>

                  {promoSending && promoProgress.total > 0 && (
                    <p className="mt-2 text-sm text-white/70">
                      Sending {promoProgress.current} of {promoProgress.total}...
                    </p>
                  )}

                  {!promoSending && promoProgress.done && (
                    <p className="mt-2 text-sm text-green-400">
                      Done! Sent to {promoProgress.total} customers ✓
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Star size={16} className="text-[#00B4FF]" />
              <h2 className="text-lg font-semibold text-white">Review Requests</h2>
            </div>

            <div className="space-y-3">
              {reviewBookings.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#141422] p-6 text-center text-white/60">
                  <Star className="mx-auto mb-2 text-white/30" size={20} />
                  No completed bookings in the last 14 days.
                </div>
              ) : (
                reviewBookings.map((booking) => {
                  const customer = Array.isArray(booking.customer) ? booking.customer[0] : booking.customer
                  return (
                    <div
                      key={booking.id}
                      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-white/10 bg-[#141422] px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{customer?.name || 'Customer'}</p>
                        <p className="text-xs text-white/50">
                          {booking.service_name || 'Service'} · {formatDate(booking.scheduled_at)}
                        </p>
                      </div>
                      {reviewSent[booking.id] ? (
                        <span className="text-sm text-green-400">Sent ✓</span>
                      ) : (
                        <button
                          onClick={() => sendReviewRequest(booking)}
                          disabled={!!reviewSending[booking.id]}
                          className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-60 inline-flex items-center gap-2"
                          style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
                        >
                          {reviewSending[booking.id] && <Loader2 size={14} className="animate-spin" />}
                          {reviewSending[booking.id] ? 'Sending...' : 'Send Review Request'}
                        </button>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

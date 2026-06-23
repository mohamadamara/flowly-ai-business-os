'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function SignupPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setNotice('')

    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
        emailRedirectTo:
          typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
      },
    })

    if (signUpError) {
      const msg = signUpError.message.toLowerCase()
      if (msg.includes('rate limit')) {
        setError(
          'Too many confirmation emails were sent. Wait an hour, or disable "Confirm email" in your Supabase Auth settings for testing.'
        )
      } else if (msg.includes('already registered') || msg.includes('already exists')) {
        setError('An account with this email already exists. Try signing in instead.')
      } else {
        setError(signUpError.message)
      }
      setLoading(false)
      return
    }

    // When "Confirm email" is enabled in Supabase, signUp succeeds but returns
    // no session — the user must confirm via email before they can sign in.
    if (!data.session) {
      setLoading(false)
      setNotice(
        'Account created! Please check your email to confirm your address, then sign in to finish setting up your workspace.'
      )
      return
    }

    // Session exists (auto-confirm) → continue straight into onboarding.
    router.push('/onboarding')
    router.refresh()
  }

  return (
    <div className="w-full max-w-[400px] rounded-2xl border border-white/10 bg-[#0E0E1A] p-8">
      <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
        Create your account
      </h1>
      <p className="mt-2 text-sm text-white/45">Start your free Flowly account</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-[13px] text-white/60">Full name</label>
          <input
            type="text"
            placeholder="John Smith"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/25 outline-none transition focus:border-[#00B4FF]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] text-white/60">Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/25 outline-none transition focus:border-[#00B4FF]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] text-white/60">Password</label>
          <input
            type="password"
            placeholder="Min 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/25 outline-none transition focus:border-[#00B4FF]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] text-white/60">Confirm password</label>
          <input
            type="password"
            placeholder="Same password again"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-white placeholder:text-white/25 outline-none transition focus:border-[#00B4FF]"
          />
        </div>

        {error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-[13px] text-red-400">
            {error}
          </div>
        ) : null}

        {notice ? (
          <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-[13px] text-green-400">
            {notice}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white disabled:opacity-70"
          style={{ background: 'linear-gradient(135deg, #00B4FF, #7B2FFF)' }}
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Creating account...
            </>
          ) : (
            'Create account'
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-[13px] text-white/40">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-[#00B4FF]">
          Sign in
        </Link>
      </p>
    </div>
  )
}

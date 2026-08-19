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
  const [agreed, setAgreed] = useState(false)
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

    if (!agreed) {
      setError('Please agree to the Terms of Service and Privacy Policy to continue')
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
    <div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, letterSpacing: '.14em', color: '#8f6a55', marginBottom: 14 }}>NEW ACCOUNT / 01</div>
      <h1 style={{ margin: 0, fontFamily: "'Archivo', sans-serif", fontSize: 34, fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1.05 }}>Create your account</h1>
      <p style={{ marginTop: 10, fontSize: 15, color: '#a49d94' }}>Free for 14 days — no card, setup in one afternoon.</p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label className="auth-label" htmlFor="name">FULL NAME</label>
          <input id="name" type="text" autoComplete="name" placeholder="John Smith" value={name} onChange={(e) => setName(e.target.value)} className="auth-input" />
        </div>

        <div>
          <label className="auth-label" htmlFor="email">EMAIL</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@business.com" value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input" />
        </div>

        <div>
          <label className="auth-label" htmlFor="password">PASSWORD</label>
          <input id="password" type="password" autoComplete="new-password" placeholder="Min 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} className="auth-input" />
        </div>

        <div>
          <label className="auth-label" htmlFor="confirm">CONFIRM PASSWORD</label>
          <input id="confirm" type="password" autoComplete="new-password" placeholder="Same password again" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="auth-input" />
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 leading-relaxed" style={{ fontSize: 12.5, color: '#a49d94' }}>
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 flex-none"
            style={{ accentColor: '#c9603a' }}
          />
          <span>
            I agree to Flowly&apos;s{' '}
            <Link href="/terms" target="_blank" style={{ color: '#c9603a' }} className="hover:underline">Terms of Service</Link>{' '}
            and{' '}
            <Link href="/privacy" target="_blank" style={{ color: '#c9603a' }} className="hover:underline">Privacy Policy</Link>.
          </span>
        </label>

        {error ? (
          <div style={{ borderRadius: 6, border: '1px solid rgba(214,70,50,.32)', background: 'rgba(214,70,50,.10)', padding: '11px 14px', fontSize: 13, color: '#e7a08e' }}>
            {error}
          </div>
        ) : null}

        {notice ? (
          <div style={{ borderRadius: 6, border: '1px solid rgba(139,156,125,.32)', background: 'rgba(139,156,125,.10)', padding: '11px 14px', fontSize: 13, color: '#a8c090' }}>
            {notice}
          </div>
        ) : null}

        <button type="submit" disabled={loading} className="auth-btn">
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              CREATING ACCOUNT…
            </>
          ) : (
            'CREATE ACCOUNT →'
          )}
        </button>
      </form>

      <p style={{ marginTop: 22, fontSize: 13.5, color: '#8f8a82' }}>
        Already have an account?{' '}
        <Link href="/login" style={{ fontWeight: 600, color: '#c9603a' }}>Sign in</Link>
      </p>
    </div>
  )
}

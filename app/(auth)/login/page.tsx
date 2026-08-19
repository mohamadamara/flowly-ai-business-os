'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, letterSpacing: '.14em', color: '#8f6a55', marginBottom: 14 }}>SIGN IN / 01</div>
      <h1 style={{ margin: 0, fontFamily: "'Archivo', sans-serif", fontSize: 34, fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1.05 }}>Welcome back</h1>
      <p style={{ marginTop: 10, fontSize: 15, color: '#a49d94' }}>Sign in to your Flowly workspace.</p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label className="auth-label" htmlFor="email">EMAIL</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@business.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
          />
        </div>

        <div>
          <label className="auth-label" htmlFor="password">PASSWORD</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="auth-input"
          />
        </div>

        {error ? (
          <div style={{ borderRadius: 6, border: '1px solid rgba(214,70,50,.32)', background: 'rgba(214,70,50,.10)', padding: '11px 14px', fontSize: 13, color: '#e7a08e' }}>
            {error}
          </div>
        ) : null}

        <button type="submit" disabled={loading} className="auth-btn">
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              SIGNING IN…
            </>
          ) : (
            'SIGN IN →'
          )}
        </button>
      </form>

      <p style={{ marginTop: 22, fontSize: 13.5, color: '#8f8a82' }}>
        Don&apos;t have an account?{' '}
        <Link href="/signup" style={{ fontWeight: 600, color: '#c9603a' }}>Create one</Link>
      </p>
    </div>
  )
}

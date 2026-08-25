import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = createClient()
  await supabase.auth.signOut()

  // 303 (See Other) makes the browser follow with a GET instead of re-POSTing
  // to "/" (which is what the default 307 does and what made signout feel slow).
  const url = new URL('/', request.url)
  return NextResponse.redirect(url, { status: 303 })
}

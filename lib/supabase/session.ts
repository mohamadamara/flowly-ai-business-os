import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import type { Business } from '@/types'

// React `cache()` memoizes these for the duration of a single server render,
// so the dashboard layout and the page it renders share ONE getUser() call and
// ONE businesses query instead of each running their own (which doubled the
// number of network round-trips to Supabase on every dashboard load).

export const getAuthedUser = cache(async () => {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
})

export const getOwnerBusiness = cache(async (): Promise<Business | null> => {
  const user = await getAuthedUser()
  if (!user) return null
  const supabase = createClient()
  const { data } = await supabase
    .from('businesses')
    .select('*')
    .eq('owner_id', user.id)
    .single<Business>()
  return data ?? null
})

import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardShell from '@/components/shell/DashboardShell'
import type { Business } from '@/types'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const supabase = createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  const { data: business } = await supabase
    .from('businesses')
    .select('*')
    .eq('owner_id', user.id)
    .single<Business>()

  if (!business) {
    redirect('/onboarding')
  }

  return (
    <DashboardShell business={business} userEmail={user.email ?? ''}>
      {children}
    </DashboardShell>
  )
}

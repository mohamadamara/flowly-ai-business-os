import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import DashboardShell from '@/components/shell/DashboardShell'
import { getAuthedUser, getOwnerBusiness } from '@/lib/supabase/session'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getAuthedUser()

  if (!user) {
    redirect('/login')
  }

  const business = await getOwnerBusiness()

  if (!business) {
    redirect('/onboarding')
  }

  return (
    <DashboardShell business={business} userEmail={user.email ?? ''}>
      {children}
    </DashboardShell>
  )
}

'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { Business } from '@/types'

// Shares the current business (already fetched once on the server in the
// dashboard layout) with every client page — so pages don't each re-run
// getUser() + a businesses query in the browser before loading their data.
const BusinessContext = createContext<{ business: Business; userEmail: string } | null>(null)

export function BusinessProvider({
  business,
  userEmail,
  children,
}: {
  business: Business
  userEmail: string
  children: ReactNode
}) {
  return <BusinessContext.Provider value={{ business, userEmail }}>{children}</BusinessContext.Provider>
}

export function useBusiness() {
  const ctx = useContext(BusinessContext)
  if (!ctx) throw new Error('useBusiness must be used within a BusinessProvider')
  return ctx
}

'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Wallet, Receipt } from 'lucide-react'
import { useT } from '@/lib/i18n'
import PageHeader from '@/components/ui/PageHeader'
import RevenueOverview from '@/components/finance/RevenueOverview'
import InvoicesPanel from '@/components/finance/InvoicesPanel'

type FinanceTab = 'overview' | 'invoices'

function FinanceContent() {
  const searchParams = useSearchParams()
  const { t } = useT()
  const initial: FinanceTab = searchParams.get('tab') === 'invoices' ? 'invoices' : 'overview'
  const [tab, setTab] = useState<FinanceTab>(initial)

  const tabs: { key: FinanceTab; label: string; icon: typeof Wallet }[] = [
    { key: 'overview', label: t('finance.overview'), icon: Wallet },
    { key: 'invoices', label: t('nav.invoices'), icon: Receipt },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title={t('nav.finance')} description={t('desc.finance')} />

      {/* Tabs */}
      <div className="flex gap-1 rounded-control border border-line bg-surface p-1" role="tablist" aria-label={t('nav.finance')}>
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-none ${
              tab === key ? 'bg-white/[0.07] text-white' : 'text-white/50 hover:text-white/80'
            }`}
          >
            <Icon size={15} className={tab === key ? 'text-primary' : ''} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' ? <RevenueOverview /> : <InvoicesPanel />}
    </div>
  )
}

export default function FinancePage() {
  return (
    <Suspense>
      <FinanceContent />
    </Suspense>
  )
}

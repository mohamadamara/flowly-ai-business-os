'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Wallet, Plus, ArrowUpCircle, ArrowDownCircle, Trash2, Scale } from 'lucide-react'
import type { Business, Customer, Expense, ExpenseCategory, Invoice } from '@/types'
import { logActivity } from '@/lib/activity'
import { useT } from '@/lib/i18n'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import StatCard from '@/components/ui/StatCard'
import EmptyState from '@/components/ui/EmptyState'
import Modal from '@/components/ui/Modal'
import Toast from '@/components/ui/Toast'
import MoneyFlowChart from '@/components/charts/MoneyFlowChart'
import { buildMonthPoints } from '@/lib/moneyFlow'

type InvoiceWithCustomer = Invoice & { customer?: Customer | Customer[] | null }

type Transaction = {
  id: string
  direction: 'in' | 'out'
  title: string
  meta: string
  amount: number
  date: string
  expense?: Expense
}

const CATEGORIES: ExpenseCategory[] = ['rent', 'supplies', 'software', 'marketing', 'salary', 'other']

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}
function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function customerOf(inv: InvoiceWithCustomer) {
  return Array.isArray(inv.customer) ? inv.customer[0] : inv.customer
}

export default function RevenueOverview() {
  const supabase = createClient()
  const { t } = useT()

  const [business, setBusiness] = useState<Business | null>(null)
  const [invoices, setInvoices] = useState<InvoiceWithCustomer[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'all' | 'in' | 'out'>('all')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '', amount: '', category: 'other' as ExpenseCategory,
    spent_at: new Date().toISOString().slice(0, 10), notes: '',
  })

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }
      const { data: businessData } = await supabase
        .from('businesses').select('*').eq('owner_id', user.id).single<Business>()
      if (!businessData) { setLoading(false); return }
      setBusiness(businessData)

      const [{ data: invoiceRows }, { data: expenseRows }] = await Promise.all([
        supabase.from('invoices').select('*, customer:customers(*)')
          .eq('business_id', businessData.id).eq('status', 'paid')
          .order('created_at', { ascending: false }),
        supabase.from('expenses').select('*')
          .eq('business_id', businessData.id).order('spent_at', { ascending: false }),
      ])
      setInvoices((invoiceRows || []) as InvoiceWithCustomer[])
      setExpenses((expenseRows || []) as Expense[])
      setLoading(false)
    }
    fetchData()
  }, [supabase])

  const transactions = useMemo<Transaction[]>(() => {
    const moneyIn: Transaction[] = invoices.map((inv) => ({
      id: `inv-${inv.id}`,
      direction: 'in',
      title: customerOf(inv)?.name || inv.invoice_number || 'Invoice',
      meta: inv.invoice_number ? `Invoice ${inv.invoice_number}` : 'Invoice paid',
      amount: inv.amount,
      date: inv.paid_at || inv.created_at,
    }))
    const moneyOut: Transaction[] = expenses.map((exp) => ({
      id: `exp-${exp.id}`,
      direction: 'out',
      title: exp.name,
      meta: exp.category,
      amount: exp.amount,
      date: exp.spent_at || exp.created_at,
      expense: exp,
    }))
    return [...moneyIn, ...moneyOut].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [invoices, expenses])

  const totalIn = useMemo(() => invoices.reduce((s, i) => s + (i.amount || 0), 0), [invoices])
  const totalOut = useMemo(() => expenses.reduce((s, e) => s + (e.amount || 0), 0), [expenses])
  const net = totalIn - totalOut

  // Last 6 calendar months (oldest → newest), money in/out summed per month
  const chartData = useMemo(() => buildMonthPoints(invoices, expenses), [invoices, expenses])

  const visible = transactions.filter((tx) => tab === 'all' || tx.direction === tab)

  async function createExpense() {
    if (!business || saving) return
    const amount = Number(form.amount)
    if (!form.name.trim() || !amount || amount <= 0) return
    setSaving(true)
    const { data, error } = await supabase
      .from('expenses')
      .insert({
        business_id: business.id,
        name: form.name.trim(),
        category: form.category,
        amount,
        spent_at: form.spent_at ? new Date(form.spent_at).toISOString() : new Date().toISOString(),
        notes: form.notes.trim() || null,
      })
      .select('*')
      .single()
    setSaving(false)
    if (error || !data) {
      setToast({ message: 'Could not save the expense. Try again.', type: 'error' })
      return
    }
    setExpenses((prev) => [data as Expense, ...prev])
    logActivity(supabase, business.id, {
      type: 'expense_added', title: form.name.trim(),
      meta: formatCurrency(amount), entity: 'expense', entityId: (data as Expense).id,
    })
    setShowModal(false)
    setForm({ name: '', amount: '', category: 'other', spent_at: new Date().toISOString().slice(0, 10), notes: '' })
    setToast({ message: 'Expense added.', type: 'success' })
  }

  async function deleteExpense(exp: Expense) {
    if (!window.confirm(`Delete expense "${exp.name}" (${formatCurrency(exp.amount)})?`)) return
    const { error } = await supabase.from('expenses').delete().eq('id', exp.id)
    if (error) {
      setToast({ message: 'Could not delete the expense.', type: 'error' })
      return
    }
    setExpenses((prev) => prev.filter((e) => e.id !== exp.id))
    setToast({ message: 'Expense deleted.', type: 'success' })
  }

  const inputClass =
    'w-full rounded-control border border-line bg-surface-hover px-4 py-3 text-sm text-white outline-none focus:border-primary/50'

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="gradient" leftIcon={<Plus size={15} />} disabled={!business} onClick={() => setShowModal(true)}>
          {t('new.expense')}
        </Button>
      </div>

      {/* Totals */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Money in" value={formatCurrency(totalIn)} icon={<ArrowUpCircle size={16} />} accent="#22C55E" />
        <StatCard label="Money out" value={formatCurrency(totalOut)} icon={<ArrowDownCircle size={16} />} accent="#FF5C8A" />
        <StatCard
          label="Net profit"
          value={formatCurrency(net)}
          icon={<Scale size={16} />}
          accent={net >= 0 ? '#00B4FF' : '#EF4444'}
          delta={net >= 0 ? 'You are earning more than you spend' : 'Spending is higher than income'}
          deltaTone={net >= 0 ? 'up' : 'down'}
        />
      </div>

      {/* Monthly money-flow chart (X = months, Y = amount) */}
      {!loading && transactions.length > 0 && <MoneyFlowChart data={chartData} />}

      {/* Filter pills */}
      <div className="flex gap-2">
        {([
          { key: 'all', label: t('common.all') },
          { key: 'in', label: 'Money in' },
          { key: 'out', label: 'Money out' },
        ] as const).map((p) => (
          <button
            key={p.key}
            onClick={() => setTab(p.key)}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
              tab === p.key
                ? 'border-primary/50 bg-primary/10 text-white'
                : 'border-line text-white/50 hover:border-line-strong hover:text-white/80'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Transactions */}
      {loading ? (
        <p className="text-sm text-white/40">{t('common.loading')}</p>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Wallet size={20} />}
          title="No money movement yet"
          description="Money in comes from invoices you mark as paid. Money out comes from expenses you add here."
          action={
            <Button variant="gradient" leftIcon={<Plus size={15} />} disabled={!business} onClick={() => setShowModal(true)}>
              {t('new.expense')}
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-card border border-line bg-surface">
          {visible.map((tx, i) => (
            <div
              key={tx.id}
              className={`flex items-center gap-4 px-5 py-4 ${i !== visible.length - 1 ? 'border-b border-line' : ''}`}
            >
              <span
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full"
                style={{
                  background: tx.direction === 'in' ? 'rgba(34,197,94,0.10)' : 'rgba(255,92,138,0.10)',
                  color: tx.direction === 'in' ? '#22C55E' : '#FF5C8A',
                }}
              >
                {tx.direction === 'in' ? <ArrowUpCircle size={17} /> : <ArrowDownCircle size={17} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{tx.title}</p>
                <p className="mt-0.5 flex items-center gap-2 text-xs text-white/40">
                  <span className="capitalize">{tx.meta}</span>
                  <span aria-hidden>·</span>
                  <span>{formatDate(tx.date)}</span>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={tx.direction === 'in' ? 'success' : 'danger'} uppercase>
                  {tx.direction === 'in' ? 'In' : 'Out'}
                </Badge>
                <span
                  className="w-24 text-right text-sm font-semibold tabular-nums"
                  style={{ color: tx.direction === 'in' ? '#22C55E' : '#FF5C8A' }}
                >
                  {tx.direction === 'in' ? '+' : '−'}{formatCurrency(tx.amount)}
                </span>
                {tx.expense ? (
                  <button
                    onClick={() => deleteExpense(tx.expense!)}
                    aria-label={`Delete expense ${tx.title}`}
                    className="rounded-lg p-2 text-white/25 transition-colors hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 size={15} />
                  </button>
                ) : (
                  <span className="w-[31px]" aria-hidden />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add expense modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={t('new.expense')}>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="expense-name" className="block text-xs text-white/50">What was it for? <span className="text-danger">*</span></label>
            <input id="expense-name" placeholder="e.g. Office rent, Canva subscription" value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="expense-amount" className="block text-xs text-white/50">Amount <span className="text-danger">*</span></label>
              <input id="expense-amount" type="number" min={0} step="0.01" placeholder="0" value={form.amount}
                onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} className={inputClass} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="expense-date" className="block text-xs text-white/50">Date</label>
              <input id="expense-date" type="date" value={form.spent_at}
                onChange={(e) => setForm((p) => ({ ...p, spent_at: e.target.value }))} className={inputClass} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="expense-category" className="block text-xs text-white/50">Category</label>
            <select id="expense-category" value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as ExpenseCategory }))} className={inputClass}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="expense-notes" className="block text-xs text-white/50">Notes (optional)</label>
            <textarea id="expense-notes" rows={2} placeholder="Anything to remember about this expense" value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} className={inputClass} />
          </div>
        </div>
        <div className="mt-5 flex gap-2">
          <Button variant="secondary" fullWidth onClick={() => setShowModal(false)}>{t('common.cancel')}</Button>
          <Button variant="gradient" fullWidth loading={saving}
            disabled={!form.name.trim() || !Number(form.amount) || Number(form.amount) <= 0}
            onClick={createExpense}>
            Save Expense
          </Button>
        </div>
      </Modal>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}

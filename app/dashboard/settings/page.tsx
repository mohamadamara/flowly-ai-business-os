'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Building, CreditCard, Lock, Loader2, Save } from 'lucide-react'
import type { Business, BusinessCategory } from '@/types'
import Toast from '@/components/ui/Toast'
import PayPalBilling from '@/components/billing/PayPalBilling'
import PageHeader from '@/components/ui/PageHeader'
import { useT } from '@/lib/i18n'
import Button from '@/components/ui/Button'

type TabType = 'workspace' | 'billing' | 'security'

const CATEGORIES: BusinessCategory[] = [
  'salon', 'barbershop', 'plumber', 'electrician', 'tutor', 'coach', 'fitness', 'food', 'freelancer', 'other',
]

const TABS: { key: TabType; label: string; icon: typeof Building }[] = [
  { key: 'workspace', label: 'Workspace', icon: Building },
  { key: 'billing', label: 'Billing', icon: CreditCard },
  { key: 'security', label: 'Security', icon: Lock },
]

export default function SettingsPage() {
  const supabase = createClient()
  const { t } = useT()
  const [activeTab, setActiveTab] = useState<TabType>('workspace')
  const [business, setBusiness] = useState<Business | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)

  const [form, setForm] = useState({ name: '', phone: '', whatsapp_number: '', email: '', category: 'other' as BusinessCategory, address: '' })
  const [stats, setStats] = useState({ customers: 0, projects: 0, invoices: 0 })

  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')

  function showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    setToast({ message, type })
  }

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      try {
        const { data: authData } = await supabase.auth.getUser()
        if (!authData.user) return

        const { data: businessData, error } = await supabase
          .from('businesses').select('*').eq('owner_id', authData.user.id).single()
        if (error || !businessData) { showToast('Could not load workspace settings.', 'error'); return }

        setBusiness(businessData)
        setForm({
          name: businessData.name || '', phone: businessData.phone || '', whatsapp_number: businessData.whatsapp_number || '',
          email: businessData.email || '', category: businessData.category || 'other', address: businessData.address || '',
        })

        const [{ count: customers }, { count: projects }, { count: invoices }] = await Promise.all([
          supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', businessData.id),
          supabase.from('projects').select('*', { count: 'exact', head: true }).eq('business_id', businessData.id),
          supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('business_id', businessData.id),
        ])
        setStats({ customers: customers || 0, projects: projects || 0, invoices: invoices || 0 })
      } catch {
        showToast('Something went wrong. Please reload.', 'error')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [supabase])

  async function handleSaveWorkspace() {
    if (!business || saving) return
    setSaving(true)
    try {
      const { error } = await supabase.from('businesses').update({
        name: form.name.trim(), phone: form.phone.trim() || null, email: form.email.trim() || null,
        category: form.category, address: form.address.trim() || null, updated_at: new Date().toISOString(),
      }).eq('id', business.id)
      if (error) throw error
      showToast('Saved!', 'success')
    } catch {
      showToast('Failed to save workspace settings.', 'error')
    } finally { setSaving(false) }
  }

  async function handleChangePassword() {
    if (saving) return
    if (pw.length < 8) { showToast('Password must be at least 8 characters.', 'error'); return }
    if (pw !== pw2) { showToast('Passwords do not match.', 'error'); return }
    setSaving(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: pw })
      if (error) throw error
      setPw(''); setPw2('')
      showToast('Password updated.', 'success')
    } catch {
      showToast('Failed to update password.', 'error')
    } finally { setSaving(false) }
  }

  const inputClass = 'w-full rounded-control border border-line bg-surface-hover px-4 py-3 text-sm text-white placeholder-white/25 outline-none focus:border-primary/50'

  if (loading) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-white/50">
        <Loader2 className="mb-3 animate-spin text-white/60" size={32} />
        {t('common.loading')}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t('nav.settings')} description={t('desc.settings')} />

      {/* Tabs */}
      <div className="flex gap-1 border-b border-line">
        {TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`relative flex items-center gap-2 px-5 pb-3 text-sm font-medium transition ${
                activeTab === tab.key ? 'text-white' : 'text-white/45 hover:text-white/70'
              }`}>
              <Icon size={16} />
              {t(`settings.${tab.key}`)}
              {activeTab === tab.key && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-primary" />}
            </button>
          )
        })}
      </div>

      {/* Workspace */}
      {activeTab === 'workspace' && (
        <div className="max-w-2xl space-y-6 rounded-card border border-line bg-surface p-6">
          <h2 className="font-syne text-section-title text-white">Workspace information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs text-white/50">Business name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-white/50">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as BusinessCategory })} className={`${inputClass} capitalize`}>
                {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-white/50">Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-white/50">Email</label>
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs text-white/50">Address</label>
              <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} className={inputClass} />
            </div>
          </div>
          <Button variant="gradient" loading={saving} leftIcon={<Save size={15} />} onClick={handleSaveWorkspace}>Save Changes</Button>
        </div>
      )}

      {/* Billing */}
      {activeTab === 'billing' && business && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4 rounded-card border border-line bg-surface p-5">
            {[
              { label: 'Clients', value: stats.customers },
              { label: 'Projects', value: stats.projects },
              { label: 'Invoices', value: stats.invoices },
            ].map((s, i) => (
              <div key={s.label} className={`text-center ${i > 0 ? 'border-l border-line' : ''}`}>
                <p className="font-syne text-3xl font-bold text-white">{s.value}</p>
                <p className="mt-1 text-xs uppercase tracking-wider text-white/40">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-card border border-line bg-surface p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-syne text-section-title text-white">Pricing plans</h2>
                <p className="mt-0.5 text-xs text-white/40">Upgrade or change your subscription.</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-white/40">Current plan</span>
                <p className="mt-0.5 text-sm font-bold uppercase tracking-wider text-primary">{business.plan || 'Free'}</p>
              </div>
            </div>
            <div className="mt-4">
              <PayPalBilling currentPlan={business.plan || 'free'} />
            </div>
          </div>
        </div>
      )}

      {/* Security */}
      {activeTab === 'security' && (
        <div className="max-w-2xl space-y-6 rounded-card border border-line bg-surface p-6">
          <h2 className="font-syne text-section-title text-white">Change password</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs text-white/50">New password</label>
              <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Min 8 characters" className={inputClass} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-white/50">Confirm password</label>
              <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="Repeat password" className={inputClass} />
            </div>
          </div>
          <Button variant="gradient" loading={saving} leftIcon={<Lock size={15} />} onClick={handleChangePassword}>Update Password</Button>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Building, Scissors, Sparkles, CreditCard, Loader2, Save, Trash, Plus, Check } from 'lucide-react'
import type { Business, Service, BusinessCategory, AiTone } from '@/types'
import Toast from '@/components/ui/Toast'
import PayPalBilling from '@/components/billing/PayPalBilling'

type TabType = 'business' | 'services' | 'ai' | 'billing'

const CATEGORIES: BusinessCategory[] = [
  'salon',
  'barbershop',
  'plumber',
  'electrician',
  'tutor',
  'coach',
  'fitness',
  'food',
  'freelancer',
  'other'
]

export default function SettingsPage() {
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState<TabType>('business')
  const [business, setBusiness] = useState<Business | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)

  // Form states
  const [businessForm, setBusinessForm] = useState({
    name: '',
    phone: '',
    whatsapp_number: '',
    email: '',
    category: 'other' as BusinessCategory,
    address: ''
  })
  const [aiTone, setAiTone] = useState<AiTone>('friendly')
  const [aiPersona, setAiPersona] = useState('')
  
  // New service form state
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '',
    duration_min: '60'
  })

  // Usage stats state
  const [stats, setStats] = useState({
    customers: 0,
    bookings: 0,
    messages: 0
  })

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      try {
        const { data: authData } = await supabase.auth.getUser()
        if (!authData.user) return

        const { data: businessData, error: bError } = await supabase
          .from('businesses')
          .select('*')
          .eq('owner_id', authData.user.id)
          .single()

        if (bError || !businessData) {
          showToast('Could not load business settings.', 'error')
          return
        }

        setBusiness(businessData)
        setBusinessForm({
          name: businessData.name || '',
          phone: businessData.phone || '',
          whatsapp_number: businessData.whatsapp_number || '',
          email: businessData.email || '',
          category: businessData.category || 'other',
          address: businessData.address || ''
        })
        setAiTone(businessData.ai_tone || 'friendly')
        setAiPersona(businessData.ai_persona || '')

        // Load Services
        const { data: servicesData } = await supabase
          .from('services')
          .select('*')
          .eq('business_id', businessData.id)
          .order('created_at', { ascending: false })

        setServices(servicesData || [])

        // Load Usage Statistics
        const [{ count: customerCount }, { count: bookingCount }, { count: messageCount }] = await Promise.all([
          supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', businessData.id),
          supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('business_id', businessData.id),
          supabase.from('messages').select('*', { count: 'exact', head: true }).eq('business_id', businessData.id)
        ])

        setStats({
          customers: customerCount || 0,
          bookings: bookingCount || 0,
          messages: messageCount || 0
        })
      } catch (err) {
        showToast('Something went wrong. Please reload.', 'error')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [supabase])

  function showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    setToast({ message, type })
  }

  async function handleSaveBusiness() {
    if (!business || saving) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from('businesses')
        .update({
          name: businessForm.name.trim(),
          phone: businessForm.phone.trim() || null,
          whatsapp_number: businessForm.whatsapp_number.trim() || null,
          email: businessForm.email.trim() || null,
          category: businessForm.category,
          address: businessForm.address.trim() || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', business.id)

      if (error) throw error
      showToast('Saved!', 'success')
    } catch {
      showToast('Failed to save business settings.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleAddService() {
    if (!business || !newService.name.trim()) return
    try {
      const payload = {
        business_id: business.id,
        name: newService.name.trim(),
        description: newService.description.trim() || null,
        price: parseFloat(newService.price) || 0,
        duration_min: parseInt(newService.duration_min) || 60,
        is_active: true
      }

      const { data, error } = await supabase
        .from('services')
        .insert(payload)
        .select('*')
        .single()

      if (error) throw error
      setServices((prev) => [data as Service, ...prev])
      setNewService({ name: '', description: '', price: '', duration_min: '60' })
      showToast('Service added!', 'success')
    } catch {
      showToast('Failed to create service.', 'error')
    }
  }

  async function handleToggleService(service: Service) {
    try {
      const nextActive = !service.is_active
      const { error } = await supabase
        .from('services')
        .update({ is_active: nextActive })
        .eq('id', service.id)

      if (error) throw error
      setServices((prev) => prev.map((s) => (s.id === service.id ? { ...s, is_active: nextActive } : s)))
      showToast(nextActive ? 'Service activated' : 'Service deactivated', 'success')
    } catch {
      showToast('Failed to toggle service status.', 'error')
    }
  }

  async function handleDeleteService(serviceId: string) {
    try {
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', serviceId)

      if (error) throw error
      setServices((prev) => prev.filter((s) => s.id !== serviceId))
      showToast('Service deleted.', 'success')
    } catch {
      showToast('Failed to delete service.', 'error')
    }
  }

  async function handleSaveAI() {
    if (!business || saving) return
    setSaving(true)
    try {
      const { error } = await supabase
        .from('businesses')
        .update({
          ai_tone: aiTone,
          ai_persona: aiPersona.trim() || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', business.id)

      if (error) throw error
      showToast('Saved!', 'success')
    } catch {
      showToast('Failed to save AI configuration.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-white/50">
        <Loader2 className="animate-spin mb-3 text-white/60" size={32} />
        Loading settings...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-white/10 bg-[#0E0E1A] p-2 text-[#00B4FF]">
          <Building size={18} />
        </div>
        <h1 className="text-2xl font-bold text-white font-syne" style={{ fontFamily: "'Syne', sans-serif" }}>
          Settings
        </h1>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-white/[0.06] pb-px">
        <button
          onClick={() => setActiveTab('business')}
          className={`flex items-center gap-2 border-b-2 px-5 pb-3 text-sm font-medium transition-colors ${
            activeTab === 'business'
              ? 'border-[#00B4FF] text-white'
              : 'border-transparent text-white/45 hover:text-white/70'
          }`}
        >
          <Building size={16} />
          Business
        </button>
        <button
          onClick={() => setActiveTab('services')}
          className={`flex items-center gap-2 border-b-2 px-5 pb-3 text-sm font-medium transition-colors ${
            activeTab === 'services'
              ? 'border-[#00B4FF] text-white'
              : 'border-transparent text-white/45 hover:text-white/70'
          }`}
        >
          <Scissors size={16} />
          Services
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex items-center gap-2 border-b-2 px-5 pb-3 text-sm font-medium transition-colors ${
            activeTab === 'ai'
              ? 'border-[#00B4FF] text-white'
              : 'border-transparent text-white/45 hover:text-white/70'
          }`}
        >
          <Sparkles size={16} />
          AI Persona
        </button>
        <button
          onClick={() => setActiveTab('billing')}
          className={`flex items-center gap-2 border-b-2 px-5 pb-3 text-sm font-medium transition-colors ${
            activeTab === 'billing'
              ? 'border-[#00B4FF] text-white'
              : 'border-transparent text-white/45 hover:text-white/70'
          }`}
        >
          <CreditCard size={16} />
          Billing
        </button>
      </div>

      {/* Tab Contents */}
      <div className="mt-6">
        {/* Tab 1: Business */}
        {activeTab === 'business' && (
          <div className="max-w-2xl space-y-6 rounded-2xl border border-white/8 bg-[#0E0E1A] p-6">
            <h2 className="text-lg font-semibold text-white font-syne">Business Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs text-white/50">Business Name</label>
                <input
                  value={businessForm.name}
                  onChange={(e) => setBusinessForm({ ...businessForm, name: e.target.value })}
                  placeholder="Business name"
                  className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-white/50">Category</label>
                <select
                  value={businessForm.category}
                  onChange={(e) => setBusinessForm({ ...businessForm, category: e.target.value as BusinessCategory })}
                  className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white outline-none focus:border-[#00B4FF] capitalize"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-white/50">Phone Number</label>
                <input
                  value={businessForm.phone}
                  onChange={(e) => setBusinessForm({ ...businessForm, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-white/50">WhatsApp Number</label>
                <input
                  value={businessForm.whatsapp_number}
                  onChange={(e) => setBusinessForm({ ...businessForm, whatsapp_number: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs text-white/50">Email Address</label>
                <input
                  value={businessForm.email}
                  onChange={(e) => setBusinessForm({ ...businessForm, email: e.target.value })}
                  placeholder="contact@business.com"
                  className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs text-white/50">Street Address</label>
                <textarea
                  value={businessForm.address}
                  onChange={(e) => setBusinessForm({ ...businessForm, address: e.target.value })}
                  placeholder="123 Business St, City, Country"
                  rows={2}
                  className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                />
              </div>
            </div>

            <button
              onClick={handleSaveBusiness}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-50 inline-flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Save Changes
            </button>
          </div>
        )}

        {/* Tab 2: Services */}
        {activeTab === 'services' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left side: Services List */}
            <div className="lg:col-span-8 rounded-2xl border border-white/8 bg-[#0E0E1A] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white font-syne">Services Offered</h2>
              
              {services.length === 0 ? (
                <div className="text-center py-8 text-white/40 text-sm">
                  No services created yet. Fill the form to create your first service.
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {services.map((service) => (
                    <div key={service.id} className="py-4 flex items-center justify-between first:pt-0 last:pb-0">
                      <div className="min-w-0 flex-1 pr-4">
                        <div className="flex items-center gap-3">
                          <p className={`font-semibold text-sm ${service.is_active ? 'text-white' : 'text-white/40 line-through'}`}>
                            {service.name}
                          </p>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold ${
                            service.is_active
                              ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                              : 'bg-white/5 text-white/30 border border-white/5'
                          }`}>
                            {service.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <p className="text-xs text-white/40 mt-1 truncate">{service.description || 'No description'}</p>
                        <p className="text-xs text-white/60 mt-1">
                          ${service.price} · {service.duration_min} min
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleToggleService(service)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            service.is_active
                              ? 'border-white/10 hover:bg-white/5 text-white/70'
                              : 'border-[#00B4FF]/30 text-[#00B4FF] hover:bg-[#00B4FF]/5'
                          }`}
                        >
                          {service.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        
                        <button
                          onClick={() => handleDeleteService(service.id)}
                          className="p-2 rounded-lg border border-red-500/20 hover:bg-red-500/10 text-red-400"
                          title="Delete Service"
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right side: Add Service form */}
            <div className="lg:col-span-4 rounded-2xl border border-white/8 bg-[#0E0E1A] p-6 space-y-4 h-fit">
              <h2 className="text-lg font-semibold text-white font-syne">Add Service</h2>
              
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs text-white/50">Service Name</label>
                  <input
                    value={newService.name}
                    onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                    placeholder="e.g. Haircut & Wash"
                    className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-white/50">Description</label>
                  <textarea
                    value={newService.description}
                    onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                    placeholder="Brief description of the service"
                    rows={2}
                    className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-white/50">Price ($)</label>
                    <input
                      type="number"
                      value={newService.price}
                      onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                      placeholder="e.g. 45"
                      className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs text-white/50">Duration (min)</label>
                    <input
                      type="number"
                      value={newService.duration_min}
                      onChange={(e) => setNewService({ ...newService, duration_min: e.target.value })}
                      placeholder="e.g. 60"
                      className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={handleAddService}
                disabled={!newService.name.trim()}
                className="w-full px-5 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-50 inline-flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
              >
                <Plus size={14} />
                Create Service
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: AI Config */}
        {activeTab === 'ai' && (
          <div className="max-w-2xl space-y-6 rounded-2xl border border-white/8 bg-[#0E0E1A] p-6">
            <h2 className="text-lg font-semibold text-white font-syne">AI Persona Configuration</h2>
            
            <div className="space-y-4">
              {/* Tone Selection Cards */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-white">Select AI Conversation Tone</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['friendly', 'professional', 'casual'] as const).map((tone) => {
                    const isSelected = aiTone === tone
                    return (
                      <button
                        key={tone}
                        onClick={() => setAiTone(tone)}
                        className="p-4 rounded-xl border text-left flex flex-col justify-between h-28 relative overflow-hidden transition-all duration-300"
                        style={{
                          background: isSelected ? 'linear-gradient(135deg,rgba(0,180,255,0.06),rgba(123,47,255,0.06))' : '#141422',
                          borderColor: isSelected ? '#00B4FF' : 'rgba(255,255,255,0.08)'
                        }}
                      >
                        {isSelected && (
                          <div className="absolute top-3 right-3 bg-[#00B4FF] text-white p-0.5 rounded-full">
                            <Check size={10} />
                          </div>
                        )}
                        <span className="text-xs text-white/40 uppercase tracking-widest font-semibold">{tone}</span>
                        <p className="text-sm font-semibold text-white mt-auto capitalize">
                          {tone === 'friendly' ? 'Warm & Welcoming' : tone === 'professional' ? 'Polite & Precise' : 'Chilled & Relaxed'}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Custom AI Persona Name */}
              <div className="space-y-1">
                <label className="text-sm font-semibold text-white">Custom AI Persona Name / Role</label>
                <p className="text-xs text-white/40 mb-2">Give your AI assistant a personal name or custom instructions context.</p>
                <input
                  value={aiPersona}
                  onChange={(e) => setAiPersona(e.target.value)}
                  placeholder="e.g. Sarah from FlowCuts, a friendly booking coordinator"
                  className="w-full rounded-xl border border-white/10 bg-[#141422] px-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-[#00B4FF]"
                />
              </div>
            </div>

            <button
              onClick={handleSaveAI}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-50 inline-flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg,#00B4FF,#7B2FFF)' }}
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Save Configuration
            </button>
          </div>
        )}

        {/* Tab 4: Billing */}
        {activeTab === 'billing' && business && (
          <div className="space-y-6">
            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-white/8 bg-[#0E0E1A] p-5">
              <div className="text-center py-2">
                <p className="text-3xl font-bold text-white font-syne">{stats.customers}</p>
                <p className="text-xs text-white/40 mt-1 uppercase tracking-wider font-semibold">Customers</p>
              </div>
              <div className="h-10 w-px bg-white/10 self-center justify-self-center" />
              <div className="text-center py-2">
                <p className="text-3xl font-bold text-white font-syne">{stats.bookings}</p>
                <p className="text-xs text-white/40 mt-1 uppercase tracking-wider font-semibold">Bookings</p>
              </div>
              <div className="h-10 w-px bg-white/10 self-center justify-self-center" />
              <div className="text-center py-2">
                <p className="text-3xl font-bold text-white font-syne">{stats.messages}</p>
                <p className="text-xs text-white/40 mt-1 uppercase tracking-wider font-semibold">Messages Sent</p>
              </div>
            </div>

            {/* PayPal Billing Options */}
            <div className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white font-syne">Pricing Plans</h2>
                  <p className="text-xs text-white/40 mt-0.5">Upgrade or change your monthly subscription securely.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-white/40">Current Plan:</span>
                  <p className="text-sm font-bold text-[#00B4FF] uppercase tracking-wider mt-0.5">{business.plan || 'Free'}</p>
                </div>
              </div>

              <PayPalBilling currentPlan={business.plan || 'free'} />
            </div>
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}

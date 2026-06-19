'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FileText, Upload, Download, Trash2, Loader2, File } from 'lucide-react'
import type { Business, DocumentFile } from '@/types'
import { logActivity } from '@/lib/activity'
import { useT } from '@/lib/i18n'
import PageHeader from '@/components/ui/PageHeader'
import SearchBar from '@/components/ui/SearchBar'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'

const BUCKET = 'documents'

function formatSize(bytes: number | null) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function fileEmoji(type: string | null, name: string) {
  const t = (type || '').toLowerCase(); const n = name.toLowerCase()
  if (t.includes('pdf') || n.endsWith('.pdf')) return '📄'
  if (t.includes('image')) return '🖼️'
  if (t.includes('word') || n.endsWith('.doc') || n.endsWith('.docx')) return '📝'
  if (t.includes('sheet') || n.endsWith('.xls') || n.endsWith('.xlsx') || n.endsWith('.csv')) return '📊'
  return '📎'
}

export default function DocumentsPage() {
  const supabase = createClient()
  const { t } = useT()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [business, setBusiness] = useState<Business | null>(null)
  const [documents, setDocuments] = useState<DocumentFile[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setLoading(false); return }
      const { data: businessData } = await supabase
        .from('businesses').select('*').eq('owner_id', user.id).single<Business>()
      if (!businessData) { setLoading(false); return }
      setBusiness(businessData)
      const { data: docRows } = await supabase
        .from('documents').select('*').eq('business_id', businessData.id).order('created_at', { ascending: false })
      setDocuments((docRows || []) as DocumentFile[])
      setLoading(false)
    }
    fetchData()
  }, [supabase])

  const filtered = useMemo(() => {
    if (!search.trim()) return documents
    const s = search.toLowerCase()
    return documents.filter((d) => d.name.toLowerCase().includes(s))
  }, [documents, search])

  async function uploadFile(file: File) {
    if (!business) return
    setError(''); setUploading(true)
    try {
      const path = `${business.id}/${Date.now()}-${file.name}`
      const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: '3600', upsert: false })
      if (uploadError) throw uploadError

      const { data, error: insertError } = await supabase
        .from('documents')
        .insert({ business_id: business.id, name: file.name, file_path: path, file_type: file.type || null, size_bytes: file.size })
        .select('*')
        .single()
      if (insertError) throw insertError

      setDocuments((prev) => [data as DocumentFile, ...prev])
      await logActivity(supabase, business.id, {
        type: 'document_uploaded', title: file.name, entity: 'document', entityId: (data as DocumentFile).id,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function handleDownload(doc: DocumentFile) {
    setBusyId(doc.id)
    try {
      const { data, error: signError } = await supabase.storage.from(BUCKET).createSignedUrl(doc.file_path, 60)
      if (signError || !data?.signedUrl) throw signError || new Error('Could not create link')
      window.open(data.signedUrl, '_blank')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed')
    } finally { setBusyId(null) }
  }

  async function handleDelete(doc: DocumentFile) {
    setBusyId(doc.id)
    try {
      await supabase.storage.from(BUCKET).remove([doc.file_path])
      await supabase.from('documents').delete().eq('id', doc.id)
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    } finally { setBusyId(null) }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.documents')}
        description={t('desc.documents')}
        actions={
          <Button variant="gradient" leftIcon={uploading ? undefined : <Upload size={15} />} loading={uploading} disabled={!business} onClick={() => fileInputRef.current?.click()}>
            {uploading ? t('documents.uploading') : t('documents.upload')}
          </Button>
        }
      />

      <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f) }} />

      {/* Drag & drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => { e.preventDefault(); setDragActive(false); const f = e.dataTransfer.files?.[0]; if (f) uploadFile(f) }}
        onClick={() => fileInputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-card border border-dashed py-10 text-center transition ${
          dragActive ? 'border-primary bg-primary/5' : 'border-line bg-surface hover:border-line-strong'
        }`}
      >
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.04] text-white/50">
          <Upload size={18} />
        </div>
        <p className="text-sm text-white/70">{t('documents.drop')} <span className="text-primary">{t('documents.browse')}</span></p>
        <p className="mt-1 text-xs text-white/35">{t('documents.dropDesc')}</p>
      </div>

      {error ? <div className="rounded-control border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</div> : null}

      <SearchBar value={search} onChange={setSearch} placeholder="Search documents..." className="max-w-md" />

      {loading ? (
        <div className="rounded-card border border-line bg-surface p-10 text-center text-white/60">{t('common.loading')}</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<File size={20} />}
          title={t('documents.empty.title')}
          description={t('documents.empty.desc')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((doc) => (
            <div key={doc.id} className="group rounded-card border border-line bg-surface p-4 transition hover:border-line-strong">
              <div className="flex items-start justify-between">
                <span className="text-2xl">{fileEmoji(doc.file_type, doc.name)}</span>
                <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                  <button onClick={() => handleDownload(doc)} disabled={busyId === doc.id}
                    className="rounded-lg p-1.5 text-white/60 transition hover:bg-white/5 hover:text-white disabled:opacity-50" title="Download">
                    {busyId === doc.id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                  </button>
                  <button onClick={() => handleDelete(doc)} disabled={busyId === doc.id}
                    className="rounded-lg border border-danger/20 p-1.5 text-danger transition hover:bg-danger/10 disabled:opacity-50" title="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="mt-3 truncate text-sm font-medium text-white" title={doc.name}>{doc.name}</p>
              <p className="mt-1 text-xs text-white/40">{formatSize(doc.size_bytes)} · {formatDate(doc.created_at)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

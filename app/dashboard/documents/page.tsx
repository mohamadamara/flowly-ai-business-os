'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FileText, Upload, Download, Trash2, Loader2, File } from 'lucide-react'
import type { DocumentFile } from '@/types'
import { logActivity } from '@/lib/activity'
import { useBusiness } from '@/lib/business-context'
import { useCachedQuery } from '@/lib/use-cached-query'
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

// Debounce a value so we don't fire a DB query on every keystroke.
function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return v
}

const PAGE_SIZE = 24

export default function DocumentsPage() {
  const supabase = createClient()
  const { t } = useT()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { business } = useBusiness()

  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const debouncedSearch = useDebounced(search, 300)
  useEffect(() => { setPage(0) }, [debouncedSearch])
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)

  // Server-side pagination + name search. Only metadata rows are fetched (never
  // file contents — downloads use an on-demand signed URL).
  const { data: pageData, setData: setPageData, loading } = useCachedQuery<{ rows: DocumentFile[]; count: number }>(
    `documents:${business.id}:p${page}:q${debouncedSearch.trim().toLowerCase()}`,
    async () => {
      let q = supabase.from('documents').select('id,name,file_type,size_bytes,file_path,created_at', { count: 'exact' }).eq('business_id', business.id)
      const term = debouncedSearch.trim().replace(/[%,()]/g, '')
      if (term) q = q.ilike('name', `%${term}%`)
      const from = page * PAGE_SIZE
      const { data, count } = await q.order('created_at', { ascending: false }).range(from, from + PAGE_SIZE - 1)
      return { rows: (data || []) as DocumentFile[], count: count || 0 }
    },
    { rows: [], count: 0 }
  )
  const documents = pageData.rows
  const totalCount = pageData.count
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))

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

      setPageData((d) => ({ rows: [data as DocumentFile, ...d.rows].slice(0, PAGE_SIZE), count: d.count + 1 }))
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
      setPageData((d) => ({ rows: d.rows.filter((x) => x.id !== doc.id), count: Math.max(0, d.count - 1) }))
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
      ) : documents.length === 0 ? (
        <EmptyState
          icon={<File size={20} />}
          title={t('documents.empty.title')}
          description={t('documents.empty.desc')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {documents.map((doc) => (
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

      {/* Pagination */}
      {!loading && totalCount > PAGE_SIZE && (
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-white/45">{totalCount} total · page {page + 1} of {totalPages}</span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>Previous</Button>
            <Button variant="secondary" onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>Next</Button>
          </div>
        </div>
      )}
    </div>
  )
}

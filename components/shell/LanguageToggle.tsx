'use client'

import { Languages } from 'lucide-react'
import { useT } from '@/lib/i18n'

export default function LanguageToggle() {
  const { locale, setLocale } = useT()

  return (
    <button
      onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
      aria-label={locale === 'en' ? 'التبديل إلى العربية' : 'Switch to English'}
      className="flex h-9 items-center gap-1.5 rounded-control border border-line bg-surface px-2.5 text-xs font-semibold text-white/60 transition-colors hover:text-white"
    >
      <Languages size={15} />
      {locale === 'en' ? 'AR' : 'EN'}
    </button>
  )
}

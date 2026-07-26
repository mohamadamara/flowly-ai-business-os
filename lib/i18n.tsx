'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Locale = 'en' | 'ar'

// ── Translation dictionary ──
// Flat dotted keys. English is the fallback for any missing Arabic key.
const dict: Record<Locale, Record<string, string>> = {
  en: {
    'brand.subtitle': 'AI Business OS',

    'nav.dashboard': 'Dashboard',
    'nav.clients': 'Clients',
    'nav.projects': 'Projects',
    'nav.tasks': 'Tasks',
    'nav.documents': 'Documents',
    'nav.invoices': 'Invoices',
    'nav.revenue': 'Revenue',
    'nav.finance': 'Finance',
    'finance.overview': 'Overview',
    'nav.settings': 'Settings',

    'desc.dashboard': 'Your business at a glance',
    'desc.clients': 'Manage all your client relationships',
    'desc.projects': 'Track everything in motion',
    'desc.tasks': 'Stay on top of what needs doing',
    'desc.documents': 'Contracts, proposals & files',
    'desc.invoices': "Track what you're owed",
    'desc.revenue': 'All money in and out',
    'desc.finance': 'Invoices, money in & money out — all in one place',
    'desc.settings': 'Manage your workspace',

    'sidebar.currentPlan': 'Current plan',
    'sidebar.upgrade': 'Upgrade',
    'topbar.search': 'Search...',
    'topbar.notifications': 'Notifications',
    'topbar.caught': "You're all caught up.",
    'topbar.new': 'New',

    'new.client': 'New Client',
    'new.project': 'New Project',
    'new.task': 'New Task',
    'new.document': 'Upload Document',
    'new.invoice': 'New Invoice',
    'new.expense': 'Add Expense',

    'common.cancel': 'Cancel',
    'common.all': 'All',
    'common.viewAll': 'View all',
    'common.loading': 'Loading...',

    'clients.add': 'Add Client',
    'clients.empty.title': 'No clients yet',
    'clients.empty.desc': 'Add your first client to start tracking projects, documents, and invoices.',
    'clients.f.new': 'new',
    'clients.f.regular': 'regular',
    'clients.f.vip': 'vip',
    'clients.f.lapsed': 'lapsed',

    'projects.new': 'New Project',
    'projects.planned': 'Planned',
    'projects.in_progress': 'In Progress',
    'projects.review': 'Review',
    'projects.completed': 'Completed',
    'projects.drop': 'Drop here',

    'tasks.new': 'New Task',
    'tasks.today': 'Today',
    'tasks.upcoming': 'Upcoming',
    'tasks.caught.title': "You're all caught up",
    'tasks.caught.desc': 'No tasks in this view. Add one to get started.',
    'tasks.done.title': 'Nothing completed yet',
    'tasks.done.desc': 'Completed tasks will appear here.',

    'documents.upload': 'Upload File',
    'documents.uploading': 'Uploading...',
    'documents.drop': 'Drag & drop a file here, or',
    'documents.browse': 'browse',
    'documents.dropDesc': 'PDFs, contracts, proposals, images & more',
    'documents.empty.title': 'No documents yet',
    'documents.empty.desc': 'Upload contracts, proposals, invoices, and notes to keep everything in one place.',

    'invoices.new': 'New Invoice',
    'invoices.paid': 'Paid',
    'invoices.pending': 'Pending',
    'invoices.overdue': 'Overdue',
    'invoices.total': 'Total Invoiced',
    'invoices.draft': 'draft',
    'invoices.sent': 'sent',
    'invoices.empty': 'No invoices found.',

    'settings.workspace': 'Workspace',
    'settings.billing': 'Billing',
    'settings.security': 'Security',

    'dash.morning': 'Good morning',
    'dash.afternoon': 'Good afternoon',
    'dash.evening': 'Good evening',
    'dash.caught': "You're all caught up — nice work.",
    'dash.summary': 'You have {t} task(s) due today and {p} project(s) in progress.',
    'dash.vsLast': 'vs last month',
    'dash.kpi.revenue': 'Revenue (this month)',
    'dash.kpi.clients': 'Active Clients',
    'dash.kpi.projects': 'Open Projects',
    'dash.kpi.tasksDue': 'Tasks Due Today',
    'dash.recent': 'Recent Activity',
    'dash.priorities': "Today's Priorities",
    'dash.viewToday': "View today's priorities",
    'dash.noActivity.title': 'No activity yet',
    'dash.noActivity.desc': 'As you add clients, create projects, and get paid, your activity will appear here.',
    'dash.caught.title': "You're all caught up",
    'dash.caught.desc': 'No open tasks right now. Enjoy the calm — or get ahead.',
    'dash.newTask': 'New task',
    'dash.firstMonth': 'First month',

    'activity.client_added': 'Client added',
    'activity.project_created': 'Project created',
    'activity.task_completed': 'Task completed',
    'activity.invoice_paid': 'Invoice paid',
    'activity.document_uploaded': 'Document uploaded',
    'activity.expense_added': 'Expense added',
  },
  ar: {
    'brand.subtitle': 'نظام تشغيل الأعمال',

    'nav.dashboard': 'لوحة التحكم',
    'nav.clients': 'العملاء',
    'nav.projects': 'المشاريع',
    'nav.tasks': 'المهام',
    'nav.documents': 'المستندات',
    'nav.invoices': 'الفواتير',
    'nav.revenue': 'الإيرادات',
    'nav.finance': 'المالية',
    'finance.overview': 'نظرة عامة',
    'nav.settings': 'الإعدادات',

    'desc.dashboard': 'نظرة عامة على عملك',
    'desc.clients': 'إدارة جميع علاقات العملاء',
    'desc.projects': 'تابع كل ما يجري',
    'desc.tasks': 'ابقَ على اطّلاع بما يجب إنجازه',
    'desc.documents': 'العقود والعروض والملفات',
    'desc.invoices': 'تابع مستحقاتك',
    'desc.revenue': 'كل الأموال الداخلة والخارجة',
    'desc.finance': 'الفواتير والأموال الداخلة والخارجة في مكان واحد',
    'desc.settings': 'إدارة مساحة العمل',

    'sidebar.currentPlan': 'الباقة الحالية',
    'sidebar.upgrade': 'ترقية',
    'topbar.search': 'بحث...',
    'topbar.notifications': 'الإشعارات',
    'topbar.caught': 'لا توجد إشعارات جديدة.',
    'topbar.new': 'جديد',

    'new.client': 'عميل جديد',
    'new.project': 'مشروع جديد',
    'new.task': 'مهمة جديدة',
    'new.document': 'رفع مستند',
    'new.invoice': 'فاتورة جديدة',
    'new.expense': 'إضافة مصروف',

    'common.cancel': 'إلغاء',
    'common.all': 'الكل',
    'common.viewAll': 'عرض الكل',
    'common.loading': 'جارٍ التحميل...',

    'clients.add': 'إضافة عميل',
    'clients.empty.title': 'لا يوجد عملاء بعد',
    'clients.empty.desc': 'أضف أول عميل لك لبدء تتبّع المشاريع والمستندات والفواتير.',
    'clients.f.new': 'جديد',
    'clients.f.regular': 'منتظم',
    'clients.f.vip': 'مميّز',
    'clients.f.lapsed': 'منقطع',

    'projects.new': 'مشروع جديد',
    'projects.planned': 'مخطّط',
    'projects.in_progress': 'قيد التنفيذ',
    'projects.review': 'مراجعة',
    'projects.completed': 'مكتمل',
    'projects.drop': 'أفلت هنا',

    'tasks.new': 'مهمة جديدة',
    'tasks.today': 'اليوم',
    'tasks.upcoming': 'قادمة',
    'tasks.caught.title': 'أنجزت كل شيء',
    'tasks.caught.desc': 'لا توجد مهام في هذا العرض. أضف مهمة للبدء.',
    'tasks.done.title': 'لا شيء مكتمل بعد',
    'tasks.done.desc': 'ستظهر المهام المكتملة هنا.',

    'documents.upload': 'رفع ملف',
    'documents.uploading': 'جارٍ الرفع...',
    'documents.drop': 'اسحب وأفلت ملفًا هنا، أو',
    'documents.browse': 'تصفّح',
    'documents.dropDesc': 'ملفات PDF والعقود والعروض والصور وغيرها',
    'documents.empty.title': 'لا توجد مستندات بعد',
    'documents.empty.desc': 'ارفع العقود والعروض والفواتير والملاحظات لتبقى كل ملفاتك في مكان واحد.',

    'invoices.new': 'فاتورة جديدة',
    'invoices.paid': 'مدفوعة',
    'invoices.pending': 'معلّقة',
    'invoices.overdue': 'متأخرة',
    'invoices.total': 'إجمالي الفواتير',
    'invoices.draft': 'مسودة',
    'invoices.sent': 'مُرسلة',
    'invoices.empty': 'لا توجد فواتير.',

    'settings.workspace': 'مساحة العمل',
    'settings.billing': 'الفوترة',
    'settings.security': 'الأمان',

    'dash.morning': 'صباح الخير',
    'dash.afternoon': 'مساء الخير',
    'dash.evening': 'مساء الخير',
    'dash.caught': 'أنجزت كل شيء — عمل رائع.',
    'dash.summary': 'لديك {t} مهمة مستحقة اليوم و{p} مشروعًا قيد التنفيذ.',
    'dash.vsLast': 'مقارنة بالشهر الماضي',
    'dash.kpi.revenue': 'الإيرادات (هذا الشهر)',
    'dash.kpi.clients': 'العملاء النشطون',
    'dash.kpi.projects': 'المشاريع المفتوحة',
    'dash.kpi.tasksDue': 'مهام مستحقة اليوم',
    'dash.recent': 'النشاط الأخير',
    'dash.priorities': 'أولويات اليوم',
    'dash.viewToday': 'عرض أولويات اليوم',
    'dash.noActivity.title': 'لا يوجد نشاط بعد',
    'dash.noActivity.desc': 'عند إضافة العملاء وإنشاء المشاريع واستلام المدفوعات، سيظهر نشاطك هنا.',
    'dash.caught.title': 'أنجزت كل شيء',
    'dash.caught.desc': 'لا توجد مهام مفتوحة حاليًا. استمتع بالهدوء — أو تقدّم في عملك.',
    'dash.newTask': 'مهمة جديدة',
    'dash.firstMonth': 'الشهر الأول',

    'activity.client_added': 'تمت إضافة عميل',
    'activity.project_created': 'تم إنشاء مشروع',
    'activity.task_completed': 'اكتملت مهمة',
    'activity.invoice_paid': 'تم دفع فاتورة',
    'activity.document_uploaded': 'تم رفع مستند',
    'activity.expense_added': 'تمت إضافة مصروف',
  },
}

type Ctx = {
  locale: Locale
  dir: 'ltr' | 'rtl'
  t: (key: string) => string
  setLocale: (l: Locale) => void
}

const LocaleContext = createContext<Ctx>({
  locale: 'en',
  dir: 'ltr',
  t: (k) => k,
  setLocale: () => {},
})

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')

  // Read the saved language after mount (matches the no-flash script on <html>)
  useEffect(() => {
    const saved = document.documentElement.getAttribute('lang')
    if (saved === 'ar' || saved === 'en') setLocaleState(saved)
  }, [])

  function setLocale(l: Locale) {
    const dir = l === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.setAttribute('lang', l)
    document.documentElement.setAttribute('dir', dir)
    try {
      localStorage.setItem('flowly-lang', l)
    } catch {
      /* ignore */
    }
    setLocaleState(l)
  }

  const dir: 'ltr' | 'rtl' = locale === 'ar' ? 'rtl' : 'ltr'
  const t = (key: string) => dict[locale][key] ?? dict.en[key] ?? key

  return <LocaleContext.Provider value={{ locale, dir, t, setLocale }}>{children}</LocaleContext.Provider>
}

export function useT() {
  return useContext(LocaleContext)
}
